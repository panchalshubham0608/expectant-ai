import { collection, doc } from 'firebase/firestore';
import { db } from './firebase';

export const requireDb = () => {
  if (!db) {
    throw new Error(
      'Firebase is not configured. Add the VITE_FIREBASE_* values to your .env file.',
    );
  }
  return db;
};

export const getUsersCollection = () => collection(requireDb(), 'users');
export const getProfilesCollection = (userId: string) => collection(requireDb(), 'users', userId, 'profiles');

const getProfileSubcollection = (userId: string, profileId: string, subcollection: string) =>
  collection(doc(getProfilesCollection(userId), profileId), subcollection);

export const getPushSubscriptionsCollection = (userId: string) => collection(requireDb(), 'users', userId, 'pushSubscriptions');
export const getKeysCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'keys');
export const getMedicationsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'medications');
export const getMeasurementsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'measurements');
export const getAppointmentsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'appointments');
export const getReportsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'reports');
export const getUploadedFilesCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'uploaded_files');
export const getRemindersCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'reminders');
export const getDailyDigestsCollectionRef = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'dailyDigests');
export const getFavoriteBabyNamesCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'favoriteBabyNames');
export const getGeneratedBabyNamesCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'generatedBabyNames');
export const getWeeklyUpdatesCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'weeklyUpdates');
export const getNotificationsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'notifications');
export const getDailyLogsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'dailyLogs');
export const getJournalChatsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'journalChats');
export const getHealthSnapshotsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'healthSnapshots');
export const getChecklistsCollection = (userId: string, profileId: string) => getProfileSubcollection(userId, profileId, 'checklists');
