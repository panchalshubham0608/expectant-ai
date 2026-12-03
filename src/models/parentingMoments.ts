export type PracticeChoiceOutcome = 'reflex' | 'closer' | 'reset';

export type ParentingCardKind = 'illustrated-comic' | 'quote-comic' | 'teach-early';

export type ParentingCardPalette = 'sage' | 'amber' | 'sky' | 'rose' | 'indigo' | 'teal';

export interface PracticeChoice {
  id: string;
  text: string;
  outcome: PracticeChoiceOutcome;
  outcomeLabel: string;
  childReaction: string;
  why: string;
}

export interface ParentingVideo {
  id: string;
  youtubeId: string;
  title: string;
  source: string;
  durationLabel: string;
  format: string;
  takeaway: string;
  contentNote?: string;
}

/**
 * Short, punchy lines designed to be read in 2–3 seconds on each swipeable
 * storyboard slide (no long paragraphs).
 */
export interface StoryboardSlides {
  hook: string;
  /** Used on two-panel 'illustrated-comic' and 'quote-comic' cards. */
  insteadOf?: string;
  insteadOfTag?: string;
  /** Primary phrase/script shown in the bold callout bubble. */
  doInstead: string;
  doInsteadTag?: string;
  /** Used on 'teach-early' positive foundation cards ("Start like this"). */
  startHabit?: string;
  /** Used on 'teach-early' positive foundation cards ("Lifelong superpower"). */
  superpower?: string;
  whyShort: string;
  oneMove: string;
  theyLearn: string;
  repairShort: string;
  partnerLine: string;
}

export interface ParentingScenario {
  id: string;
  kind: ParentingCardKind;
  palette: ParentingCardPalette;
  /** Short subtle visual micro-tag on typography/foundation posters (not a filter). */
  badgeLabel: string;
  title: string;
  shortLabel: string;
  reflexImageSrc?: string;
  reflexImageAlt?: string;
  imageSrc?: string;
  imageAlt?: string;
  slides: StoryboardSlides;
  practicePrompt: string;
  practiceChoices: readonly [PracticeChoice, PracticeChoice, PracticeChoice];
  video: ParentingVideo;
  askCompanionPrompt: string;
}

export const MAX_CUSTOM_SITUATION_LENGTH = 240;

const SAFE_PROFILE_KEY_REGEX = /^[A-Za-z0-9_-]{1,128}$/;

export type StoredScenarioKind = 'saved' | 'practiced' | 'interacted';

const buildStorageKey = (
  kind: StoredScenarioKind | 'daily',
  profileId: string,
): string | null => {
  const trimmed = profileId.trim();
  if (!SAFE_PROFILE_KEY_REGEX.test(trimmed)) return null;
  return `expectant_ai_parenting_${kind}_${trimmed}`;
};

/**
 * Returns local calendar date in YYYY-MM-DD format so daily rotation flips at
 * local midnight rather than UTC midnight.
 */
export const getLocalDateKey = (date: Date = new Date()): string => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Reads an allow-listed array of non-sensitive scenario IDs from localStorage.
 * Fails safely to an empty set if storage is unavailable or malformed.
 */
export const loadStoredScenarioIds = (
  kind: StoredScenarioKind,
  profileId: string | undefined,
  allowedIds: ReadonlySet<string>,
): Set<string> => {
  if (!profileId || typeof window === 'undefined') return new Set();
  const key = buildStorageKey(kind, profileId);
  if (!key) return new Set();

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return new Set();
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return new Set();

    const valid = new Set<string>();
    for (const entry of parsed) {
      if (typeof entry === 'string' && allowedIds.has(entry)) {
        valid.add(entry);
      }
    }
    return valid;
  } catch {
    return new Set();
  }
};

/**
 * Saves an allow-listed set of non-sensitive scenario IDs to localStorage.
 */
export const saveStoredScenarioIds = (
  kind: StoredScenarioKind,
  profileId: string | undefined,
  ids: ReadonlySet<string>,
  allowedIds: ReadonlySet<string>,
): void => {
  if (!profileId || typeof window === 'undefined') return;
  const key = buildStorageKey(kind, profileId);
  if (!key) return;

  try {
    const filtered = [...ids].filter((id) => allowedIds.has(id));
    window.localStorage.setItem(key, JSON.stringify(filtered));
  } catch {
    // Ignore storage quota / private browsing errors gracefully.
  }
};

/**
 * Returns the union of saved, practiced, and interacted scenario IDs for a profile.
 */
export const loadAllInteractedScenarioIds = (
  profileId: string | undefined,
  allowedIds: ReadonlySet<string>,
): Set<string> => {
  const combined = loadStoredScenarioIds('interacted', profileId, allowedIds);
  for (const id of loadStoredScenarioIds('saved', profileId, allowedIds)) combined.add(id);
  for (const id of loadStoredScenarioIds('practiced', profileId, allowedIds)) combined.add(id);
  return combined;
};

export interface CachedDailyScenario {
  date: string;
  scenarioId: string;
}

const DATE_KEY_REGEX = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Reads the cached daily scenario entry (`{ date, scenarioId }`) from localStorage.
 */
export const loadCachedDailyScenario = (
  profileId: string | undefined,
  allowedIds: ReadonlySet<string>,
): CachedDailyScenario | null => {
  if (!profileId || typeof window === 'undefined') return null;
  const key = buildStorageKey('daily', profileId);
  if (!key) return null;

  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) return null;

    const record = parsed as Record<string, unknown>;
    if (
      typeof record.date === 'string' &&
      DATE_KEY_REGEX.test(record.date) &&
      typeof record.scenarioId === 'string' &&
      allowedIds.has(record.scenarioId)
    ) {
      return { date: record.date, scenarioId: record.scenarioId };
    }
    return null;
  } catch {
    return null;
  }
};

/**
 * Persists the chosen scenario ID for the given local calendar date.
 */
export const saveCachedDailyScenario = (
  profileId: string | undefined,
  date: string,
  scenarioId: string,
  allowedIds: ReadonlySet<string>,
): void => {
  if (!profileId || typeof window === 'undefined') return;
  if (!DATE_KEY_REGEX.test(date) || !allowedIds.has(scenarioId)) return;
  const key = buildStorageKey('daily', profileId);
  if (!key) return;

  try {
    window.localStorage.setItem(key, JSON.stringify({ date, scenarioId }));
  } catch {
    // Ignore storage quota / private browsing errors gracefully.
  }
};

/**
 * Formats a user-entered parenting situation into a structured, length-bounded
 * prompt for MIRA chat without injecting raw HTML or unbounded text.
 */
export const buildCustomSituationPrompt = (rawSituation: string): string | null => {
  const cleaned = rawSituation
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_CUSTOM_SITUATION_LENGTH);
  if (cleaned.length < 4) return null;

  return (
    `Help me handle this parenting moment with short, memorable storyboard lines (no long paragraphs): "${cleaned}". ` +
    `Give me: (1) Instead of… (1 short line), (2) Try this instead (1 short script), ` +
    `(3) Why they do it (1 line), (4) One quick physical move, and (5) A 10-second repair line if I already snapped.`
  ).slice(0, 600);
};
