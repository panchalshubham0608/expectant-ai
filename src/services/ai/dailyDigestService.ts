import { buildDailyDigestPrompt } from '../../prompts/daily_digest';
import {
  DEFAULT_DAILY_MIX_ALLOCATION,
  sanitizeDailyMindPuzzles,
  type DailyMindPuzzles,
  type DailyMixAllocation,
} from '../../models/mindPuzzle';
import { buildDailyMindPuzzlesSchema } from './mindPuzzleService';
import {
  generateContentWithTokenGuard,
  getGeminiClient,
  getGeminiModel,
  getGeminiThinkingConfig,
  isGeminiInputTokenLimitError,
  ThinkingLevel,
} from './geminiCore';

export type DailyDigestCategory =
  | 'baby-fact'
  | 'body-fact'
  | 'pregnancy-tip'
  | 'did-you-know'
  | 'milestone'
  | 'couple';

export type BabyNameGender = 'Boy' | 'Girl' | 'Unisex';

export interface BabyNameSuggestion {
  name: string;
  meaning: string;
  gender: BabyNameGender;
}

export interface SpiritualSloka {
  source: string;
  originalScript: string;
  transliteration: string;
  translation: string;
  reflection: string;
}

export interface BabyTalkSuggestion {
  title: string;
  prompt: string;
  script: string;
  nativeScript?: string;
  nativeLanguage?: string;
}

export interface DailyDigestRequest {
  pregnancyWeek: number;
  pregnancyDay: number;
  category: DailyDigestCategory;
  date: string;
  /** Whether to generate the daily moment card (category/header/card/emoji). Defaults to true. */
  includeMoment?: boolean;
  recentMoments?: string[];
  babyNameContext?: string;
  babyNameCount?: number;
  /** Compact list of most-recent names sent in the prompt (capped to keep input tokens small). */
  recentBabyNames?: string[];
  /** Broader historical list used strictly for zero-token local collision filtering. */
  excludeBabyNames?: string[];
  spiritualSlokaContext?: string;
  recentSlokas?: string[];
  babyTalkEnabled?: boolean;
  babyTalkContext?: string;
  recentBabyTalks?: string[];
  includeMindPuzzles?: boolean;
  mindPuzzleAllocation?: DailyMixAllocation;
}

export interface DailyDigestResponse {
  category: DailyDigestCategory;
  header: string;
  notification?: string;
  card: {
    title: string;
    content: string;
  };
  emoji: string;
  babyNames?: BabyNameSuggestion[];
  spiritualSloka?: SpiritualSloka;
  babyTalk?: BabyTalkSuggestion;
  mindPuzzles?: DailyMindPuzzles;
}

const PROMPT_BABY_NAMES_LIMIT = 60;
const PROMPT_MOMENTS_LIMIT = 20;
const PROMPT_SLOKAS_LIMIT = 30;
const PROMPT_BABY_TALKS_LIMIT = 20;
const BABY_NAME_OVERGEN_BUFFER = 3;
const MAX_BABY_NAME_REQUEST_COUNT = 12;

const normalizeNameKey = (name: string): string =>
  name.trim().toLowerCase().replace(/\s+/g, ' ');

export const filterBabyNameSuggestions = (
  suggestions: readonly BabyNameSuggestion[] | undefined,
  targetCount: number,
  excludedNames: readonly string[] = [],
): BabyNameSuggestion[] => {
  if (!Array.isArray(suggestions) || suggestions.length === 0 || targetCount <= 0) {
    return [];
  }

  const excludedSet = new Set(excludedNames.map(normalizeNameKey).filter(Boolean));
  const seenReturned = new Set<string>();
  const fresh: BabyNameSuggestion[] = [];
  const fallback: BabyNameSuggestion[] = [];

  for (const item of suggestions) {
    const trimmedName = typeof item?.name === 'string' ? item.name.trim() : '';
    if (!trimmedName) continue;
    const key = normalizeNameKey(trimmedName);
    if (seenReturned.has(key)) continue;
    seenReturned.add(key);

    const cleaned: BabyNameSuggestion = {
      name: trimmedName,
      meaning: typeof item.meaning === 'string' ? item.meaning.trim() : '',
      gender: item.gender,
    };

    if (!excludedSet.has(key)) {
      fresh.push(cleaned);
    } else {
      fallback.push(cleaned);
    }
  }

  if (fresh.length >= targetCount) {
    return fresh.slice(0, targetCount);
  }

  return [...fresh, ...fallback].slice(0, targetCount);
};

