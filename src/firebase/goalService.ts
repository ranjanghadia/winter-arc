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
import { Goal, GoalCategory, GoalPriority, GoalStatus } from '../types/arc';

export async function createGoal(
  userId: string,
  data: {
    title: string;
    description?: string;
    category: GoalCategory;
    target?: string;
    targetNumber?: number;
    targetUnit?: string;
    currentProgress?: number;
    deadline: string;
    priority: GoalPriority;
    status?: GoalStatus;
  }
): Promise<Goal> {
  const goalId = 'g_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/goals/${goalId}`;
  const now = new Date().toISOString();

  const currentProgress = data.currentProgress || 0;
  let status: GoalStatus = data.status || 'In Progress';
  if (data.targetNumber && currentProgress >= data.targetNumber) {
    status = 'Completed';
  } else if (currentProgress === 0 && !data.status) {
    status = 'In Progress';
  }

  const newGoalPayload: Record<string, unknown> = {
    id: goalId,
    userId,
    title: data.title.trim(),
    description: data.description?.trim() || '',
    category: data.category,
    target: data.target?.trim() || '',
    targetUnit: data.targetUnit?.trim() || '',
    currentProgress,
    deadline: data.deadline,
    priority: data.priority,
    status,
    createdAt: now,
    updatedAt: now,
  };

  if (data.targetNumber !== undefined && data.targetNumber !== null && !isNaN(Number(data.targetNumber))) {
    newGoalPayload.targetNumber = Number(data.targetNumber);
  }

  const cleanData = sanitizeFirestoreData(newGoalPayload);

  try {
    const goalDocRef = doc(db, 'users', userId, 'goals', goalId);
    await setDoc(goalDocRef, cleanData);
    return cleanData as unknown as Goal;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeGoals(
  userId: string,
  onData: (goals: Goal[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/goals`;
  try {
    const goalsColRef = collection(db, 'users', userId, 'goals');
    const unsubscribe = onSnapshot(
      goalsColRef,
      (snapshot) => {
        const goals: Goal[] = [];
        snapshot.forEach((docSnap) => {
          goals.push(docSnap.data() as Goal);
        });
        // Sort by deadline ascending, then createdAt descending
        goals.sort((a, b) => (a.deadline || '').localeCompare(b.deadline || ''));
        onData(goals);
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

export async function updateGoalProgress(
  userId: string,
  goal: Goal,
  newProgress: number
): Promise<void> {
  const path = `users/${userId}/goals/${goal.id}`;
  let newStatus = goal.status;
  if (goal.targetNumber && newProgress >= goal.targetNumber) {
    newStatus = 'Completed';
  } else if (newStatus === 'Completed' && goal.targetNumber && newProgress < goal.targetNumber) {
    newStatus = 'In Progress';
  }

  try {
    const goalDocRef = doc(db, 'users', userId, 'goals', goal.id);
    await updateDoc(goalDocRef, sanitizeFirestoreData({
      currentProgress: newProgress,
      status: newStatus,
      updatedAt: new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateGoal(
  userId: string,
  goalId: string,
  updates: Partial<Omit<Goal, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `users/${userId}/goals/${goalId}`;
  try {
    const goalDocRef = doc(db, 'users', userId, 'goals', goalId);
    await updateDoc(goalDocRef, sanitizeFirestoreData({
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteGoal(userId: string, goalId: string): Promise<void> {
  const path = `users/${userId}/goals/${goalId}`;
  try {
    const goalDocRef = doc(db, 'users', userId, 'goals', goalId);
    await deleteDoc(goalDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
