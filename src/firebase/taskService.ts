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
import { Task, TaskCategory, TaskPriority } from '../types/arc';

export async function createTask(
  userId: string,
  data: {
    title: string;
    description?: string;
    dueDate?: string;
    priority: TaskPriority;
    category: TaskCategory;
    goalId?: string;
  }
): Promise<Task> {
  const taskId = 't_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const path = `users/${userId}/tasks/${taskId}`;
  const now = new Date().toISOString();

  const newTask: Task = {
    id: taskId,
    userId,
    title: data.title.trim(),
    description: data.description?.trim() || '',
    dueDate: data.dueDate || '',
    priority: data.priority,
    category: data.category,
    goalId: data.goalId || '',
    completed: false,
    completedAt: '',
    createdAt: now,
    updatedAt: now,
  };

  try {
    const taskDocRef = doc(db, 'users', userId, 'tasks', taskId);
    await setDoc(taskDocRef, sanitizeFirestoreData(newTask));
    return newTask;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeTasks(
  userId: string,
  onData: (tasks: Task[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/tasks`;
  try {
    const tasksColRef = collection(db, 'users', userId, 'tasks');
    const unsubscribe = onSnapshot(
      tasksColRef,
      (snapshot) => {
        const tasks: Task[] = [];
        snapshot.forEach((docSnap) => {
          tasks.push(docSnap.data() as Task);
        });
        // Sort: active tasks first by dueDate, completed tasks by completedAt descending
        tasks.sort((a, b) => {
          if (a.completed !== b.completed) {
            return a.completed ? 1 : -1;
          }
          if (a.dueDate && b.dueDate) {
            return a.dueDate.localeCompare(b.dueDate);
          }
          return (b.createdAt || '').localeCompare(a.createdAt || '');
        });
        onData(tasks);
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

export async function toggleTaskCompletion(userId: string, task: Task): Promise<boolean> {
  const path = `users/${userId}/tasks/${task.id}`;
  const willBeCompleted = !task.completed;
  const now = new Date().toISOString();

  try {
    const taskDocRef = doc(db, 'users', userId, 'tasks', task.id);
    await updateDoc(taskDocRef, {
      completed: willBeCompleted,
      completedAt: willBeCompleted ? now : '',
      updatedAt: now,
    });
    return willBeCompleted;
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function updateTask(
  userId: string,
  taskId: string,
  updates: Partial<Omit<Task, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `users/${userId}/tasks/${taskId}`;
  try {
    const taskDocRef = doc(db, 'users', userId, 'tasks', taskId);
    await updateDoc(taskDocRef, sanitizeFirestoreData({
      ...updates,
      updatedAt: new Date().toISOString(),
    }));
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteTask(userId: string, taskId: string): Promise<void> {
  const path = `users/${userId}/tasks/${taskId}`;
  try {
    const taskDocRef = doc(db, 'users', userId, 'tasks', taskId);
    await deleteDoc(taskDocRef);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
