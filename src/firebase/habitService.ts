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
import { Habit, HabitCategory } from '../types/arc';
import { calculateStreak, getTodayDateString } from '../utils/dateUtils';
import { updateUserProfile } from './userService';

export async function createHabit(
  userId: string,
  data: {
    name: string;
    category: HabitCategory;
    icon?: string;
    frequency?: 'Every day';
    reminderTime?: string;
  }
): Promise<Habit> {
  const habitId = 'h_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/habits/${habitId}`;
  const now = new Date().toISOString();

  const newHabit: Habit = {
    id: habitId,
    userId,
    name: data.name.trim(),
    category: data.category,
    icon: data.icon || 'Flame',
    frequency: data.frequency || 'Every day',
    reminderTime: data.reminderTime || '',
    completionDates: [],
    currentStreak: 0,
    bestStreak: 0,
    isPaused: false,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const habitDocRef = doc(db, 'users', userId, 'habits', habitId);
    await setDoc(habitDocRef, sanitizeFirestoreData(newHabit));
    return newHabit;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeHabits(
  userId: string,
  onData: (habits: Habit[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/habits`;
  try {
    const habitsColRef = collection(db, 'users', userId, 'habits');
    const unsubscribe = onSnapshot(
      habitsColRef,
      (snapshot) => {
        const habits: Habit[] = [];
        snapshot.forEach((docSnap) => {
          habits.push(docSnap.data() as Habit);
        });
        // Sort by createdAt descending
        habits.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
        onData(habits);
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

export async function toggleHabitCompletion(
  userId: string,
  habit: Habit,
  targetDate?: string
): Promise<{ completed: boolean; newStreak: number }> {
  const dateStr = targetDate || getTodayDateString();
  const path = `users/${userId}/habits/${habit.id}`;

  const currentDates = habit.completionDates || [];
  const isAlreadyCompleted = currentDates.includes(dateStr);

  let newDates: string[];
  if (isAlreadyCompleted) {
    newDates = currentDates.filter((d) => d !== dateStr);
  } else {
    newDates = [...currentDates, dateStr];
  }

  const { currentStreak, bestStreak } = calculateStreak(newDates);
  const now = new Date().toISOString();

  try {
    const habitDocRef = doc(db, 'users', userId, 'habits', habit.id);
    await updateDoc(habitDocRef, {
      completionDates: newDates,
      currentStreak,
      bestStreak,
      updatedAt: now,
    });

    // Update user profile streak and completed habits count
    await updateUserProfile(userId, {
      streak: currentStreak,
    }).catch(() => {
      // non-critical profile sync error
    });

    return { completed: !isAlreadyCompleted, newStreak: currentStreak };
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateHabit(
  userId: string,
  habitId: string,
  updates: Partial<Omit<Habit, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `users/${userId}/habits/${habitId}`;
  try {
    const habitDocRef = doc(db, 'users', userId, 'habits', habitId);
    await updateDoc(habitDocRef, sanitizeFirestoreData({
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteHabit(userId: string, habitId: string): Promise<void> {
  const path = `users/${userId}/habits/${habitId}`;
  try {
    const habitDocRef = doc(db, 'users', userId, 'habits', habitId);
    await deleteDoc(habitDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
