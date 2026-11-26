import {
  doc,
  setDoc,
  getDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { sanitizeFirestoreData } from './sanitize';
import { PersonalizedWorkoutPlan } from '../types/workoutPlan';

const LOCAL_STORAGE_KEY_PREFIX = 'winter_arc_active_workout_plan_';

export async function saveUserWorkoutPlan(
  userId: string,
  plan: PersonalizedWorkoutPlan
): Promise<void> {
  const path = `users/${userId}/workoutPlans/active`;
  const sanitized = sanitizeFirestoreData({
    ...plan,
    id: 'active',
    userId,
    updatedAt: new Date().toISOString(),
  });

  // Always cache locally for instant zero-latency loading
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + userId, JSON.stringify(sanitized));
  } catch (e) {
    console.warn('Failed to cache workout plan to localStorage', e);
  }

  try {
    const docRef = doc(db, 'users', userId, 'workoutPlans', 'active');
    await setDoc(docRef, sanitized);
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function getUserWorkoutPlan(
  userId: string
): Promise<PersonalizedWorkoutPlan | null> {
  const path = `users/${userId}/workoutPlans/active`;

  // Try local storage first for instant response
  try {
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + userId);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.userId === userId) {
        return parsed as PersonalizedWorkoutPlan;
      }
    }
  } catch (e) {
    // continue to firestore
  }

  try {
    const docRef = doc(db, 'users', userId, 'workoutPlans', 'active');
    const snap = await getDoc(docRef);
    if (snap.exists()) {
      const data = snap.data() as PersonalizedWorkoutPlan;
      try {
        localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + userId, JSON.stringify(data));
      } catch {}
      return data;
    }
    return null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function deleteUserWorkoutPlan(userId: string): Promise<void> {
  const path = `users/${userId}/workoutPlans/active`;
  try {
    localStorage.removeItem(LOCAL_STORAGE_KEY_PREFIX + userId);
  } catch {}

  try {
    const docRef = doc(db, 'users', userId, 'workoutPlans', 'active');
    await deleteDoc(docRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export function subscribeUserWorkoutPlan(
  userId: string,
  onData: (plan: PersonalizedWorkoutPlan | null) => void,
  onError?: (err: Error) => void
): () => void {
  const path = `users/${userId}/workoutPlans/active`;
  const docRef = doc(db, 'users', userId, 'workoutPlans', 'active');

  // Immediately notify with local cache if available
  try {
    const cached = localStorage.getItem(LOCAL_STORAGE_KEY_PREFIX + userId);
    if (cached) {
      const parsed = JSON.parse(cached);
      if (parsed && parsed.userId === userId) {
        onData(parsed as PersonalizedWorkoutPlan);
      }
    }
  } catch {}

  return onSnapshot(
    docRef,
    (snap) => {
      if (snap.exists()) {
        const data = snap.data() as PersonalizedWorkoutPlan;
        try {
          localStorage.setItem(LOCAL_STORAGE_KEY_PREFIX + userId, JSON.stringify(data));
        } catch {}
        onData(data);
      } else {
        onData(null);
      }
    },
    (error) => {
      if (onError) onError(error);
      handleFirestoreError(error, OperationType.GET, path);
    }
  );
}
