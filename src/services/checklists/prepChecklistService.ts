import { doc, onSnapshot, setDoc, type Unsubscribe } from 'firebase/firestore';
import { getChecklistsCollection } from '../../lib/collections';
import { BUILTIN_ITEM_ID_SET, CHECKLIST_CATEGORY_ID_SET } from '../../data/prepChecklistItems';
import {
  createEmptyChecklistDoc,
  isSafeFirestoreId,
  sanitizeChecklistDoc,
  type PrepChecklistDoc,
} from '../../models/prepChecklist';

const PREP_CHECKLIST_DOC_ID = 'prep_v1';

/**
 * Subscribes in real time to the profile's Hospital Bag & Newborn Prep checklist
 * document in Firestore (`users/{userId}/profiles/{profileId}/checklists/prep_v1`).
 * Fails closed if either identifier fails strict validation.
 */
export const subscribeToPrepChecklist = (
  userId: string,
  profileId: string,
  onUpdate: (data: PrepChecklistDoc) => void,
  onError?: (error: Error) => void,
): Unsubscribe => {
  if (!isSafeFirestoreId(userId) || !isSafeFirestoreId(profileId)) {
    onError?.(new Error('Invalid profile reference.'));
    return () => {};
  }

  let docRef;
  try {
    const colRef = getChecklistsCollection(userId.trim(), profileId.trim());
    docRef = doc(colRef, PREP_CHECKLIST_DOC_ID);
  } catch (err) {
    onError?.(err instanceof Error ? err : new Error('Checklist storage is unavailable.'));
    return () => {};
  }

  return onSnapshot(
    docRef,
    (snapshot) => {
      if (!snapshot.exists()) {
        onUpdate(createEmptyChecklistDoc());
        return;
      }
      const clean = sanitizeChecklistDoc(
        snapshot.data(),
        BUILTIN_ITEM_ID_SET,
        CHECKLIST_CATEGORY_ID_SET,
      );
      onUpdate(clean);
    },
    (error) => {
      onError?.(error);
    },
  );
};

/**
 * Validates and persists the profile's checklist document to Firestore.
 * Uses strict allow-list sanitization before every write so malformed fields or
 * explicit undefined values are never sent to Firestore.
 */
export const savePrepChecklist = async (
  userId: string,
  profileId: string,
  nextDoc: PrepChecklistDoc,
): Promise<void> => {
  if (!isSafeFirestoreId(userId) || !isSafeFirestoreId(profileId)) {
    throw new Error('Invalid profile reference.');
  }

  const sanitized = sanitizeChecklistDoc(
    { ...nextDoc, updatedAt: Date.now() },
    BUILTIN_ITEM_ID_SET,
    CHECKLIST_CATEGORY_ID_SET,
  );

  const colRef = getChecklistsCollection(userId.trim(), profileId.trim());
  const docRef = doc(colRef, PREP_CHECKLIST_DOC_ID);

  await setDoc(docRef, sanitized, { merge: true });
};
