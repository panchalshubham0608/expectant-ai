import type { Appointment } from '../../models/appointment';
import type { ConversationMessage } from '../../models/chat';
import type { DailyLog } from '../../models/dailylLog';
import type { AIHealthActivityInsight } from '../../models/health';
import type { Measurement } from '../../models/measurement';
import type { Medication } from '../../models/medication';
import type { ExpectantProfile } from '../../models/profile';
import type { Reminder } from '../../models/reminder';
import type { Report } from '../../models/report';
import { getPregnancyAge } from '../../utils/pregnancyUtils';
import type { ChatAttachmentInput } from '../../utils/chatAttachments';
import {
  deduplicateDailyLog,
  deduplicateJournalExtraction,
  hasJournalExtractionContent,
} from '../../utils/dailyLogDeduplication';
import type { JournalMessageExtraction } from './journalChatService';

const CLINICAL_QUERY_REGEX =
  /\b(report|reports|scan|ultrasound|sonography|lab|labs|blood|urine|test|tests|prescription|doctor|dr\.?|clinic|hospital|appointment|appointments|visit|visits|follow[- ]?up|vital|vitals|measurement|measurements|weight|bp|blood\s*pressure|sugar|glucose|hemoglobin|hb|hgb|heart\s*rate|fhr|gestational|medicine|medicines|medication|medications|tablet|dose|dosage|supplement|iron|calcium|diagnosis|diagnoses|symptom|symptoms|pain|bleeding|swelling|nausea|headache|compare|comparison|trend|history|previous|past|checkup|result|results|anomaly|thyroid|tsh|ferritin|platelet)\b/i;

const MAX_CONVERSATION_TURNS = 10;
const MAX_HISTORY_MESSAGE_CHARS = 600;
const FULL_DAILY_LOGS_DAYS = 3;

export const isClinicalChatQuery = (
  message: string,
  hasAttachments: boolean = false,
): boolean => hasAttachments || CLINICAL_QUERY_REGEX.test(message);

const truncateText = (text: string, maxChars: number): string => {
  const trimmed = text.trim();
  if (trimmed.length <= maxChars) return trimmed;
  return `${trimmed.slice(0, maxChars - 1)}…`;
};

const calculateAgeYears = (dateOfBirth?: string): number | undefined => {
  if (!dateOfBirth) return undefined;
  const dob = new Date(dateOfBirth);
  if (Number.isNaN(dob.getTime())) return undefined;
  const today = new Date();
  let age = today.getFullYear() - dob.getFullYear();
  const monthDiff = today.getMonth() - dob.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < dob.getDate())) {
    age -= 1;
  }
  return age >= 0 ? age : undefined;
};

export interface JournalChatContextInput {
  message: string;
  attachments?: ChatAttachmentInput[];
  profile?: Partial<ExpectantProfile> | null;
  reports?: Report[] | null;
  appointments?: Appointment[] | null;
  measurements?: Measurement[] | null;
  medications?: Medication[] | null;
  reminders?: Reminder[] | null;
  recentDailyLogs?: DailyLog[] | null;
  healthActivityInsight?: AIHealthActivityInsight | null;
  history?: ConversationMessage[];
  knownState?: JournalMessageExtraction;
}

export interface JournalChatReportContext {
  title: string;
  reportType: string;
  reportDate: string;
  pregnancyWeek?: string | null;
  doctor?: string | null;
  hospital?: string | null;
  plainEnglishSummary?: string;
  importantFindings?: string[];
  diagnoses?: string[];
  recommendations?: string[];
  questionsForDoctor?: string[];
  measurements?: Array<{
    label: string;
    value: string;
    unit?: string;
    measuredAt?: string;
  }>;
  medicines?: Array<{
    name: string;
    dose?: string;
    frequency?: string;
    duration?: string;
    instructions?: string;
  }>;
  historicalComparison?: Report['historicalComparison'];
  nextVisit?: string;
}

