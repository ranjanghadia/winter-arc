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
import { Workout, WorkoutType } from '../types/step4';

export async function createWorkout(
  userId: string,
  data: {
    type: WorkoutType;
    duration: number; // in minutes
    exercises?: string;
    notes?: string;
    date: string;
  }
): Promise<Workout> {
  const workoutId = 'wo_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/workouts/${workoutId}`;
  const now = new Date().toISOString();

  const newWorkout: Workout = {
    id: workoutId,
    userId,
    type: data.type,
    duration: Math.max(1, Math.round(data.duration)),
    exercises: data.exercises?.trim() || '',
    notes: data.notes?.trim() || '',
    date: data.date,
    createdAt: now,
  };

  try {
    const docRef = doc(db, 'users', userId, 'workouts', workoutId);
    await setDoc(docRef, sanitizeFirestoreData(newWorkout));
    return newWorkout;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeWorkouts(
  userId: string,
  onData: (workouts: Workout[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/workouts`;
  try {
    const colRef = collection(db, 'users', userId, 'workouts');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const workouts: Workout[] = [];
        snapshot.forEach((docSnap) => {
          workouts.push(docSnap.data() as Workout);
        });
        // Sort by date descending, then createdAt descending
        workouts.sort((a, b) => {
          if (a.date !== b.date) return b.date.localeCompare(a.date);
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        });
        onData(workouts);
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

export async function updateWorkout(
  userId: string,
  workoutId: string,
  updates: Partial<Omit<Workout, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `users/${userId}/workouts/${workoutId}`;
  try {
    const docRef = doc(db, 'users', userId, 'workouts', workoutId);
    await updateDoc(docRef, sanitizeFirestoreData({ ...updates }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteWorkout(userId: string, workoutId: string): Promise<void> {
  const path = `users/${userId}/workouts/${workoutId}`;
  try {
    const docRef = doc(db, 'users', userId, 'workouts', workoutId);
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