export const generateDailyDigest = async (
  request: DailyDigestRequest,
  userApiKey?: string,
): Promise<DailyDigestResponse> => {
  const ai = getGeminiClient(userApiKey);
  const model = getGeminiModel();

  const shouldGenerateMoment = request.includeMoment !== false;
  const targetBabyNameCount =
    request.babyNameContext?.trim() && request.babyNameCount && request.babyNameCount > 0
      ? Math.floor(request.babyNameCount)
      : 0;
  const shouldGenerateBabyNames = targetBabyNameCount > 0;
  const shouldGenerateSpiritualSloka = Boolean(request.spiritualSlokaContext?.trim());
  const shouldGenerateBabyTalk = Boolean(request.babyTalkEnabled);
  const shouldGenerateMindPuzzles = request.includeMindPuzzles !== false;

  const puzzleAllocation = request.mindPuzzleAllocation ?? DEFAULT_DAILY_MIX_ALLOCATION;
  const puzzleTotal =
    puzzleAllocation.fiveClues +
    puzzleAllocation.rebus +
    puzzleAllocation.wordScramble +
    puzzleAllocation.riddle;

  const localExcludeBabyNames = Array.from(
    new Set([...(request.excludeBabyNames ?? []), ...(request.recentBabyNames ?? [])].filter(Boolean)),
  );
  const promptBabyNames = (request.recentBabyNames ?? localExcludeBabyNames).slice(
    0,
    PROMPT_BABY_NAMES_LIMIT,
  );
  // Request a small buffer of extra candidate names when historical exclusions exist so
  // local collision filtering can drop repeats without needing a huge prompt exclusion list.
  const requestedBabyNameCount =
    shouldGenerateBabyNames && localExcludeBabyNames.length > 0
      ? Math.min(MAX_BABY_NAME_REQUEST_COUNT, targetBabyNameCount + BABY_NAME_OVERGEN_BUFFER)
      : targetBabyNameCount;

  const recentMoments = (request.recentMoments ?? []).slice(0, PROMPT_MOMENTS_LIMIT);
  const recentSlokas = (request.recentSlokas ?? []).slice(0, PROMPT_SLOKAS_LIMIT);
  const recentBabyTalks = (request.recentBabyTalks ?? []).slice(0, PROMPT_BABY_TALKS_LIMIT);

  const promptBlocks: string[] = [
    `Generate only the requested daily pregnancy companion section(s) for:\n- Pregnancy Week: ${request.pregnancyWeek}\n- Pregnancy Day: ${request.pregnancyDay}\n- Date: ${request.date}${shouldGenerateMoment ? `\n- Daily Moment Category: ${request.category}` : ''}`,
  ];

  if (shouldGenerateMoment && recentMoments.length > 0) {
    promptBlocks.push(
      `Previously Suggested Moment Titles (do not repeat these topics):\n${recentMoments
        .map((m, i) => `${i + 1}. ${m}`)
        .join('\n')}`,
    );
  }

  if (shouldGenerateBabyNames) {
    promptBlocks.push(
      `Generate ${requestedBabyNameCount} baby name suggestion(s) matching:\n- Preferences: ${request.babyNameContext!.trim()}${
        promptBabyNames.length > 0
          ? `\n- Previously Suggested Baby Names (do not repeat): ${promptBabyNames.join(', ')}`
          : ''
      }`,
    );
  }

  if (shouldGenerateSpiritualSloka) {
    promptBlocks.push(
      `Generate ONE daily spiritual sloka/verse matching:\n- Theme & Preferences: ${request.spiritualSlokaContext!.trim()}${
        recentSlokas.length > 0
          ? `\n- Previously Suggested Sloka Sources (do not repeat): ${recentSlokas.join(' | ')}`
          : ''
      }`,
    );
  }

  if (shouldGenerateBabyTalk) {
    promptBlocks.push(
      `Generate ONE daily "Talking to the Womb" (babyTalk) bonding prompt and read-aloud piece appropriate for this stage:${
        request.babyTalkContext?.trim()
          ? `\n- Preferences / Theme: ${request.babyTalkContext.trim()}`
          : ''
      }${
        recentBabyTalks.length > 0
          ? `\n- Previously Suggested Baby Talk Titles (do not repeat): ${recentBabyTalks.join(' | ')}`
          : ''
      }`,
    );
  }

  if (shouldGenerateMindPuzzles) {
    promptBlocks.push(
      `Include a calm, varied "mindPuzzles" object with ${puzzleTotal} puzzles (${puzzleAllocation.fiveClues} "fiveClues" mysteries, ${puzzleAllocation.rebus} "rebus" word pictures, ${puzzleAllocation.wordScramble} "wordScramble", and ${puzzleAllocation.riddle} "riddle" brain teasers) for today's Mindful Play. For any variety with count 0, return an empty array [].`,
    );
  }

  const userPrompt = promptBlocks.join('\n\n');

  const schemaProperties: Record<string, unknown> = {};
  const requiredFields: string[] = [];

  if (shouldGenerateMoment) {
    schemaProperties.category = {
      type: 'STRING',
      enum: ['baby-fact', 'body-fact', 'pregnancy-tip', 'did-you-know', 'milestone', 'couple'],
    };
    schemaProperties.header = { type: 'STRING' };
    schemaProperties.card = {
      type: 'OBJECT',
      properties: {
        title: { type: 'STRING' },
        content: { type: 'STRING' },
      },
      required: ['title', 'content'],
    };
    schemaProperties.emoji = { type: 'STRING' };
    requiredFields.push('category', 'header', 'card', 'emoji');
  }

  if (shouldGenerateBabyNames) {
    schemaProperties.babyNames = {
      type: 'ARRAY',
      items: {
        type: 'OBJECT',
        properties: {
          name: { type: 'STRING' },
          meaning: { type: 'STRING' },
          gender: {
            type: 'STRING',
            enum: ['Boy', 'Girl', 'Unisex'],
          },
        },
        required: ['name', 'meaning', 'gender'],
      },
    };
    requiredFields.push('babyNames');
  }

  if (shouldGenerateSpiritualSloka) {
    schemaProperties.spiritualSloka = {
      type: 'OBJECT',
      properties: {
        source: { type: 'STRING' },
        originalScript: { type: 'STRING' },
        transliteration: { type: 'STRING' },
        translation: { type: 'STRING' },
        reflection: { type: 'STRING' },
      },
      required: ['source', 'originalScript', 'transliteration', 'translation', 'reflection'],
    };
    requiredFields.push('spiritualSloka');
  }

  if (shouldGenerateBabyTalk) {
    schemaProperties.babyTalk = {
      type: 'OBJECT',
      properties: {
        title: {
          type: 'STRING',
          description: 'Short, inviting title in English for today’s womb-bonding moment.',
        },
        prompt: {
          type: 'STRING',
          description:
            '1-2 gentle sentences in English suggesting how the parents can share this moment.',
        },
        script: {
          type: 'STRING',
          description: 'The complete read-aloud content in English.',
        },
        nativeScript: {
          type: 'STRING',
          description:
            'The complete read-aloud content translated/written in the native or second language mentioned in the user preferences (e.g., Hindi). Return an empty string only if no non-English language or cultural context is mentioned.',
        },
        nativeLanguage: {
          type: 'STRING',
          description:
            'The display name of the language in nativeScript (e.g., "Hindi"). Return an empty string if nativeScript is empty.',
        },
      },
      required: ['title', 'prompt', 'script', 'nativeScript', 'nativeLanguage'],
    };
    requiredFields.push('babyTalk');
  }

  if (shouldGenerateMindPuzzles) {
    schemaProperties.mindPuzzles = buildDailyMindPuzzlesSchema(puzzleAllocation);
    requiredFields.push('mindPuzzles');
  }

  const thinkingConfig = getGeminiThinkingConfig(
    shouldGenerateMindPuzzles ? ThinkingLevel.LOW : ThinkingLevel.MINIMAL,
    model,
  );

  try {
    const response = await generateContentWithTokenGuard(
      ai,
      {
        model: model,
        contents: userPrompt,
        config: {
          ...(thinkingConfig ? { thinkingConfig } : {}),
          systemInstruction: buildDailyDigestPrompt({
            includeMoment: shouldGenerateMoment,
            includeBabyNames: shouldGenerateBabyNames,
            includeSpiritualSloka: shouldGenerateSpiritualSloka,
            includeBabyTalk: shouldGenerateBabyTalk,
            includeMindPuzzles: shouldGenerateMindPuzzles,
          }).trim(),
          responseMimeType: 'application/json',
          responseSchema: {
            type: 'OBJECT',
            properties: schemaProperties,
            required: requiredFields,
          },
        },
      },
      {
        featureLabel: 'Daily Digest',
        maxInputTokens: 30_000,
      },
    );

    if (!response.text) {
      throw new Error('Gemini returned an empty response for the daily digest.');
    }

    const parsed = JSON.parse(response.text) as DailyDigestResponse;
    const sanitizedMindPuzzles = shouldGenerateMindPuzzles
      ? sanitizeDailyMindPuzzles(parsed.mindPuzzles)
      : undefined;

    const filteredBabyNames = shouldGenerateBabyNames
      ? filterBabyNameSuggestions(parsed.babyNames, targetBabyNameCount, localExcludeBabyNames)
      : undefined;

    return {
      ...parsed,
      ...(shouldGenerateBabyNames ? { babyNames: filteredBabyNames } : {}),
      ...(sanitizedMindPuzzles
        ? {
            mindPuzzles: {
              ...sanitizedMindPuzzles,
              updatedAt: sanitizedMindPuzzles.updatedAt ?? Date.now(),
            },
          }
        : { mindPuzzles: undefined }),
    };
  } catch (error: unknown) {
    if (isGeminiInputTokenLimitError(error)) {
      throw error;
    }
    const message = error instanceof Error ? error.message : 'Unknown error';
    throw new Error(`Failed to generate daily digest: ${message}`, { cause: error });
  }
};
