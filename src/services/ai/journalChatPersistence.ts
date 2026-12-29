import {
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import type { Activity } from '../../models/activity';
import type { HydrationLog } from '../../models/hydration';
import type { Meal } from '../../models/meal';
import type { MedicationLog } from '../../models/medication';
import type { ConversationMessage } from '../../models/chat';
import type { DailyLog } from '../../models/dailylLog';
import type { Note } from '../../models/note';
import type { ExpectantProfile } from '../../models/profile';
import type { Symptom } from '../../models/symptom';
import type { VitalLog } from '../../models/vital';
import {
  getDailyLogsCollection,
  getJournalChatsCollection,
  requireDb,
} from '../../lib/collections';
import { getPregnancyAge } from '../../utils/pregnancyUtils';
import {
  deduplicateDailyLog,
  hasJournalExtractionContent,
} from '../../utils/dailyLogDeduplication';
import type {
  ChatSuggestedAppointment,
  ChatSuggestedReminder,
  ChatSuggestedVitals,
  JournalMessageExtraction,
  JournalChatReply,
  JournalChatRecord,
} from './journalChatService';

const getDateKey = (value?: string) => {
  const date = value ? new Date(value) : new Date();
  if (Number.isNaN(date.getTime())) {
    return new Date().toISOString().slice(0, 10);
  }
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

const asNonEmptyArray = <T>(items?: T[]) => items ?? [];

const stripUndefinedDeep = <T>(value: T): T => {
  if (Array.isArray(value)) {
    return value
      .filter((item) => item !== undefined)
      .map((item) => stripUndefinedDeep(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object' && value.constructor === Object) {
    const cleaned: Record<string, unknown> = {};
    for (const [key, val] of Object.entries(value as Record<string, unknown>)) {
      if (val !== undefined) {
        cleaned[key] = stripUndefinedDeep(val);
      }
    }
    return cleaned as T;
  }
  return value;
};

export const saveJournalChatTurn = async (
  userId: string,
  profileId: string,
  message: ConversationMessage,
  extracted?: JournalMessageExtraction,
  reply?: JournalChatReply
): Promise<void> => {
  const chatsRef = getJournalChatsCollection(userId, profileId);
  const chatDocRef = doc(chatsRef, message.id);

  const emptyExtraction: JournalMessageExtraction = {
    meals: [],
    hydration: [],
    symptoms: [],
    activities: [],
    medications: [],
    notes: [],
    other: [],
  };

  const payload = stripUndefinedDeep({
    ...message,
    extracted: extracted ?? emptyExtraction,
    reply: reply ?? null,
    profileId,
  });

  await setDoc(
    chatDocRef,
    {
      ...payload,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
};

export const updateJournalChatSuggestedAppointment = async (
  userId: string,
  profileId: string,
  messageId: string,
  suggestedAppointment: ChatSuggestedAppointment
): Promise<void> => {
  const chatsRef = getJournalChatsCollection(userId, profileId);
  const chatDocRef = doc(chatsRef, messageId);

  await setDoc(
    chatDocRef,
    stripUndefinedDeep({
      reply: {
        suggestedAppointment,
      },
      updatedAt: serverTimestamp(),
    }),
    { merge: true }
  );
};

export const updateJournalChatSuggestedReminder = async (
  userId: string,
  profileId: string,
  messageId: string,
  suggestedReminder: ChatSuggestedReminder
): Promise<void> => {
  const chatsRef = getJournalChatsCollection(userId, profileId);
  const chatDocRef = doc(chatsRef, messageId);

  await setDoc(
    chatDocRef,
    stripUndefinedDeep({
      reply: {
        suggestedReminder,
      },
      updatedAt: serverTimestamp(),
    }),
    { merge: true }
  );
};

export const updateJournalChatSuggestedVitals = async (
  userId: string,
  profileId: string,
  messageId: string,
  suggestedVitals: ChatSuggestedVitals
): Promise<void> => {
  const chatsRef = getJournalChatsCollection(userId, profileId);
  const chatDocRef = doc(chatsRef, messageId);

  await setDoc(
    chatDocRef,
    stripUndefinedDeep({
      reply: {
        suggestedVitals,
      },
      updatedAt: serverTimestamp(),
    }),
    { merge: true }
  );
};

export const clearJournalChats = async (
  userId: string,
  profileId: string
): Promise<void> => {
  const chatsRef = getJournalChatsCollection(userId, profileId);
  const snapshot = await getDocs(chatsRef);
  if (snapshot.empty) return;

  const db = requireDb();
  const batch = writeBatch(db);
  snapshot.docs.forEach((docSnap) => {
    batch.delete(docSnap.ref);
  });
  await batch.commit();
};

export const deleteJournalChatMessages = async (
  userId: string,
  profileId: string,
  messageIds: string[]
): Promise<void> => {
  const validIds = messageIds.filter(
    (id) => Boolean(id) && id !== 'welcome-1' && !id.startsWith('error-')
  );
  if (validIds.length === 0) return;

  const chatsRef = getJournalChatsCollection(userId, profileId);
  const db = requireDb();
  const batch = writeBatch(db);

  validIds.forEach((msgId) => {
    batch.delete(doc(chatsRef, msgId));
  });

  await batch.commit();
};

export const upsertDailyLogFromExtraction = async (
  userId: string,
  profileId: string,
  extraction: JournalMessageExtraction,
  options?: {
    date?: string;
    profile?: Partial<ExpectantProfile> | null;
  }
): Promise<DailyLog> => {
  const dateKey = getDateKey(options?.date);
  const dailyLogRef = doc(getDailyLogsCollection(userId, profileId), dateKey);
  const snapshot = await getDoc(dailyLogRef);
  const rawPrevious = snapshot.exists() ? (snapshot.data() as Partial<DailyLog>) : {};
  const { cleaned: previous, removedCount: previousDupesRemoved } =
    deduplicateDailyLog(rawPrevious);

  const hasNewContent = hasJournalExtractionContent(extraction);
  if (!hasNewContent && previousDupesRemoved === 0 && snapshot.exists()) {
    return previous as DailyLog;
  }

  const nowIso = new Date().toISOString();

  // Stamp timestamps on newly extracted items missing one so legitimate separate entries
  // logged later in the same day stay distinct while identical duplicates still collapse.
  const stampedMeals = asNonEmptyArray((extraction.meals as Meal[]) ?? []).map((meal) => ({
    ...meal,
    consumedAt: meal.consumedAt || nowIso,
  }));
  const stampedHydration = asNonEmptyArray((extraction.hydration as HydrationLog[]) ?? []).map(
    (entry) => ({
      ...entry,
      timestamp: entry.timestamp || nowIso,
    }),
  );
  const stampedActivities = asNonEmptyArray((extraction.activities as Activity[]) ?? []).map(
    (activity) => ({
      ...activity,
      timestamp: activity.timestamp || nowIso,
    }),
  );
  const stampedSymptoms = asNonEmptyArray((extraction.symptoms as Symptom[]) ?? []).map((symptom) => ({
    ...symptom,
    startedAt: symptom.startedAt || nowIso,
  }));

  const age = getPregnancyAge(
    options?.profile?.lastMenstrualPeriod,
    options?.profile?.ultrasoundLastMenstrualPeriod
  );
  const calculatedWeek = age && !age.isFuture ? age.currentWeek : undefined;

  const { cleaned: merged } = deduplicateDailyLog<DailyLog>({
    id: dateKey,
    profileId,
    date: dateKey,
    pregnancyWeek: calculatedWeek ?? previous.pregnancyWeek ?? 1,
    status: 'ongoing',
    meals: [...asNonEmptyArray((previous.meals as Meal[]) ?? []), ...stampedMeals],
    hydration: [
      ...asNonEmptyArray((previous.hydration as HydrationLog[]) ?? []),
      ...stampedHydration,
    ],
    activities: [
      ...asNonEmptyArray((previous.activities as Activity[]) ?? []),
      ...stampedActivities,
    ],
    ...(previous.activitySummary ? { activitySummary: previous.activitySummary } : {}),
    symptoms: [...asNonEmptyArray((previous.symptoms as Symptom[]) ?? []), ...stampedSymptoms],
    medications: [
      ...asNonEmptyArray((previous.medications as MedicationLog[]) ?? []),
      ...asNonEmptyArray((extraction.medications as MedicationLog[]) ?? []),
    ],
    ...(extraction.sleep || previous.sleep
      ? { sleep: (extraction.sleep ?? previous.sleep) as DailyLog['sleep'] }
      : {}),
    vitals: [...asNonEmptyArray((previous.vitals ?? []) as VitalLog[])],
    ...(extraction.mood || previous.mood
      ? { mood: (extraction.mood ?? previous.mood) as DailyLog['mood'] }
      : {}),
    notes: [
      ...asNonEmptyArray((previous.notes as Note[]) ?? []),
      ...(extraction.notes ?? []).map((entry) => ({ text: entry, time: nowIso }) as Note),
      ...(extraction.other ?? []).map(
        (entry) => ({ text: `[Other] ${entry}`, time: nowIso }) as Note
      ),
    ],
    createdAt: previous.createdAt ?? nowIso,
    updatedAt: nowIso,
  });

  await setDoc(dailyLogRef, stripUndefinedDeep(merged), { merge: true });
  return merged;
};

export const subscribeToJournalChats = (
  userId: string,
  profileId: string,
  onUpdate: (messages: JournalChatRecord[]) => void,
  onError?: (error: Error) => void
): ReturnType<typeof onSnapshot> => {
  const q = query(
    getJournalChatsCollection(userId, profileId),
    orderBy('timestamp', 'desc'),
    limit(60)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const messages = snapshot.docs
        .map((docSnapshot) => ({
          id: docSnapshot.id,
          ...docSnapshot.data(),
        }))
        .reverse() as JournalChatRecord[];
      onUpdate(messages);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
};

export const subscribeToRecentDailyLogs = (
  userId: string,
  profileId: string,
  onUpdate: (logs: DailyLog[]) => void,
  maxDays = 7
): ReturnType<typeof onSnapshot> => {
  const q = query(
    getDailyLogsCollection(userId, profileId),
    orderBy('date', 'desc'),
    limit(maxDays)
  );
  return onSnapshot(
    q,
    (snapshot) => {
      const logs = snapshot.docs.map((docSnapshot) => {
        const rawLog = {
          id: docSnapshot.id,
          ...docSnapshot.data(),
        } as DailyLog;
        return deduplicateDailyLog(rawLog).cleaned;
      });
      onUpdate(logs);
    },
    () => undefined
  );
};