export interface JournalChatCompactDailyLog {
  date: string;
  pregnancyWeek: number;
  meals?: DailyLog['meals'];
  hydration?: DailyLog['hydration'];
  symptoms?: DailyLog['symptoms'];
  activities?: DailyLog['activities'];
  activitySummary?: Omit<NonNullable<DailyLog['activitySummary']>, 'exercises'>;
  medications?: DailyLog['medications'];
  sleep?: DailyLog['sleep'];
  mood?: DailyLog['mood'];
  notes?: DailyLog['notes'];
}

export interface JournalChatContext {
  currentDate: string;
  profile: {
    name: string;
    dateOfBirth?: string;
    ageYears?: number;
    bloodGroup?: string;
    location?: string;
    pregnancyWeek?: number;
    pregnancyDay?: number;
    trimester?: string;
    dueDate?: string;
    lastMenstrualPeriod?: string;
    ultrasoundLastMenstrualPeriod?: string;
    careProvider?: string;
    primaryHospital?: string;
    primaryHospitalLocation?: string;
  };
  medicalReports: JournalChatReportContext[];
  appointments: {
    upcoming: Array<{
      scheduledAt: string;
      doctorName: string;
      specialty?: string;
      hospital?: string;
      reason: string;
      questions?: string[];
    }>;
    past: Array<{
      scheduledAt: string;
      completedAt?: string;
      doctorName: string;
      specialty?: string;
      hospital?: string;
      reason: string;
      observations?: string[];
      diagnoses?: string[];
      recommendations?: string[];
      prescribedMedications?: Array<{
        name: string;
        dose?: string;
        frequency?: string;
        duration?: string;
        instructions?: string;
      }>;
      followUpDate?: string;
    }>;
  };
  healthMeasurements: Array<{
    label: string;
    category?: string;
    value: string;
    unit?: string;
    previousValue?: string;
    normalRange?: string;
    measuredAt: string;
    notes?: string;
    history?: Array<{
      value: string;
      measuredAt: string;
      notes?: string;
    }>;
  }>;
  medications: {
    active: Array<{
      name: string;
      dose?: string;
      frequency?: string;
      duration?: string;
      instructions?: string;
      startedAt?: string;
      continuedAt?: string;
    }>;
    discontinued?: Array<{
      name: string;
      dose?: string;
      frequency?: string;
      discontinuedAt?: string;
    }>;
  };
  activeReminders: Array<{
    title: string;
    description?: string;
    frequency: string;
    times?: string[];
    interval?: number;
    intervalUnit?: 'hours' | 'minutes';
    startTime?: string;
    endTime?: string;
    daysOfWeek?: string[];
    customInterval?: number;
    customIntervalUnit?: string;
    startDate?: string;
    endDate?: string;
  }>;
  recentDailyLogs: JournalChatCompactDailyLog[];
  healthActivityInsight?: {
    date: string;
    headline: string;
    summary: string;
    activityStatus: AIHealthActivityInsight['activityStatus'];
    activityStatusLabel: string;
    activityScore: number;
    overallScore: number;
    recommendedDailySteps: number;
    recommendedActiveMinutes: number;
    weeklyProgressNote?: string;
    highlights?: string[];
    nextActions?: string[];
    precautions?: string[];
  } | null;
  physicalActivityOverview: {
    recommendedDailySteps: number;
    recommendedActiveMinutes: number;
    goalSource: 'ai_personalized' | 'default';
    todayActivity: {
      date: string;
      steps: number;
      activeMinutes: number;
      distanceKm: number;
      activeCaloriesKcal: number;
      stepGoalProgressPercent: number;
      activeMinutesGoalProgressPercent: number;
      exerciseCount: number;
      lastSyncedAt?: string;
    };
    sevenDaySummary: {
      daysWithTrackedActivity: number;
      totalSteps7Days: number;
      averageDailySteps: number;
      totalActiveMinutes7Days: number;
      averageDailyActiveMinutes: number;
      totalDistanceKm7Days: number;
      totalActiveCaloriesKcal7Days: number;
      dailyBreakdown: Array<{
        date: string;
        steps: number;
        activeMinutes: number;
        distanceKm: number;
        activeCaloriesKcal: number;
        exerciseCount: number;
      }>;
    };
  };
  currentMessage: string;
  attachedFiles?: Array<{
    name: string;
    mimeType: string;
    sizeBytes: number;
    source: string;
  }>;
  knownState?: JournalMessageExtraction;
  recentConversation: string;
  instructions: string;
}

