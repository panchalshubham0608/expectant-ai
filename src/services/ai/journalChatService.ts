import type { ConversationMessage } from '../../models/chat';
import type { MoodLog } from '../../models/mood';
import type { SleepLog } from '../../models/sleep';
import type { Activity } from '../../models/activity';
import type { HydrationLog } from '../../models/hydration';
import type { Meal } from '../../models/meal';
import type { MedicationLog } from '../../models/medication';
import type {
  CustomIntervalUnit,
  DayOfWeek,
  ReminderFrequency,
} from '../../models/reminder';
import type { Symptom } from '../../models/symptom';
import type { VitalCategory } from '../../models/measurement';

export {
  generateJournalChatReply,
  mergeJournalExtraction,
  normalizeSuggestedAppointment,
  normalizeSuggestedReminder,
  normalizeSuggestedVitals,
} from './journalChatAI';
export {
  buildJournalChatContext,
  type JournalChatContextInput,
  type JournalChatContext,
} from './journalChatContextBuilder';
export {
  saveJournalChatTurn,
  updateJournalChatSuggestedAppointment,
  updateJournalChatSuggestedReminder,
  updateJournalChatSuggestedVitals,
  clearJournalChats,
  deleteJournalChatMessages,
  upsertDailyLogFromExtraction,
  subscribeToJournalChats,
  subscribeToRecentDailyLogs,
} from './journalChatPersistence';
export {
  deduplicateDailyLog,
  deduplicateJournalExtraction,
  hasJournalExtractionContent,
} from '../../utils/dailyLogDeduplication';

export interface JournalMessageExtraction {
  meals: Partial<Meal>[];
  hydration: Partial<HydrationLog>[];
  symptoms: Partial<Symptom>[];
  mood?: Partial<MoodLog>;
  sleep?: Partial<SleepLog>;
  activities: Partial<Activity>[];
  medications: Partial<MedicationLog>[];
  notes: string[];
  other: string[];
}

export interface ChatSuggestedAppointment {
  reason: string;
  scheduledAt?: string;
  doctorName?: string;
  specialty?: string;
  hospital?: string;
  questions?: string[];
  savedAppointmentId?: string;
  dismissed?: boolean;
}

export interface ChatSuggestedReminder {
  title: string;
  description?: string;
  frequency?: ReminderFrequency;
  times?: string[];
  interval?: number;
  intervalUnit?: 'hours' | 'minutes';
  startTime?: string;
  endTime?: string;
  daysOfWeek?: DayOfWeek[];
  customInterval?: number;
  customIntervalUnit?: CustomIntervalUnit;
  startDate?: string;
  endDate?: string;
  savedReminderId?: string;
  dismissed?: boolean;
}

export interface ChatSuggestedVitalItem {
  id: string;
  label: string;
  value: string;
  unit?: string;
  category?: VitalCategory;
  normalRange?: string;
  measuredAt: string;
  sourceReportTitle?: string;
  notes?: string;
  selected?: boolean;
}

export interface ChatSuggestedVitals {
  items: ChatSuggestedVitalItem[];
  savedAt?: string;
  dismissed?: boolean;
}

export interface JournalChatReply {
  answer: string;
  followUpQuestion?: string;
  summary?: string;
  suggestedAppointment?: ChatSuggestedAppointment;
  suggestedReminder?: ChatSuggestedReminder;
  suggestedVitals?: ChatSuggestedVitals;
}

export interface JournalChatTurnResult {
  /** Cumulative deduplicated extraction for the current day/session. */
  extracted: JournalMessageExtraction;
  /** Only the items newly extracted from the current turn (used for Firestore persistence). */
  newlyExtracted: JournalMessageExtraction;
  reply: JournalChatReply;
}

export interface JournalChatRecord extends ConversationMessage {
  extracted?: JournalMessageExtraction;
  reply?: JournalChatReply;
  profileId?: string;
}

export const EMPTY_JOURNAL_EXTRACTION: JournalMessageExtraction = {
  meals: [],
  hydration: [],
  symptoms: [],
  activities: [],
  medications: [],
  notes: [],
  other: [],
};

