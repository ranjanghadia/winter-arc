import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType } from './errors';
import { sanitizeFirestoreData } from './sanitize';
import { getTodayDateString, addCalendarDays, getUserDefaultTimezone } from '../utils/dateUtils';

export interface UserProfileData {
  userId: string;
  name: string;
  email: string;
  photoURL?: string;
  avatarId?: string;
  startDate: string;
  endDate: string;
  timezone?: string;
  streak: number;
  longestStreak?: number;
  habitsCompletedToday: number;
  habitsTotalToday: number;
  tasksCompletedToday: number;
  tasksTotalToday: number;
  studyMinutesToday: number;
  codingProblemsToday: number;
  xp: number;
  highestAcknowledgedLevel?: number;
  streakFreezes?: number;
  createdAt: string;
  updatedAt: string;
}

const USERS_COLLECTION = 'users';

export async function getUserProfile(userId: string): Promise<UserProfileData | null> {
  const path = `${USERS_COLLECTION}/${userId}`;
  try {
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      return null;
    }
    return snap.data() as UserProfileData;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
    return null;
  }
}

export async function createUserProfile(
  userId: string,
  data: Partial<UserProfileData> & { name: string; email: string }
): Promise<UserProfileData> {
  const path = `${USERS_COLLECTION}/${userId}`;
  const now = new Date().toISOString();
  const tz = data.timezone || getUserDefaultTimezone();
  const startDate = (data.startDate || getTodayDateString(tz)).slice(0, 10);
  const endDate = (data.endDate || addCalendarDays(startDate, 89)).slice(0, 10);

  // Clean 90-day challenge baseline: new accounts start strictly at 0
  const profile: UserProfileData = {
    userId,
    name: data.name.trim() || 'Arc Warrior',
    email: data.email.trim().toLowerCase(),
    photoURL: data.photoURL || '',
    avatarId: data.avatarId || 'white-tiger',
    startDate,
    endDate,
    timezone: tz,
    streak: data.streak ?? 0,
    longestStreak: data.longestStreak ?? 0,
    habitsCompletedToday: data.habitsCompletedToday ?? 0,
    habitsTotalToday: data.habitsTotalToday ?? 0,
    tasksCompletedToday: data.tasksCompletedToday ?? 0,
    tasksTotalToday: data.tasksTotalToday ?? 0,
    studyMinutesToday: data.studyMinutesToday ?? 0,
    codingProblemsToday: data.codingProblemsToday ?? 0,
    xp: data.xp ?? 0,
    highestAcknowledgedLevel: data.highestAcknowledgedLevel ?? 1,
    streakFreezes: data.streakFreezes ?? 2,
    createdAt: now,
    updatedAt: now,
  };

  try {
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    await setDoc(userDocRef, sanitizeFirestoreData(profile));
    return profile;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateUserProfile(
  userId: string,
  updates: Partial<Omit<UserProfileData, 'userId' | 'createdAt'>>
): Promise<void> {
  const path = `${USERS_COLLECTION}/${userId}`;
  try {
    const userDocRef = doc(db, USERS_COLLECTION, userId);
    const cleanUpdates = sanitizeFirestoreData({
      ...updates,
      updatedAt: new Date().toISOString(),
    });
    await updateDoc(userDocRef, cleanUpdates);
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
