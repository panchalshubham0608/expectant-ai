/**
 * Deduplicates bloated `dailyLogs` (and `journalChats.*.extracted`) documents in Firestore
 * created by the previous journal-chat array duplication bug.
 *
 * Usage:
 *   # Preview changes without writing:
 *   FIREBASE_PROJECT_ID=... FIREBASE_CLIENT_EMAIL=... FIREBASE_PRIVATE_KEY=... \
 *     npx tsx scripts/cleanup-duplicate-daily-logs.ts --dry-run
 *
 *   # Apply cleanup:
 *   FIREBASE_PROJECT_ID=... FIREBASE_CLIENT_EMAIL=... FIREBASE_PRIVATE_KEY=... \
 *     npx tsx scripts/cleanup-duplicate-daily-logs.ts
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { cert, getApp, getApps, initializeApp } from 'firebase-admin/app';
import {
  getFirestore,
  type DocumentData,
  type DocumentReference,
  type Firestore,
} from 'firebase-admin/firestore';
import type { DailyLog } from '../src/models/dailylLog';
import {
  deduplicateDailyLog,
  deduplicateJournalExtraction,
  type JournalExtractionLike,
} from '../src/utils/dailyLogDeduplication';

const MAX_BATCH_OPS = 450;
const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]{1,128}$/;

interface CleanupOptions {
  dryRun: boolean;
  userId?: string;
  profileId?: string;
}

interface BatchUpdateOp {
  ref: DocumentReference;
  payload: DocumentData;
}

const readFlagValue = (argv: readonly string[], flag: string): string | undefined => {
  const prefix = `--${flag}=`;
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith(prefix)) {
      return arg.slice(prefix.length).trim();
    }
    if (arg === `--${flag}` && i + 1 < argv.length) {
      return argv[i + 1].trim();
    }
  }
  return undefined;
};

const parseOptions = (argv: readonly string[] = process.argv.slice(2)): CleanupOptions => {
  const dryRun = argv.includes('--dry-run');
  const userId = readFlagValue(argv, 'user');
  const profileId = readFlagValue(argv, 'profile');

  if (userId && !SAFE_ID_REGEX.test(userId)) {
    throw new Error('Invalid --user identifier format.');
  }
  if (profileId && !SAFE_ID_REGEX.test(profileId)) {
    throw new Error('Invalid --profile identifier format.');
  }

  return { dryRun, userId, profileId };
};

const initializeFirebaseAdmin = (): Firestore => {
  const projectId = process.env.FIREBASE_PROJECT_ID;
  const clientEmail = process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey = process.env.FIREBASE_PRIVATE_KEY;

  if (!projectId || !clientEmail || !privateKey) {
    throw new Error(
      'Missing required Firebase credentials. Set FIREBASE_PROJECT_ID, FIREBASE_CLIENT_EMAIL and FIREBASE_PRIVATE_KEY.',
    );
  }

  const isFirstInit = getApps().length === 0;
  if (isFirstInit) {
    initializeApp({
      credential: cert({
        projectId,
        clientEmail,
        privateKey: privateKey.includes('\\n') ? privateKey.replace(/\\n/g, '\n') : privateKey,
      }),
      projectId,
    });
  }

  const db = getFirestore(getApp());
  if (isFirstInit) {
    db.settings({ ignoreUndefinedProperties: true });
  }
  return db;
};

const countExtractionItems = (ext?: JournalExtractionLike | null): number => {
  if (!ext || typeof ext !== 'object') return 0;
  return (
    (Array.isArray(ext.meals) ? ext.meals.length : 0) +
    (Array.isArray(ext.hydration) ? ext.hydration.length : 0) +
    (Array.isArray(ext.symptoms) ? ext.symptoms.length : 0) +
    (Array.isArray(ext.activities) ? ext.activities.length : 0) +
    (Array.isArray(ext.medications) ? ext.medications.length : 0) +
    (Array.isArray(ext.notes) ? ext.notes.length : 0) +
    (Array.isArray(ext.other) ? ext.other.length : 0)
  );
};

const commitBatchUpdates = async (db: Firestore, ops: readonly BatchUpdateOp[]): Promise<void> => {
  for (let i = 0; i < ops.length; i += MAX_BATCH_OPS) {
    const chunk = ops.slice(i, i + MAX_BATCH_OPS);
    const batch = db.batch();
    for (const op of chunk) {
      batch.set(op.ref, op.payload, { merge: true });
    }
    await batch.commit();
  }
};

export async function cleanupDuplicateDailyLogs(
  options: CleanupOptions = parseOptions(),
): Promise<void> {
  console.log('Starting duplicate dailyLogs & journalChats cleanup...');
  if (options.dryRun) {
    console.log('⚠️ DRY RUN MODE ENABLED. No documents will be modified.');
  }

  const db = initializeFirebaseAdmin();
  const userRefs = options.userId
    ? [db.collection('users').doc(options.userId)]
    : await db.collection('users').listDocuments();

  let dailyLogsScanned = 0;
  let dailyLogsUpdated = 0;
  let dailyLogDuplicatesRemoved = 0;
  let chatDocsScanned = 0;
  let chatDocsUpdated = 0;
  let chatDuplicatesRemoved = 0;

  for (const userRef of userRefs) {
    const profileRefs = options.profileId
      ? [userRef.collection('profiles').doc(options.profileId)]
      : await userRef.collection('profiles').listDocuments();

    for (const profileRef of profileRefs) {
      const ops: BatchUpdateOp[] = [];

      // 1. Deduplicate dailyLogs documents
      const dailyLogsSnap = await profileRef.collection('dailyLogs').get();
      for (const logDoc of dailyLogsSnap.docs) {
        dailyLogsScanned += 1;
        const data = logDoc.data() as Partial<DailyLog>;
        const { cleaned, removedCount } = deduplicateDailyLog(data);

        if (removedCount > 0) {
          dailyLogsUpdated += 1;
          dailyLogDuplicatesRemoved += removedCount;
          ops.push({
            ref: logDoc.ref,
            payload: {
              meals: cleaned.meals ?? [],
              hydration: cleaned.hydration ?? [],
              activities: cleaned.activities ?? [],
              symptoms: cleaned.symptoms ?? [],
              medications: cleaned.medications ?? [],
              notes: cleaned.notes ?? [],
              updatedAt: new Date().toISOString(),
            },
          });
          console.log(
            `${options.dryRun ? '[DRY RUN] ' : ''}dailyLogs/${logDoc.id} (user=${userRef.id}, profile=${profileRef.id}): removing ${removedCount} duplicate entries.`,
          );
        }
      }

      // 2. Deduplicate journalChats.*.extracted payloads
      const chatsSnap = await profileRef.collection('journalChats').get();
      for (const chatDoc of chatsSnap.docs) {
        chatDocsScanned += 1;
        const data = chatDoc.data();
        if (!data.extracted || typeof data.extracted !== 'object') {
          continue;
        }
        const rawExtracted = data.extracted as JournalExtractionLike;
        const beforeCount = countExtractionItems(rawExtracted);
        const dedupedExtracted = deduplicateJournalExtraction(rawExtracted);
        const afterCount = countExtractionItems(dedupedExtracted);
        const removedCount = Math.max(0, beforeCount - afterCount);

        if (removedCount > 0) {
          chatDocsUpdated += 1;
          chatDuplicatesRemoved += removedCount;
          ops.push({
            ref: chatDoc.ref,
            payload: {
              extracted: dedupedExtracted,
            },
          });
        }
      }

      if (ops.length > 0 && !options.dryRun) {
        await commitBatchUpdates(db, ops);
      }
    }
  }

  const verb = options.dryRun ? 'would be cleaned' : 'cleaned';
  console.log(
    `Cleanup finished. ` +
      `dailyLogs scanned: ${dailyLogsScanned}, ${verb}: ${dailyLogsUpdated} (${dailyLogDuplicatesRemoved} duplicate entries removed). ` +
      `journalChats scanned: ${chatDocsScanned}, ${verb}: ${chatDocsUpdated} (${chatDuplicatesRemoved} duplicate entries removed).`,
  );
}

const isEntryPoint = (): boolean => {
  const entry = process.argv[1];
  if (!entry) return false;
  return path.resolve(entry) === path.resolve(fileURLToPath(import.meta.url));
};

if (isEntryPoint()) {
  cleanupDuplicateDailyLogs().catch((error: unknown) => {
    const message = error instanceof Error ? error.message : 'Unknown error';
    console.error('Cleanup failed:', message);
    process.exit(1);
  });
}
