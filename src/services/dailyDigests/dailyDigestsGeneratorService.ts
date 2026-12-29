import { doc, getDoc } from 'firebase/firestore';
import { getProfilesCollection } from '../../lib/collections';
import {
  generateDailyDigest,
  type DailyDigestCategory,
  type DailyDigestResponse,
} from '../ai/dailyDigestService';
import { getDailyDigest, saveDailyDigest, getRecentDailyDigests, getTodayDateId } from './dailyDigestsService';
import { getGeneratedBabyNames, saveGeneratedBabyNames } from './generatedBabyNamesService';
import { getPregnancyAge } from '../../utils/pregnancyUtils';
import type { DailyDigest } from '../../models/dailyDigest';
import { countDailyMindPuzzles, sanitizeDailyMindPuzzles } from '../../models/mindPuzzle';
import {
  computeDailyMixAllocation,
  loadMindPuzzlePreferences,
} from '../../utils/mindPuzzlePreferences';

const CATEGORIES: DailyDigestCategory[] = [
  'baby-fact',
  'body-fact',
  'pregnancy-tip',
  'did-you-know',
  'milestone',
  'couple',
];

export type DailyDigestOverrideField = keyof DailyDigestResponse;

const inFlightGenerations = new Map<string, Promise<DailyDigest>>();

const isFieldPresent = (digest: DailyDigest | null, field: DailyDigestOverrideField): boolean => {
  if (!digest) return false;
  if (field === 'mindPuzzles') {
    const sanitized = sanitizeDailyMindPuzzles(digest.mindPuzzles);
    return countDailyMindPuzzles(sanitized) > 0;
  }
  const val = digest[field];
  if (val === undefined || val === null) return false;
  if (Array.isArray(val)) return val.length > 0;
  if (typeof val === 'string') return val.trim().length > 0;
  if (typeof val === 'object') return Object.values(val).some(v => typeof v === 'string' && v.trim().length > 0);
  return true;
};

