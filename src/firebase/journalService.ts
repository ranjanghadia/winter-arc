import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { sanitizeFirestoreData } from './sanitize';
import { JournalEntry, JournalMood } from '../types/step4';

export async function createOrUpdateJournalEntry(
  userId: string,
  data: {
    date: string;
    mood: JournalMood;
    today?: string;
    accomplishments?: string;
    problems?: string;
    tomorrow?: string;
    existingId?: string;
  }
): Promise<JournalEntry> {
  const entryId = data.existingId || 'je_' + data.date.replace(/-/g, '_') + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/journalEntries/${entryId}`;
  const now = new Date().toISOString();

  const entry: JournalEntry = {
    id: entryId,
    userId,
    date: data.date,
    mood: data.mood,
    today: data.today?.trim() || '',
    accomplishments: data.accomplishments?.trim() || '',
    problems: data.problems?.trim() || '',
    tomorrow: data.tomorrow?.trim() || '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    const docRef = doc(db, 'users', userId, 'journalEntries', entryId);
    await setDoc(docRef, sanitizeFirestoreData(entry));
    return entry;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeJournalEntries(
  userId: string,
  onData: (entries: JournalEntry[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/journalEntries`;
  try {
    const colRef = collection(db, 'users', userId, 'journalEntries');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const entries: JournalEntry[] = [];
        snapshot.forEach((docSnap) => {
          entries.push(docSnap.data() as JournalEntry);
        });
        // Sort descending by date
        entries.sort((a, b) => b.date.localeCompare(a.date));
        onData(entries);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.GET, path);
      }
    );
    return unsubscribe;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function updateJournalEntry(
  userId: string,
  entryId: string,
  updates: Partial<Omit<JournalEntry, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `users/${userId}/journalEntries/${entryId}`;
  try {
    const docRef = doc(db, 'users', userId, 'journalEntries', entryId);
    await updateDoc(docRef, sanitizeFirestoreData({
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteJournalEntry(userId: string, entryId: string): Promise<void> {
  const path = `users/${userId}/journalEntries/${entryId}`;
  try {
    const docRef = doc(db, 'users', userId, 'journalEntries', entryId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
