import {
  GoogleGenAI,
  ThinkingLevel,
  type GenerateContentParameters,
  type GenerateContentResponse,
  type ThinkingConfig,
} from '@google/genai';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_GEMINI_IMAGE_MODEL = 'gemini-3.1-flash-image';

export const DEFAULT_MAX_INPUT_TOKENS = 40_000;
export const DEFAULT_MAX_REPORT_INPUT_TOKENS = 100_000;
const MIN_ALLOWED_INPUT_TOKEN_LIMIT = 1_000;
const MAX_ALLOWED_INPUT_TOKEN_LIMIT = 1_000_000;
const EXACT_COUNT_TRIGGER_RATIO = 0.5;
const CONSERVATIVE_CHARS_PER_TOKEN = 3.5;

const ALLOWED_THINKING_LEVELS: Record<string, ThinkingLevel> = {
  MINIMAL: ThinkingLevel.MINIMAL,
  LOW: ThinkingLevel.LOW,
  MEDIUM: ThinkingLevel.MEDIUM,
  HIGH: ThinkingLevel.HIGH,
};

const getRuntimeEnv = (): Record<string, string | undefined> | undefined =>
  typeof process !== 'undefined' && process.env
    ? process.env
    : (import.meta.env as Record<string, string | undefined> | undefined);

export const getGeminiModel = (): string =>
  getRuntimeEnv()?.VITE_GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

export const getGeminiImageModel = (): string =>
  getRuntimeEnv()?.VITE_GEMINI_IMAGE_MODEL?.trim() || DEFAULT_GEMINI_IMAGE_MODEL;