export const generateAndSaveDailyDigestForToday = async (
  userId: string,
  profileId: string,
  userApiKey?: string,
  useCache: boolean = true,
  overrideFields?: DailyDigestOverrideField[]
): Promise<DailyDigest> => {
  const dateId = getTodayDateId();
  const inFlightKey = `${userId}:${profileId}:${dateId}`;

  if (useCache && inFlightGenerations.has(inFlightKey)) {
    return inFlightGenerations.get(inFlightKey)!;
  }

  const runGeneration = async (): Promise<DailyDigest> => {
    // 1. Fetch the user's profile to calculate pregnancy progress and read preferences
    const profileRef = doc(getProfilesCollection(userId), profileId);
    const profileSnap = await getDoc(profileRef);

    if (!profileSnap.exists()) {
      throw new Error('Profile not found.');
    }

    const profile = profileSnap.data();
    const babyNameContext = typeof profile.babyNameContext === 'string' ? profile.babyNameContext.trim() : '';
    const babyNameCount = typeof profile.babyNameCount === 'number' && profile.babyNameCount > 0 ? profile.babyNameCount : 0;
    const wantsBabyNames = Boolean(babyNameContext && babyNameCount > 0);
    const spiritualSlokaContext = typeof profile.spiritualSlokaContext === 'string' ? profile.spiritualSlokaContext.trim() : '';
    const wantsSpiritualSloka = Boolean(spiritualSlokaContext);
    const wantsBabyTalk = Boolean(profile.babyTalkEnabled);
    const babyTalkContext = typeof profile.babyTalkContext === 'string' ? profile.babyTalkContext.trim() : '';
    const wantsAiPuzzles = profile.aiPuzzlesEnabled !== false;

    // 2. Fetch existing digest for today to check cache and preserve non-overridden fields
    const existingDigest = await getDailyDigest(userId, profileId, dateId);
    const hasExistingMoment = isFieldPresent(existingDigest, 'card');
    const hasExistingBabyNames = isFieldPresent(existingDigest, 'babyNames');
    const hasExistingSpiritualSloka = isFieldPresent(existingDigest, 'spiritualSloka');
    const hasExistingBabyTalk = isFieldPresent(existingDigest, 'babyTalk');

    if (useCache && existingDigest && hasExistingMoment) {
      if (
        (!wantsBabyNames || hasExistingBabyNames) &&
        (!wantsSpiritualSloka || hasExistingSpiritualSloka) &&
        (!wantsBabyTalk || hasExistingBabyTalk)
      ) {
        return existingDigest;
      }
    }

    // 3. Calculate Pregnancy Week and Day
    const age = getPregnancyAge(profile.lastMenstrualPeriod, profile.ultrasoundLastMenstrualPeriod);
    if (!age || age.isFuture) {
      throw new Error('Valid pregnancy start date not found in profile.');
    }
    const pregnancyWeek = age.weeks;
    const pregnancyDay = age.days;

    // 4. Determine which specific sections actually need to be generated (avoids regenerating
    //    the full digest when refreshing a single card or filling one newly-enabled section).
    const isScopedOverride = Boolean(
      overrideFields && overrideFields.length > 0 && existingDigest && hasExistingMoment
    );
    const shouldOverride = (field: DailyDigestOverrideField): boolean =>
      isScopedOverride
        ? Boolean(overrideFields?.includes(field))
        : !isFieldPresent(existingDigest, field) || !useCache;

    const needsMoment =
      !existingDigest ||
      !isFieldPresent(existingDigest, 'card') ||
      shouldOverride('card') ||
      shouldOverride('category') ||
      shouldOverride('header') ||
      shouldOverride('emoji');
    const needsBabyNames = wantsBabyNames && shouldOverride('babyNames');
    const needsSpiritualSloka = wantsSpiritualSloka && shouldOverride('spiritualSloka');
    const needsBabyTalk = wantsBabyTalk && shouldOverride('babyTalk');
    const needsMindPuzzles = wantsAiPuzzles && shouldOverride('mindPuzzles');

    // Select a random category
    const category = CATEGORIES[Math.floor(Math.random() * CATEGORIES.length)];

    // 5. Fetch compact recent digests and bounded newest-first generated baby names only if needed
    const needsDigestHistory = needsMoment || needsSpiritualSloka || needsBabyTalk || needsBabyNames;
    const [recentDigestsList, persistedGeneratedNames] = await Promise.all([
      needsDigestHistory ? getRecentDailyDigests(userId, profileId, 30) : Promise.resolve([]),
      needsBabyNames ? getGeneratedBabyNames(userId, profileId, 300) : Promise.resolve([]),
    ]);

    // Compact anti-repetition history (titles & sources only — avoids sending full prose/scripts)
    const recentMoments = needsMoment
      ? recentDigestsList
          .filter(d => d.card?.title)
          .slice(0, 20)
          .map(d => `[${d.category}] ${d.card.title.trim()}`)
      : [];

    const allKnownBabyNames = needsBabyNames
      ? Array.from(
          new Set(
            [
              ...persistedGeneratedNames,
              ...recentDigestsList.flatMap(d => d.babyNames?.map(b => b.name) ?? []),
            ]
              .map(name => name.trim())
              .filter(Boolean)
          )
        )
      : [];

    const recentSlokas = needsSpiritualSloka
      ? recentDigestsList
          .map(d => {
            const source = d.spiritualSloka?.source?.trim();
            if (source) return source;
            const fallback =
              d.spiritualSloka?.transliteration?.trim() ||
              d.spiritualSloka?.originalScript?.trim();
            return fallback ? fallback.slice(0, 40) : '';
          })
          .filter(Boolean)
          .slice(0, 30)
      : [];

    const recentBabyTalks = needsBabyTalk
      ? recentDigestsList
          .filter(d => d.babyTalk?.title)
          .slice(0, 20)
          .map(d => d.babyTalk!.title.trim())
      : [];

    // 6. Generate ONLY the needed sections via Gemini
    const mindPuzzleAllocation = needsMindPuzzles
      ? computeDailyMixAllocation(loadMindPuzzlePreferences(profileId))
      : undefined;
    const aiResponse = await generateDailyDigest(
      {
        pregnancyWeek,
        pregnancyDay,
        category,
        date: dateId,
        includeMoment: needsMoment,
        ...(needsMoment ? { recentMoments } : {}),
        includeMindPuzzles: needsMindPuzzles,
        ...(needsMindPuzzles && mindPuzzleAllocation ? { mindPuzzleAllocation } : {}),
        ...(needsBabyNames
          ? {
              babyNameContext,
              babyNameCount,
              recentBabyNames: allKnownBabyNames.slice(0, 60),
              excludeBabyNames: allKnownBabyNames,
            }
          : {}),
        ...(needsSpiritualSloka
          ? {
              spiritualSlokaContext,
              recentSlokas,
            }
          : {}),
        ...(needsBabyTalk
          ? {
              babyTalkEnabled: true,
              babyTalkContext,
              recentBabyTalks,
            }
          : {}),
      },
      userApiKey
    );

    // 7. Merge generated sections with existing digest fields
    const resolveField = <K extends DailyDigestOverrideField>(field: K): DailyDigestResponse[K] => {
      if (shouldOverride(field) || !existingDigest) {
        return aiResponse[field];
      }
      return existingDigest[field] ?? aiResponse[field];
    };

    const resolvedSpiritualSloka = resolveField('spiritualSloka');
    const resolvedBabyTalk = resolveField('babyTalk');
    const rawResolvedPuzzles = sanitizeDailyMindPuzzles(
      needsMindPuzzles ? resolveField('mindPuzzles') : existingDigest?.mindPuzzles
    );
    const resolvedMindPuzzles = rawResolvedPuzzles
      ? {
          ...rawResolvedPuzzles,
          updatedAt: rawResolvedPuzzles.updatedAt ?? Date.now(),
        }
      : null;

    const dailyDigest: DailyDigest = {
      category: resolveField('category'),
      header: resolveField('header'),
      card: resolveField('card'),
      emoji: resolveField('emoji'),
      babyNames: resolveField('babyNames') ?? [],
      ...(resolvedSpiritualSloka ? { spiritualSloka: resolvedSpiritualSloka } : {}),
      ...(resolvedBabyTalk ? { babyTalk: resolvedBabyTalk } : {}),
      ...(resolvedMindPuzzles ? { mindPuzzles: resolvedMindPuzzles } : {}),
      id: dateId,
      date: dateId,
      pregnancyWeek,
      pregnancyDay,
      createdAt: existingDigest?.createdAt ?? Date.now(),
    };

    await saveDailyDigest(userId, profileId, dailyDigest);

    if (shouldOverride('babyNames') && dailyDigest.babyNames && dailyDigest.babyNames.length > 0) {
      await saveGeneratedBabyNames(userId, profileId, dailyDigest.babyNames, dateId);
    }

    return dailyDigest;
  };

  const promise = runGeneration().finally(() => {
    if (inFlightGenerations.get(inFlightKey) === promise) {
      inFlightGenerations.delete(inFlightKey);
    }
  });

  if (useCache) {
    inFlightGenerations.set(inFlightKey, promise);
  }

  return promise;
};
