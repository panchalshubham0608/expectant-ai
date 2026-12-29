import type { Activity } from '../models/activity';
import type { DailyLog } from '../models/dailylLog';
import type { HydrationLog } from '../models/hydration';
import type { Meal } from '../models/meal';
import type { MedicationLog } from '../models/medication';
import type { MoodLog } from '../models/mood';
import type { Note } from '../models/note';
import type { SleepLog } from '../models/sleep';
import type { Symptom } from '../models/symptom';

export interface JournalExtractionLike {
  meals?: Partial<Meal>[];
  hydration?: Partial<HydrationLog>[];
  symptoms?: Partial<Symptom>[];
  mood?: Partial<MoodLog>;
  sleep?: Partial<SleepLog>;
  activities?: Partial<Activity>[];
  medications?: Partial<MedicationLog>[];
  notes?: string[];
  other?: string[];
}

const normalizeString = (val: unknown): string =>
  typeof val === 'string' ? val.trim().toLowerCase() : '';

export const canonicalSerialize = (value: unknown): string => {
  if (value === null || value === undefined) return 'null';
  if (typeof value === 'string') return JSON.stringify(value.trim());
  if (typeof value === 'number' || typeof value === 'boolean') return JSON.stringify(value);
  if (Array.isArray(value)) {
    return `[${value.map((item) => canonicalSerialize(item)).join(',')}]`;
  }
  if (typeof value === 'object') {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b));
    return `{${entries
      .map(([k, v]) => `${JSON.stringify(k)}:${canonicalSerialize(v)}`)
      .join(',')}}`;
  }
  return JSON.stringify(String(value));
};

const deduplicateByKey = <T>(
  items: readonly T[] | undefined,
  getKey: (item: T) => string,
): T[] => {
  if (!Array.isArray(items) || items.length === 0) return [];
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    if (item === undefined || item === null) continue;
    const key = getKey(item);
    if (!key || seen.has(key)) continue;
    seen.add(key);
    result.push(item);
  }
  return result;
};

const mealKey = (meal: Partial<Meal>): string =>
  canonicalSerialize({
    mealType: normalizeString(meal.mealType),
    consumedAt: normalizeString(meal.consumedAt),
    foods: Array.isArray(meal.foods)
      ? meal.foods.map((f) => ({
          name: normalizeString(f?.name),
          quantity: normalizeString(f?.quantity),
        }))
      : [],
    notes: normalizeString(meal.notes),
  });

const hydrationKey = (item: Partial<HydrationLog>): string =>
  canonicalSerialize({
    type: normalizeString(item.type),
    amountMl: typeof item.amountMl === 'number' ? item.amountMl : Number(item.amountMl ?? 0),
    timestamp: normalizeString(item.timestamp),
  });

const activityKey = (item: Partial<Activity>): string => {
  if (
    typeof item.id === 'string' &&
    (item.id.startsWith('gh-') || item.id.startsWith('manual-'))
  ) {
    return `id:${item.id}`;
  }
  return canonicalSerialize({
    type: normalizeString(item.type),
    durationMinutes: item.durationMinutes ?? null,
    intensity: normalizeString(item.intensity),
    steps: item.steps ?? null,
    distanceKm: item.distanceKm ?? null,
    caloriesKcal: item.caloriesKcal ?? null,
    averageHeartRateBpm: item.averageHeartRateBpm ?? null,
    timestamp: normalizeString(item.timestamp),
    source: normalizeString(item.source),
    notes: normalizeString(item.notes),
  });
};

const symptomKey = (item: Partial<Symptom>): string =>
  canonicalSerialize({
    type: normalizeString(item.type),
    severity: normalizeString(item.severity),
    startedAt: normalizeString(item.startedAt),
    notes: normalizeString(item.notes),
  });

const medicationLogKey = (item: Partial<MedicationLog>): string =>
  canonicalSerialize({
    medicineName: normalizeString(item.medicineName),
    scheduledTime: normalizeString(item.scheduledTime),
    takenTime: normalizeString(item.takenTime),
    dose: normalizeString(item.dose),
    taken: Boolean(item.taken),
  });

const noteObjectKey = (item: Partial<Note> | string): string => {
  if (typeof item === 'string') return normalizeString(item);
  return normalizeString(item?.text);
};