const parseEnvPositiveInt = (raw?: string): number | undefined => {
  if (!raw) return undefined;
  const parsed = Number.parseInt(raw.trim(), 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return undefined;
  return Math.min(MAX_ALLOWED_INPUT_TOKEN_LIMIT, Math.max(MIN_ALLOWED_INPUT_TOKEN_LIMIT, parsed));
};

const parseEnvBool = (raw?: string): boolean => {
  if (!raw) return false;
  const normalized = raw.trim().toLowerCase();
  return normalized === 'true' || normalized === '1' || normalized === 'yes';
};

export const getMaxInputTokens = (fallbackLimit: number = DEFAULT_MAX_INPUT_TOKENS): number => {
  const envOverride = parseEnvPositiveInt(getRuntimeEnv()?.VITE_GEMINI_MAX_INPUT_TOKENS);
  if (envOverride !== undefined) return envOverride;
  return Math.min(
    MAX_ALLOWED_INPUT_TOKEN_LIMIT,
    Math.max(MIN_ALLOWED_INPUT_TOKEN_LIMIT, Math.floor(fallbackLimit)),
  );
};

export class GeminiInputTokenLimitError extends Error {
  readonly tokenCount: number;
  readonly maxInputTokens: number;
  readonly isExactCount: boolean;
  readonly featureLabel?: string;

  constructor(params: {
    tokenCount: number;
    maxInputTokens: number;
    isExactCount: boolean;
    featureLabel?: string;
  }) {
    const countText = `${params.isExactCount ? '' : '~'}${params.tokenCount.toLocaleString()}`;
    const limitText = params.maxInputTokens.toLocaleString();
    const scope = params.featureLabel ? ` (${params.featureLabel})` : '';
    super(
      `Request blocked before calling Gemini${scope} to prevent unexpected billing: input size is ${countText} tokens, which exceeds the ${limitText}-token safety limit. Try shortening your message or using smaller/fewer attached files.`,
    );
    this.name = 'GeminiInputTokenLimitError';
    this.tokenCount = params.tokenCount;
    this.maxInputTokens = params.maxInputTokens;
    this.isExactCount = params.isExactCount;
    this.featureLabel = params.featureLabel;
  }
}

export const isGeminiInputTokenLimitError = (
  error: unknown,
): error is GeminiInputTokenLimitError =>
  error instanceof GeminiInputTokenLimitError ||
  (error instanceof Error && error.name === 'GeminiInputTokenLimitError');

export interface LocalTokenEstimate {
  estimatedTokens: number;
  schemaEstimatedTokens: number;
  hasInlineMedia: boolean;
}

const inspectContentNode = (
  node: unknown,
  acc: { textChars: number; inlineMediaTokens: number; hasInlineMedia: boolean },
): void => {
  if (node === null || node === undefined) return;
  if (typeof node === 'string') {
    acc.textChars += node.length;
    return;
  }
  if (Array.isArray(node)) {
    for (const item of node) {
      inspectContentNode(item, acc);
    }
    return;
  }
  if (typeof node === 'object') {
    const record = node as Record<string, unknown>;
    if (typeof record.text === 'string') {
      acc.textChars += record.text.length;
    }
    if (record.inlineData && typeof record.inlineData === 'object') {
      acc.hasInlineMedia = true;
      const dataStr = (record.inlineData as Record<string, unknown>).data;
      const decodedBytes = typeof dataStr === 'string' ? Math.floor(dataStr.length * 0.75) : 0;
      // Conservative fallback estimate if countTokens is unavailable (approx 560 tokens per ~100KB media)
      acc.inlineMediaTokens += Math.max(560, Math.ceil(decodedBytes / 100_000) * 560);
    }
    if (record.fileData && typeof record.fileData === 'object') {
      acc.hasInlineMedia = true;
      acc.inlineMediaTokens += 1_120;
    }
    if (Array.isArray(record.parts)) {
      inspectContentNode(record.parts, acc);
    }
  }
};

/**
 * Fast, zero-latency local estimator for Gemini input tokens (covers contents,
 * systemInstruction, responseSchema, and detects binary inline media).
 */
export const estimateGeminiInputTokens = (
  params: Pick<GenerateContentParameters, 'contents' | 'config'>,
): LocalTokenEstimate => {
  const acc = { textChars: 0, inlineMediaTokens: 0, hasInlineMedia: false };
  inspectContentNode(params.contents, acc);
  inspectContentNode(params.config?.systemInstruction, acc);

  let schemaChars = 0;
  if (params.config?.responseSchema) {
    try {
      schemaChars = JSON.stringify(params.config.responseSchema).length;
    } catch {
      schemaChars = 0;
    }
  }

  const textTokens = Math.ceil(acc.textChars / CONSERVATIVE_CHARS_PER_TOKEN);
  const schemaEstimatedTokens = Math.ceil(schemaChars / CONSERVATIVE_CHARS_PER_TOKEN);
  const estimatedTokens = textTokens + schemaEstimatedTokens + acc.inlineMediaTokens;

  return {
    estimatedTokens,
    schemaEstimatedTokens,
    hasInlineMedia: acc.hasInlineMedia,
  };
};

export interface TokenGuardOptions {
  /** Maximum permitted input tokens for this request. Overridden by VITE_GEMINI_MAX_INPUT_TOKENS if set. */
  maxInputTokens?: number;
  /** Short non-PII label for diagnostics and user-facing limit error messages. */
  featureLabel?: string;
  /** Force calling Gemini's free countTokens API even for small text-only payloads. */
  forceExactCount?: boolean;
}

const isAbortSignalError = (error: unknown, signal?: AbortSignal): boolean => {
  if (signal?.aborted) return true;
  return error instanceof Error && error.name === 'AbortError';
};

/**
 * Pre-flight hybrid input-token guard around `ai.models.generateContent`.
 * 1. Always computes an instant local estimate (0ms, no network overhead).
 * 2. Calls Gemini's free `countTokens` API when inline media (PDF/images) is attached,
 *    when the local estimate reaches 50% of the limit, or when explicitly forced.
 * 3. Aborts BEFORE calling billed `generateContent` with `GeminiInputTokenLimitError`
 *    if the input exceeds `maxInputTokens`.
 */
export const generateContentWithTokenGuard = async (
  ai: GoogleGenAI,
  params: GenerateContentParameters,
  options: TokenGuardOptions = {},
): Promise<GenerateContentResponse> => {
  const maxInputTokens = getMaxInputTokens(options.maxInputTokens ?? DEFAULT_MAX_INPUT_TOKENS);
  const local = estimateGeminiInputTokens(params);
  const alwaysCount = parseEnvBool(getRuntimeEnv()?.VITE_GEMINI_ALWAYS_COUNT_TOKENS);
  const shouldCallCountTokens =
    Boolean(options.forceExactCount) ||
    alwaysCount ||
    local.hasInlineMedia ||
    local.estimatedTokens >= Math.floor(maxInputTokens * EXACT_COUNT_TRIGGER_RATIO);

  let checkedTokens = local.estimatedTokens;
  let isExactCount = false;

  if (shouldCallCountTokens && typeof ai.models?.countTokens === 'function') {
    try {
      const countResponse = await ai.models.countTokens({
        model: params.model,
        contents: params.contents,
        config: {
          ...(params.config?.systemInstruction
            ? { systemInstruction: params.config.systemInstruction }
            : {}),
          ...(params.config?.abortSignal ? { abortSignal: params.config.abortSignal } : {}),
        },
      });

      if (typeof countResponse.totalTokens === 'number' && Number.isFinite(countResponse.totalTokens)) {
        checkedTokens = countResponse.totalTokens + local.schemaEstimatedTokens;
        isExactCount = true;
      }
    } catch (countError: unknown) {
      if (isAbortSignalError(countError, params.config?.abortSignal)) {
        throw countError;
      }
      // Fail safe: if countTokens itself failed (e.g., network/unsupported), fall back
      // to the conservative local estimate so oversized payloads are still blocked.
    }
  }

  const isLoggingDisabled =
    getRuntimeEnv()?.VITE_GEMINI_LOG_USAGE?.trim().toLowerCase() === 'false' ||
    getRuntimeEnv()?.VITE_GEMINI_LOG_USAGE?.trim() === '0';
  const shouldLogUsage = !isLoggingDisabled;
  const feature = options.featureLabel ?? 'unknown';

  if (shouldLogUsage) {
    console.info(
      `[Gemini Pre-flight] feature=${feature} model=${params.model} ` +
        `input=${checkedTokens} (${isExactCount ? 'exact' : 'estimated'}) limit=${maxInputTokens}`,
    );
  }

  if (checkedTokens > maxInputTokens) {
    if (shouldLogUsage) {
      console.warn(
        `[Gemini Blocked] feature=${feature} model=${params.model} ` +
          `input=${checkedTokens} (${isExactCount ? 'exact' : 'estimated'}) exceeded limit=${maxInputTokens}`,
      );
    }
    throw new GeminiInputTokenLimitError({
      tokenCount: checkedTokens,
      maxInputTokens,
      isExactCount,
      featureLabel: options.featureLabel,
    });
  }

  const response = await ai.models.generateContent(params);

  // Strictly numeric, non-PII usage logging (enabled by default; set VITE_GEMINI_LOG_USAGE=false to silence)
  if (shouldLogUsage && response.usageMetadata) {
    const u = response.usageMetadata;
    const prompt = u.promptTokenCount ?? 0;
    const cached = u.cachedContentTokenCount ?? 0;
    const thoughts = u.thoughtsTokenCount ?? 0;
    const output = u.candidatesTokenCount ?? 0;
    const total = u.totalTokenCount ?? prompt + thoughts + output;
    console.info(
      `[Gemini Usage] feature=${feature} model=${params.model} ` +
        `prompt=${prompt} cached=${cached} thoughts=${thoughts} output=${output} total=${total}`,
    );
  }

  return response;
};

/**
 * Returns a cost-safe thinkingConfig for models that support configurable thinking.
 * Defaults to a low/minimal thinking level to avoid unnecessary reasoning token charges
 * (which are billed at output token rates), while safely omitting thinkingConfig for
 * models that do not support it.
 */
export const getGeminiThinkingConfig = (
  defaultLevel: ThinkingLevel = ThinkingLevel.LOW,
  modelName: string = getGeminiModel(),
): ThinkingConfig | undefined => {
  const normalizedModel = modelName.trim().toLowerCase();
  if (!normalizedModel || normalizedModel.includes('image')) {
    return undefined;
  }

  const envOverride = getRuntimeEnv()?.VITE_GEMINI_THINKING_LEVEL?.trim().toUpperCase();
  const resolvedLevel =
    (envOverride && ALLOWED_THINKING_LEVELS[envOverride]) || defaultLevel;

  if (/^gemini-(?:[3-9]|\d{2,})/.test(normalizedModel)) {
    return { thinkingLevel: resolvedLevel };
  }

  if (normalizedModel.startsWith('gemini-2.5')) {
    const budgetByLevel: Record<ThinkingLevel, number> = {
      [ThinkingLevel.THINKING_LEVEL_UNSPECIFIED]: 1024,
      [ThinkingLevel.MINIMAL]: 0,
      [ThinkingLevel.LOW]: 512,
      [ThinkingLevel.MEDIUM]: 2048,
      [ThinkingLevel.HIGH]: 8192,
    };
    return { thinkingBudget: budgetByLevel[resolvedLevel] ?? 512 };
  }

  return undefined;
};

export { ThinkingLevel };

export const getGeminiClient = (userApiKey?: string) => {
  const apiKey = userApiKey || getRuntimeEnv()?.VITE_GEMINI_API_KEY;

  if (!apiKey) {
    throw new Error('Gemini API key is not configured. Please add it from the "More" menu in your profile.');
  }

  // Initialize and return the official SDK client
  return new GoogleGenAI({ apiKey });
};
