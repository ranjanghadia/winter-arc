import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './config';
import { sanitizeFirestoreData } from './sanitize';
import { CalendarReminder, ReminderCategory } from '../types/reminder';

const CACHE_KEY = (uid: string) => `winter_arc_calendar_reminders_${uid}`;
const LOCAL_EVENT = 'winter-arc-calendar-reminders-changed';

function safeReadCache(userId: string): CalendarReminder[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(CACHE_KEY(userId));
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function safeWriteCache(userId: string, reminders: CalendarReminder[]): void {
  if (typeof window === 'undefined') return;
  try {
    const sorted = sortReminders(reminders);
    localStorage.setItem(CACHE_KEY(userId), JSON.stringify(sorted));
    window.dispatchEvent(new CustomEvent(LOCAL_EVENT, { detail: { userId } }));
  } catch {
    // Ignore storage quota issues
  }
}

function sortReminders(reminders: CalendarReminder[]): CalendarReminder[] {
  return [...reminders].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }
    const dateCmp = (a.date || '').localeCompare(b.date || '');
    if (dateCmp !== 0) return dateCmp;
    const timeCmp = (a.time || '').localeCompare(b.time || '');
    if (timeCmp !== 0) return timeCmp;
    return (b.createdAt || '').localeCompare(a.createdAt || '');
  });
}

function isPermissionOrOfflineError(error: unknown): boolean {
  const code = (error as { code?: string })?.code;
  const msg = error instanceof Error ? error.message.toLowerCase() : String(error).toLowerCase();
  return (
    code === 'permission-denied' ||
    code === 'unavailable' ||
    msg.includes('permission') ||
    msg.includes('offline')
  );
}

export function subscribeCalendarReminders(
  userId: string,
  onData: (reminders: CalendarReminder[]) => void,
  onError?: (error: Error) => void
): () => void {
  // Emit cached data immediately for instant UI rendering
  const initialCached = safeReadCache(userId);
  onData(sortReminders(initialCached));

  const handleLocalChange = (e: Event) => {
    const custom = e as CustomEvent<{ userId?: string }>;
    if (!custom.detail?.userId || custom.detail.userId === userId) {
      onData(sortReminders(safeReadCache(userId)));
    }
  };

  if (typeof window !== 'undefined') {
    window.addEventListener(LOCAL_EVENT, handleLocalChange);
  }

  let unsubFirestore: (() => void) | null = null;
  try {
    const remindersRef = collection(db, 'users', userId, 'reminders');
    unsubFirestore = onSnapshot(
      remindersRef,
      (snapshot) => {
        const items: CalendarReminder[] = [];
        snapshot.forEach((docSnap) => {
          items.push(docSnap.data() as CalendarReminder);
        });
        const sorted = sortReminders(items);
        safeWriteCache(userId, sorted);
        onData(sorted);
      },
      (error) => {
        // Keep local cache operational if Firestore rules aren't deployed yet or client is offline
        if (!isPermissionOrOfflineError(error) && onError) {
          onError(error);
        }
        onData(sortReminders(safeReadCache(userId)));
      }
    );
  } catch (error) {
    if (!isPermissionOrOfflineError(error) && onError && error instanceof Error) {
      onError(error);
    }
  }

  return () => {
    if (typeof window !== 'undefined') {
      window.removeEventListener(LOCAL_EVENT, handleLocalChange);
    }
    if (unsubFirestore) unsubFirestore();
  };
}

export async function createCalendarReminder(
  userId: string,
  data: {
    title: string;
    notes?: string;
    date: string;
    time: string;
    category: ReminderCategory;
    notifyBrowser: boolean;
  }
): Promise<CalendarReminder> {
  const reminderId = 'rem_' + Date.now().toString(36) + '_' + Math.random().toString(36).slice(2, 6);
  const now = new Date().toISOString();

  const newReminder: CalendarReminder = {
    id: reminderId,
    userId,
    title: data.title.trim(),
    notes: data.notes?.trim() || '',
    date: data.date,
    time: data.time,
    category: data.category,
    notifyBrowser: data.notifyBrowser,
    completed: false,
    completedAt: '',
    createdAt: now,
    updatedAt: now,
  };

  // Update local cache immediately
  const cached = safeReadCache(userId);
  safeWriteCache(userId, [newReminder, ...cached]);

  try {
    const ref = doc(db, 'users', userId, 'reminders', reminderId);
    await setDoc(ref, sanitizeFirestoreData(newReminder));
  } catch (error) {
    if (!isPermissionOrOfflineError(error)) {
      throw error;
    }
    console.warn('Reminder saved locally; Firestore sync deferred:', error);
  }

  return newReminder;
}

export async function updateCalendarReminder(
  userId: string,
  reminderId: string,
  updates: Partial<Omit<CalendarReminder, 'id' | 'userId' | 'createdAt'>>
): Promise<void> {
  const now = new Date().toISOString();
  const payload = sanitizeFirestoreData({
    ...updates,
    updatedAt: now,
  });

  const cached = safeReadCache(userId);
  const updatedList = cached.map((item) =>
    item.id === reminderId ? { ...item, ...payload } : item
  );
  safeWriteCache(userId, updatedList);

  try {
    const ref = doc(db, 'users', userId, 'reminders', reminderId);
    await updateDoc(ref, payload);
  } catch (error) {
    if (!isPermissionOrOfflineError(error)) {
      throw error;
    }
    console.warn('Reminder updated locally; Firestore sync deferred:', error);
  }
}

export async function toggleCalendarReminder(
  userId: string,
  reminder: CalendarReminder
): Promise<boolean> {
  const willComplete = !reminder.completed;
  const now = new Date().toISOString();
  await updateCalendarReminder(userId, reminder.id, {
    completed: willComplete,
    completedAt: willComplete ? now : '',
  });
  return willComplete;
}

export async function deleteCalendarReminder(
  userId: string,
  reminderId: string
): Promise<void> {
  const cached = safeReadCache(userId);
  safeWriteCache(
    userId,
    cached.filter((item) => item.id !== reminderId)
  );

  try {
    const ref = doc(db, 'users', userId, 'reminders', reminderId);
    await deleteDoc(ref);
  } catch (error) {
    if (!isPermissionOrOfflineError(error)) {
      throw error;
    }
    console.warn('Reminder deleted locally; Firestore sync deferred:', error);
  }
}