const stringEntryKey = (entry: string): string => normalizeString(entry);

export const deduplicateMeals = <T extends Partial<Meal>>(items?: readonly T[]): T[] =>
  deduplicateByKey(items, mealKey);

export const deduplicateHydration = <T extends Partial<HydrationLog>>(items?: readonly T[]): T[] =>
  deduplicateByKey(items, hydrationKey);

export const deduplicateActivities = <T extends Partial<Activity>>(items?: readonly T[]): T[] =>
  deduplicateByKey(items, activityKey);

export const deduplicateSymptoms = <T extends Partial<Symptom>>(items?: readonly T[]): T[] =>
  deduplicateByKey(items, symptomKey);

export const deduplicateMedicationLogs = <T extends Partial<MedicationLog>>(
  items?: readonly T[],
): T[] => deduplicateByKey(items, medicationLogKey);

export const deduplicateNotes = <T extends Partial<Note>>(items?: readonly T[]): T[] =>
  deduplicateByKey(items, noteObjectKey);

export const deduplicateStringList = (items?: readonly string[]): string[] =>
  deduplicateByKey(
    Array.isArray(items) ? items.filter((item): item is string => typeof item === 'string') : [],
    stringEntryKey,
  );

export const deduplicateJournalExtraction = <T extends JournalExtractionLike>(
  extraction?: T,
): {
  meals: Partial<Meal>[];
  hydration: Partial<HydrationLog>[];
  symptoms: Partial<Symptom>[];
  activities: Partial<Activity>[];
  medications: Partial<MedicationLog>[];
  mood?: Partial<MoodLog>;
  sleep?: Partial<SleepLog>;
  notes: string[];
  other: string[];
} => ({
  meals: deduplicateMeals(extraction?.meals),
  hydration: deduplicateHydration(extraction?.hydration),
  symptoms: deduplicateSymptoms(extraction?.symptoms),
  activities: deduplicateActivities(extraction?.activities),
  medications: deduplicateMedicationLogs(extraction?.medications),
  ...(extraction?.mood ? { mood: extraction.mood } : {}),
  ...(extraction?.sleep ? { sleep: extraction.sleep } : {}),
  notes: deduplicateStringList(extraction?.notes),
  other: deduplicateStringList(extraction?.other),
});

export const hasJournalExtractionContent = (extraction?: JournalExtractionLike | null): boolean => {
  if (!extraction) return false;
  return Boolean(
    (extraction.meals?.length ?? 0) > 0 ||
      (extraction.hydration?.length ?? 0) > 0 ||
      (extraction.symptoms?.length ?? 0) > 0 ||
      (extraction.activities?.length ?? 0) > 0 ||
      (extraction.medications?.length ?? 0) > 0 ||
      (extraction.notes?.length ?? 0) > 0 ||
      (extraction.other?.length ?? 0) > 0 ||
      Boolean(extraction.mood) ||
      Boolean(extraction.sleep),
  );
};

export const deduplicateDailyLog = <T extends Partial<DailyLog>>(
  log: T,
): { cleaned: T; removedCount: number } => {
  const meals = deduplicateMeals(log.meals);
  const hydration = deduplicateHydration(log.hydration);
  const activities = deduplicateActivities(log.activities);
  const symptoms = deduplicateSymptoms(log.symptoms);
  const medications = deduplicateMedicationLogs(log.medications);
  const notes = deduplicateNotes(log.notes);

  const originalTotal =
    (log.meals?.length ?? 0) +
    (log.hydration?.length ?? 0) +
    (log.activities?.length ?? 0) +
    (log.symptoms?.length ?? 0) +
    (log.medications?.length ?? 0) +
    (log.notes?.length ?? 0);

  const dedupedTotal =
    meals.length +
    hydration.length +
    activities.length +
    symptoms.length +
    medications.length +
    notes.length;

  const removedCount = Math.max(0, originalTotal - dedupedTotal);

  if (removedCount === 0) {
    return { cleaned: log, removedCount: 0 };
  }

  return {
    cleaned: {
      ...log,
      meals,
      hydration,
      activities,
      symptoms,
      medications,
      notes,
    },
    removedCount,
  };
};