export const buildJournalChatContext = ({
  message,
  attachments,
  profile,
  reports,
  appointments,
  measurements,
  medications,
  reminders,
  recentDailyLogs,
  healthActivityInsight,
  history,
  knownState,
}: JournalChatContextInput): JournalChatContext => {
  const hasAttachments = Boolean(attachments && attachments.length > 0);
  const clinicalMode = isClinicalChatQuery(message, hasAttachments);

  const age = getPregnancyAge(
    profile?.lastMenstrualPeriod,
    profile?.ultrasoundLastMenstrualPeriod,
  );
  const currentWeek = age && !age.isFuture ? age.currentWeek : undefined;
  const trimester =
    currentWeek === undefined
      ? undefined
      : currentWeek < 14
        ? 'First trimester'
        : currentWeek < 28
          ? 'Second trimester'
          : 'Third trimester';

  const recentHistory = (history ?? [])
    .filter((entry) => Boolean(entry.content?.trim()))
    .slice(-MAX_CONVERSATION_TURNS)
    .map((entry) => {
      const speaker = entry.role === 'user' ? 'Expectant' : 'Assistant';
      return `${speaker}: ${truncateText(entry.content, MAX_HISTORY_MESSAGE_CHARS)}`;
    })
    .join('\n');

  const fullReportLimit = clinicalMode ? 6 : 2;
  const totalReportLimit = clinicalMode ? 12 : 8;
  const sortedReports: JournalChatReportContext[] = [...(reports ?? [])]
    .sort((a, b) => (b.reportDate || '').localeCompare(a.reportDate || ''))
    .slice(0, totalReportLimit)
    .map((report, index) => {
      if (index < fullReportLimit) {
        const recs = [
          ...(report.recommendations ?? []),
          ...(report.summary?.followUpActions ?? []),
        ];
        return {
          title: report.title,
          reportType: report.reportType,
          reportDate: report.reportDate,
          ...(report.metadata?.pregnancyWeek ? { pregnancyWeek: report.metadata.pregnancyWeek } : {}),
          ...(report.metadata?.doctor ? { doctor: report.metadata.doctor } : {}),
          ...(report.metadata?.hospital ? { hospital: report.metadata.hospital } : {}),
          ...(report.summary?.plainEnglish ? { plainEnglishSummary: report.summary.plainEnglish } : {}),
          ...(report.summary?.importantFindings?.length
            ? { importantFindings: report.summary.importantFindings }
            : {}),
          ...(report.diagnoses?.length ? { diagnoses: report.diagnoses } : {}),
          ...(recs.length ? { recommendations: recs } : {}),
          ...(report.summary?.questionsForDoctor?.length
            ? { questionsForDoctor: report.summary.questionsForDoctor }
            : {}),
          ...(report.measurements?.length
            ? {
                measurements: report.measurements.map((m) => ({
                  label: m.label,
                  value: m.value,
                  ...(m.unit ? { unit: m.unit } : {}),
                  measuredAt: report.reportDate || m.measuredAt,
                })),
              }
            : {}),
          ...(report.medicines?.length
            ? {
                medicines: report.medicines.map((med) => ({
                  name: med.name,
                  ...(med.dose ? { dose: med.dose } : {}),
                  ...(med.frequency ? { frequency: med.frequency } : {}),
                  ...(med.duration ? { duration: med.duration } : {}),
                  ...(med.instructions ? { instructions: med.instructions } : {}),
                })),
              }
            : {}),
          ...(clinicalMode && report.historicalComparison?.length
            ? { historicalComparison: report.historicalComparison }
            : {}),
          ...(report.nextVisit ? { nextVisit: report.nextVisit } : {}),
        };
      }

      // Compact index for older reports to avoid resending verbose historical summaries on every turn
      return {
        title: report.title,
        reportType: report.reportType,
        reportDate: report.reportDate,
        ...(report.metadata?.pregnancyWeek ? { pregnancyWeek: report.metadata.pregnancyWeek } : {}),
        ...(report.diagnoses?.length ? { diagnoses: report.diagnoses } : {}),
        ...(report.nextVisit ? { nextVisit: report.nextVisit } : {}),
      };
    });

  const allAppointments = appointments ?? [];
  const upcomingAppointments = allAppointments
    .filter((a) => a.status === 'scheduled')
    .sort((a, b) => (a.scheduledAt || '').localeCompare(b.scheduledAt || ''))
    .map((a) => ({
      scheduledAt: a.scheduledAt,
      doctorName: a.doctorName,
      ...(a.specialty ? { specialty: a.specialty } : {}),
      ...(a.hospital ? { hospital: a.hospital } : {}),
      reason: a.reason,
      ...(a.questions?.length ? { questions: a.questions } : {}),
    }));

  const pastAppointmentLimit = clinicalMode ? 6 : 3;
  const pastAppointments = allAppointments
    .filter((a) => a.status === 'completed')
    .sort((a, b) =>
      (b.completedAt || b.scheduledAt || '').localeCompare(a.completedAt || a.scheduledAt || ''),
    )
    .slice(0, pastAppointmentLimit)
    .map((a) => ({
      scheduledAt: a.scheduledAt,
      ...(a.completedAt ? { completedAt: a.completedAt } : {}),
      doctorName: a.doctorName,
      ...(a.specialty ? { specialty: a.specialty } : {}),
      ...(a.hospital ? { hospital: a.hospital } : {}),
      reason: a.reason,
      ...(clinicalMode && a.observations?.length ? { observations: a.observations } : {}),
      ...(a.diagnoses?.length ? { diagnoses: a.diagnoses } : {}),
      ...(clinicalMode && a.recommendations?.length ? { recommendations: a.recommendations } : {}),
      ...(clinicalMode && a.prescribedMedications?.length
        ? {
            prescribedMedications: a.prescribedMedications.map((m) => ({
              name: m.name,
              ...(m.dose ? { dose: m.dose } : {}),
              ...(m.frequency ? { frequency: m.frequency } : {}),
              ...(m.duration ? { duration: m.duration } : {}),
              ...(m.instructions ? { instructions: m.instructions } : {}),
            })),
          }
        : {}),
      ...(a.followUpDate ? { followUpDate: a.followUpDate } : {}),
    }));

  const allMedications = medications ?? [];
  const activeMedications = allMedications
    .filter((m) => !m.discontinued)
    .map((m) => ({
      name: m.name,
      ...(m.dose ? { dose: m.dose } : {}),
      ...(m.frequency ? { frequency: m.frequency } : {}),
      ...(m.duration ? { duration: m.duration } : {}),
      ...(m.instructions ? { instructions: m.instructions } : {}),
      ...(m.startedAt ? { startedAt: m.startedAt } : {}),
      ...(m.continuedAt ? { continuedAt: m.continuedAt } : {}),
    }));

  const discontinuedMedications = clinicalMode
    ? allMedications
        .filter((m) => m.discontinued)
        .map((m) => ({
          name: m.name,
          ...(m.dose ? { dose: m.dose } : {}),
          ...(m.frequency ? { frequency: m.frequency } : {}),
          ...(m.discontinuedAt ? { discontinuedAt: m.discontinuedAt } : {}),
        }))
    : [];

  const activeReminders = (reminders ?? [])
    .filter((r) => r.isActive !== false && r.id !== 'daily-moment')
    .map((r) => ({
      title: r.title,
      ...(r.description ? { description: r.description } : {}),
      frequency: r.frequency,
      ...(r.times?.length ? { times: r.times } : {}),
      ...(r.interval ? { interval: r.interval, intervalUnit: r.intervalUnit } : {}),
      ...(r.startTime ? { startTime: r.startTime } : {}),
      ...(r.endTime ? { endTime: r.endTime } : {}),
      ...(r.daysOfWeek?.length ? { daysOfWeek: r.daysOfWeek } : {}),
      ...(r.customInterval
        ? { customInterval: r.customInterval, customIntervalUnit: r.customIntervalUnit }
        : {}),
      ...(r.startDate ? { startDate: r.startDate } : {}),
      ...(r.endDate ? { endDate: r.endDate } : {}),
    }));

  const dedupedSevenDayLogs = [...(recentDailyLogs ?? [])]
    .sort((a, b) => (b.date || '').localeCompare(a.date || ''))
    .slice(0, 7)
    .map((rawLog) => deduplicateDailyLog(rawLog).cleaned);

  // Send detailed daily logs for only the most recent 3 days (days 4-7 are summarized in sevenDaySummary)
  // and omit empty arrays to keep JSON compact.
  const formattedDailyLogs: JournalChatCompactDailyLog[] = dedupedSevenDayLogs
    .slice(0, FULL_DAILY_LOGS_DAYS)
    .map((log) => {
      const compactSummary = log.activitySummary
        ? {
            date: log.activitySummary.date,
            steps: log.activitySummary.steps,
            distanceKm: log.activitySummary.distanceKm,
            activeCaloriesKcal: log.activitySummary.activeCaloriesKcal,
            activeMinutes: log.activitySummary.activeMinutes,
            syncedAt: log.activitySummary.syncedAt,
          }
        : undefined;

      return {
        date: log.date,
        pregnancyWeek: log.pregnancyWeek,
        ...(log.meals?.length ? { meals: log.meals } : {}),
        ...(log.hydration?.length ? { hydration: log.hydration } : {}),
        ...(log.symptoms?.length ? { symptoms: log.symptoms } : {}),
        ...(log.activities?.length ? { activities: log.activities } : {}),
        ...(compactSummary ? { activitySummary: compactSummary } : {}),
        ...(log.medications?.length ? { medications: log.medications } : {}),
        ...(log.sleep ? { sleep: log.sleep } : {}),
        ...(log.mood ? { mood: log.mood } : {}),
        ...(log.notes?.length ? { notes: log.notes } : {}),
      };
    });

  const todayDateStr = new Date().toISOString().slice(0, 10);
  const recommendedDailySteps = healthActivityInsight?.recommendedDailySteps ?? 6500;
  const recommendedActiveMinutes = healthActivityInsight?.recommendedActiveMinutes ?? 30;

  const computeLogActivityTotals = (log?: {
    date: string;
    activities?: DailyLog['activities'];
    activitySummary?: DailyLog['activitySummary'];
  }) => {
    const acts = log?.activities ?? [];
    const summary = log?.activitySummary;
    const manualSteps = acts
      .filter((a) => a.source !== 'google_health')
      .reduce((acc, a) => acc + (a.steps ?? 0), 0);
    const manualMinutes = acts
      .filter((a) => a.source !== 'google_health')
      .reduce((acc, a) => acc + (a.durationMinutes ?? 0), 0);
    const manualCalories = acts
      .filter((a) => a.source !== 'google_health')
      .reduce((acc, a) => acc + (a.caloriesKcal ?? 0), 0);
    const manualDistance = acts
      .filter((a) => a.source !== 'google_health')
      .reduce((acc, a) => acc + (a.distanceKm ?? 0), 0);

    return {
      date: log?.date ?? todayDateStr,
      steps: (summary?.steps ?? 0) + manualSteps,
      activeMinutes: (summary?.activeMinutes ?? 0) + manualMinutes,
      distanceKm: Number(((summary?.distanceKm ?? 0) + manualDistance).toFixed(2)),
      activeCaloriesKcal: (summary?.activeCaloriesKcal ?? 0) + manualCalories,
      lastSyncedAt: summary?.syncedAt,
      exerciseCount: acts.length,
    };
  };

  const todayLogEntry = dedupedSevenDayLogs.find((l) => l.date === todayDateStr);
  const todayTotals = computeLogActivityTotals(todayLogEntry);

  const sevenDayBreakdown = dedupedSevenDayLogs.map((l) => {
    const t = computeLogActivityTotals(l);
    return {
      date: t.date,
      steps: t.steps,
      activeMinutes: t.activeMinutes,
      distanceKm: t.distanceKm,
      activeCaloriesKcal: t.activeCaloriesKcal,
      exerciseCount: t.exerciseCount,
    };
  });

  const totalSteps7Days = sevenDayBreakdown.reduce((acc, d) => acc + d.steps, 0);
  const totalActiveMinutes7Days = sevenDayBreakdown.reduce(
    (acc, d) => acc + d.activeMinutes,
    0,
  );
  const totalDistanceKm7Days = Number(
    sevenDayBreakdown.reduce((acc, d) => acc + d.distanceKm, 0).toFixed(2),
  );
  const totalActiveCaloriesKcal7Days = sevenDayBreakdown.reduce(
    (acc, d) => acc + d.activeCaloriesKcal,
    0,
  );
  const daysWithTrackedActivity = sevenDayBreakdown.filter(
    (d) => d.steps > 0 || d.activeMinutes > 0 || d.exerciseCount > 0,
  ).length;
  const divisor = Math.max(1, sevenDayBreakdown.length || 7);

  const measurementHistoryLimit = clinicalMode ? 6 : 3;
  const formattedMeasurements = (measurements ?? [])
    .filter((m) => String(m.value ?? '').trim() !== '')
    .map((m) => {
      const historySlice = (m.history ?? []).slice(-measurementHistoryLimit).map((h) => ({
        value: h.value,
        measuredAt: h.measuredAt,
        ...(h.notes ? { notes: h.notes } : {}),
      }));
      return {
        label: m.label,
        ...(m.category ? { category: m.category } : {}),
        value: m.value,
        ...(m.unit ? { unit: m.unit } : {}),
        ...(m.previousValue ? { previousValue: m.previousValue } : {}),
        ...(m.normalRange ? { normalRange: m.normalRange } : {}),
        measuredAt: m.measuredAt,
        ...(m.notes ? { notes: m.notes } : {}),
        ...(historySlice.length > 0 ? { history: historySlice } : {}),
      };
    });

  const compactHealthInsight = healthActivityInsight
    ? {
        date: healthActivityInsight.date,
        headline: healthActivityInsight.headline,
        summary: healthActivityInsight.summary,
        activityStatus: healthActivityInsight.activityStatus,
        activityStatusLabel: healthActivityInsight.activityStatusLabel,
        activityScore: healthActivityInsight.activityScore,
        overallScore: healthActivityInsight.overallScore,
        recommendedDailySteps: healthActivityInsight.recommendedDailySteps,
        recommendedActiveMinutes: healthActivityInsight.recommendedActiveMinutes,
        ...(healthActivityInsight.weeklyProgressNote
          ? { weeklyProgressNote: healthActivityInsight.weeklyProgressNote }
          : {}),
        ...(healthActivityInsight.highlights?.length
          ? { highlights: healthActivityInsight.highlights }
          : {}),
        ...(healthActivityInsight.nextActions?.length
          ? { nextActions: healthActivityInsight.nextActions }
          : {}),
        ...(healthActivityInsight.precautions?.length
          ? { precautions: healthActivityInsight.precautions }
          : {}),
      }
    : null;

  const dedupedKnownState = knownState ? deduplicateJournalExtraction(knownState) : undefined;
  const includeKnownState =
    !todayLogEntry && hasJournalExtractionContent(dedupedKnownState);

  return {
    currentDate: todayDateStr,
    profile: {
      name: profile?.fullName ?? 'Expectant parent',
      ...(profile?.dateOfBirth ? { dateOfBirth: profile.dateOfBirth } : {}),
      ...(calculateAgeYears(profile?.dateOfBirth) !== undefined
        ? { ageYears: calculateAgeYears(profile?.dateOfBirth) }
        : {}),
      ...(profile?.bloodGroup ? { bloodGroup: profile.bloodGroup } : {}),
      ...(profile?.location ? { location: profile.location } : {}),
      ...(age && !age.isFuture ? { pregnancyWeek: age.weeks, pregnancyDay: age.days } : {}),
      ...(trimester ? { trimester } : {}),
      ...(profile?.expectedDueDate ? { dueDate: profile.expectedDueDate } : {}),
      ...(profile?.lastMenstrualPeriod ? { lastMenstrualPeriod: profile.lastMenstrualPeriod } : {}),
      ...(profile?.ultrasoundLastMenstrualPeriod
        ? { ultrasoundLastMenstrualPeriod: profile.ultrasoundLastMenstrualPeriod }
        : {}),
      ...(profile?.careProvider ? { careProvider: profile.careProvider } : {}),
      ...(profile?.primaryHospital ? { primaryHospital: profile.primaryHospital } : {}),
      ...(profile?.primaryHospitalLocation
        ? { primaryHospitalLocation: profile.primaryHospitalLocation }
        : {}),
    },
    medicalReports: sortedReports,
    appointments: {
      upcoming: upcomingAppointments,
      past: pastAppointments,
    },
    healthMeasurements: formattedMeasurements,
    medications: {
      active: activeMedications,
      ...(discontinuedMedications.length > 0 ? { discontinued: discontinuedMedications } : {}),
    },
    activeReminders,
    recentDailyLogs: formattedDailyLogs,
    healthActivityInsight: compactHealthInsight,
    physicalActivityOverview: {
      recommendedDailySteps,
      recommendedActiveMinutes,
      goalSource: healthActivityInsight ? 'ai_personalized' : 'default',
      todayActivity: {
        date: todayTotals.date,
        steps: todayTotals.steps,
        activeMinutes: todayTotals.activeMinutes,
        distanceKm: todayTotals.distanceKm,
        activeCaloriesKcal: todayTotals.activeCaloriesKcal,
        stepGoalProgressPercent: Math.min(
          100,
          Math.round((todayTotals.steps / Math.max(1, recommendedDailySteps)) * 100),
        ),
        activeMinutesGoalProgressPercent: Math.min(
          100,
          Math.round((todayTotals.activeMinutes / Math.max(1, recommendedActiveMinutes)) * 100),
        ),
        exerciseCount: todayTotals.exerciseCount,
        ...(todayTotals.lastSyncedAt ? { lastSyncedAt: todayTotals.lastSyncedAt } : {}),
      },
      sevenDaySummary: {
        daysWithTrackedActivity,
        totalSteps7Days,
        averageDailySteps: Math.round(totalSteps7Days / divisor),
        totalActiveMinutes7Days,
        averageDailyActiveMinutes: Math.round(totalActiveMinutes7Days / divisor),
        totalDistanceKm7Days,
        totalActiveCaloriesKcal7Days,
        dailyBreakdown: sevenDayBreakdown,
      },
    },
    currentMessage:
      message.trim() ||
      (hasAttachments
        ? 'The expectant shared the attached file(s). Please inspect them carefully, explain or summarize the key details in warm plain English, and extract any relevant daily journal logs, vitals, reminders, or appointment suggestions.'
        : ''),
    ...(hasAttachments
      ? {
          attachedFiles: (attachments ?? []).map((att) => ({
            name: att.name,
            mimeType: att.mimeType,
            sizeBytes: att.size,
            source: att.source,
          })),
        }
      : {}),
    ...(includeKnownState && dedupedKnownState ? { knownState: dedupedKnownState } : {}),
    recentConversation: recentHistory,
    instructions:
      'Use the expectant profile, medical reports, appointments, health measurements, medications, reminders, AI health & activity insight card, physical activity overview (Google Health + manual logs), recent daily logs, and any attached images/documents faithfully to answer questions with warmth, clarity, and personalization. Never diagnose conditions or prescribe/change treatments.',
  };
};
