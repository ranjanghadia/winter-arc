import {
  collection,
  doc,
  setDoc,
  deleteDoc,
  updateDoc,
  onSnapshot,
  getDoc,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { sanitizeFirestoreData } from './sanitize';
import { StudySession, Subject } from '../types/step4';

export async function createStudySession(
  userId: string,
  data: {
    subjectId?: string;
    subjectName: string;
    topic?: string;
    duration: number; // in minutes
    date: string;
    notes?: string;
    goalId?: string;
  }
): Promise<StudySession> {
  const sessionId = 'ss_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/studySessions/${sessionId}`;
  const now = new Date().toISOString();

  const newSession: StudySession = {
    id: sessionId,
    userId,
    subjectId: data.subjectId || '',
    subjectName: data.subjectName.trim(),
    topic: data.topic?.trim() || '',
    duration: Math.max(1, Math.round(data.duration)),
    date: data.date,
    notes: data.notes?.trim() || '',
    goalId: data.goalId || '',
    createdAt: now,
  };

  try {
    const sessionDocRef = doc(db, 'users', userId, 'studySessions', sessionId);
    await setDoc(sessionDocRef, sanitizeFirestoreData(newSession));

    // If subjectId is provided, increment subject totalMinutes
    if (data.subjectId) {
      try {
        const subjectDocRef = doc(db, 'users', userId, 'subjects', data.subjectId);
        const subjSnap = await getDoc(subjectDocRef);
        if (subjSnap.exists()) {
          const s = subjSnap.data() as Subject;
          await updateDoc(subjectDocRef, {
            totalMinutes: (s.totalMinutes || 0) + newSession.duration,
            sessionCount: (s.sessionCount || 0) + 1,
            lastStudied: data.date,
          });
        }
      } catch {
        // Non-critical subject sync error
      }
    }

    return newSession;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeStudySessions(
  userId: string,
  onData: (sessions: StudySession[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/studySessions`;
  try {
    const colRef = collection(db, 'users', userId, 'studySessions');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const sessions: StudySession[] = [];
        snapshot.forEach((docSnap) => {
          sessions.push(docSnap.data() as StudySession);
        });
        // Sort descending by date, then createdAt
        sessions.sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        });
        onData(sessions);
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

export async function deleteStudySession(userId: string, sessionId: string): Promise<void> {
  const path = `users/${userId}/studySessions/${sessionId}`;
  try {
    const sessionDocRef = doc(db, 'users', userId, 'studySessions', sessionId);
    await deleteDoc(sessionDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function updateStudySession(
  userId: string,
  sessionId: string,
  updates: Partial<Omit<StudySession, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `users/${userId}/studySessions/${sessionId}`;
  try {
    const sessionDocRef = doc(db, 'users', userId, 'studySessions', sessionId);
    await updateDoc(sessionDocRef, sanitizeFirestoreData({ ...updates }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

// Subject services
export async function createSubject(
  userId: string,
  name: string,
  category = 'Computer Science'
): Promise<Subject> {
  const subjectId = 'sb_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/subjects/${subjectId}`;
  const now = new Date().toISOString();

  const newSubject: Subject = {
    id: subjectId,
    userId,
    name: name.trim(),
    category: category.trim(),
    totalMinutes: 0,
    sessionCount: 0,
    createdAt: now,
  };

  try {
    const subjectDocRef = doc(db, 'users', userId, 'subjects', subjectId);
    await setDoc(subjectDocRef, sanitizeFirestoreData(newSubject));
    return newSubject;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeSubjects(
  userId: string,
  onData: (subjects: Subject[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/subjects`;
  try {
    const colRef = collection(db, 'users', userId, 'subjects');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const subjects: Subject[] = [];
        snapshot.forEach((docSnap) => {
          subjects.push(docSnap.data() as Subject);
        });
        subjects.sort((a, b) => (b.totalMinutes || 0) - (a.totalMinutes || 0));
        onData(subjects);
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

export async function deleteSubject(userId: string, subjectId: string): Promise<void> {
  const path = `users/${userId}/subjects/${subjectId}`;
  try {
    const subjectDocRef = doc(db, 'users', userId, 'subjects', subjectId);
    await deleteDoc(subjectDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
