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
import { CodingProblem, CodingDifficulty, CodingPlatform } from '../types/step4';

export async function createCodingProblem(
  userId: string,
  data: {
    name: string;
    platform: CodingPlatform;
    difficulty: CodingDifficulty;
    topic: string;
    url?: string;
    dateSolved: string;
    notes?: string;
    timeTaken?: number;
    goalId?: string;
  }
): Promise<CodingProblem> {
  const problemId = 'cp_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/codingProblems/${problemId}`;
  const now = new Date().toISOString();

  const newProblemPayload: Record<string, unknown> = {
    id: problemId,
    userId,
    name: data.name.trim(),
    platform: data.platform,
    difficulty: data.difficulty,
    topic: data.topic.trim(),
    url: data.url?.trim() || '',
    dateSolved: data.dateSolved,
    notes: data.notes?.trim() || '',
    goalId: data.goalId || '',
    createdAt: now,
  };

  if (data.timeTaken !== undefined && data.timeTaken !== null && !isNaN(Number(data.timeTaken))) {
    newProblemPayload.timeTaken = Number(data.timeTaken);
  }

  const cleanData = sanitizeFirestoreData(newProblemPayload);

  try {
    const docRef = doc(db, 'users', userId, 'codingProblems', problemId);
    await setDoc(docRef, cleanData);
    return cleanData as unknown as CodingProblem;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeCodingProblems(
  userId: string,
  onData: (problems: CodingProblem[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/codingProblems`;
  try {
    const colRef = collection(db, 'users', userId, 'codingProblems');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const problems: CodingProblem[] = [];
        snapshot.forEach((docSnap) => {
          problems.push(docSnap.data() as CodingProblem);
        });
        // Sort by dateSolved descending, then createdAt descending
        problems.sort((a, b) => {
          if (a.dateSolved !== b.dateSolved) return b.dateSolved.localeCompare(a.dateSolved);
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        });
        onData(problems);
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

export async function updateCodingProblem(
  userId: string,
  problemId: string,
  updates: Partial<Omit<CodingProblem, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `users/${userId}/codingProblems/${problemId}`;
  try {
    const docRef = doc(db, 'users', userId, 'codingProblems', problemId);
    await updateDoc(docRef, sanitizeFirestoreData({ ...updates }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteCodingProblem(userId: string, problemId: string): Promise<void> {
  const path = `users/${userId}/codingProblems/${problemId}`;
  try {
    const docRef = doc(db, 'users', userId, 'codingProblems', problemId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
