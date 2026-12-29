import { GoogleGenAI, ThinkingLevel, type ThinkingConfig } from '@google/genai';

export const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
export const DEFAULT_GEMINI_IMAGE_MODEL = 'gemini-3.1-flash-image';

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
