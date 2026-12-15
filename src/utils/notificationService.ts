import { CalendarReminder } from '../types/reminder';
import { getTodayDateString } from './dateUtils';
import { playReminderAlertSound } from './alarmService';

export interface NotificationPreferences {
  dailyReminder: boolean;
  dailyTime: string; // "08:00"
  habitReminder: boolean;
  habitTime: string; // "09:00"
  taskReminder: boolean;
  taskTime: string; // "14:00"
  studyReminder: boolean;
  studyTime: string; // "18:00"
  workoutReminder: boolean;
  workoutTime: string; // "07:00"
}

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  dailyReminder: true,
  dailyTime: '08:00',
  habitReminder: true,
  habitTime: '09:00',
  taskReminder: false,
  taskTime: '14:00',
  studyReminder: true,
  studyTime: '18:00',
  workoutReminder: false,
  workoutTime: '07:00',
};

const STORAGE_KEY = 'winter_arc_notification_prefs';
const LAST_TRIGGER_KEY = 'winter_arc_last_reminder_triggers';

export function formatReminderTime(timeStr: string): string {
  if (!timeStr || !timeStr.includes(':')) return timeStr || '';
  const [hStr, mStr] = timeStr.split(':');
  const h = parseInt(hStr, 10);
  const m = parseInt(mStr, 10);
  if (Number.isNaN(h) || Number.isNaN(m)) return timeStr;
  const period = h >= 12 ? 'PM' : 'AM';
  const hour12 = h % 12 === 0 ? 12 : h % 12;
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`;
}

export function isNotificationSupported(): boolean {
  return typeof window !== 'undefined' && 'Notification' in window;
}

export function getNotificationPermission(): NotificationPermission {
  if (!isNotificationSupported()) return 'denied';
  return Notification.permission;
}

export async function requestNotificationPermission(): Promise<boolean> {
  if (!isNotificationSupported()) return false;
  try {
    const permission = await Notification.requestPermission();
    return permission === 'granted';
  } catch (err) {
    console.error('Error requesting notification permission:', err);
    return false;
  }
}

export function getNotificationPreferences(): NotificationPreferences {
  if (typeof window === 'undefined') return DEFAULT_NOTIFICATION_PREFERENCES;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return DEFAULT_NOTIFICATION_PREFERENCES;
    return { ...DEFAULT_NOTIFICATION_PREFERENCES, ...JSON.parse(saved) };
  } catch {
    return DEFAULT_NOTIFICATION_PREFERENCES;
  }
}

export function saveNotificationPreferences(prefs: NotificationPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save notification preferences:', err);
  }
}

export function sendLocalNotification(
  title: string,
  body: string,
  tag?: string
): Notification | null {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return null;
  }

  try {
    const options: NotificationOptions = {
      body,
      icon: '/pwa-192x192.png',
      badge: '/favicon.png',
      tag: tag || 'winter-arc-reminder',
    };

    return new Notification(title, options);
  } catch (err) {
    console.warn('Native notification failed:', err);
    return null;
  }
}

// Background scheduler checker that runs every 30 seconds
export function checkAndTriggerReminders(): void {
  if (!isNotificationSupported() || Notification.permission !== 'granted') {
    return;
  }

  const prefs = getNotificationPreferences();
  const now = new Date();
  const currentHours = String(now.getHours()).padStart(2, '0');
  const currentMinutes = String(now.getMinutes()).padStart(2, '0');
  const currentTimeStr = `${currentHours}:${currentMinutes}`;
  const todayDateStr = getTodayDateString();

  // Retrieve last triggered records to prevent multiple alerts within the same minute
  let lastTriggers: Record<string, string> = {};
  try {
    const stored = localStorage.getItem(LAST_TRIGGER_KEY);
    if (stored) lastTriggers = JSON.parse(stored);
  } catch {
    lastTriggers = {};
  }

  const checkReminder = (
    type: string,
    enabled: boolean,
    targetTime: string,
    title: string,
    message: string
  ) => {
    if (!enabled) return;
    const triggerId = `${type}_${todayDateStr}_${targetTime}`;
    if (currentTimeStr === targetTime && !lastTriggers[triggerId]) {
      sendLocalNotification(title, message, type);
      lastTriggers[triggerId] = new Date().toISOString();
      localStorage.setItem(LAST_TRIGGER_KEY, JSON.stringify(lastTriggers));
    }
  };

  checkReminder(
    'daily',
    prefs.dailyReminder,
    prefs.dailyTime,
    '🔥 Winter Arc — Daily Call to Arms',
    'Day begins now. Review your protocol, execute your habits, and conquer the day.'
  );

  checkReminder(
    'habit',
    prefs.habitReminder,
    prefs.habitTime,
    '⚡ Winter Arc — Habit Checkpoint',
    'Your daily habits are waiting. Maintain your streak and stay relentless.'
  );

  checkReminder(
    'task',
    prefs.taskReminder,
    prefs.taskTime,
    '⚔️ Winter Arc — Task Focus',
    'Midday execution window. Clear your priority tasks.'
  );

  checkReminder(
    'study',
    prefs.studyReminder,
    prefs.studyTime,
    '📖 Winter Arc — Deep Work Study Session',
    'Time to log study hours. Enter flow state and sharpen your intellect.'
  );

  checkReminder(
    'workout',
    prefs.workoutReminder,
    prefs.workoutTime,
    '💪 Winter Arc — Conditioning & Strength',
    'Physical excellence awaits. Crush your workout session today.'
  );
}

/**
 * Checks user-created Calendar Reminders for today and dispatches browser notifications
 * and in-app toast alerts when their scheduled time arrives (within a 5-minute window).
 */
export function checkAndTriggerCalendarReminders(
  reminders: CalendarReminder[],
  onToast?: (message: string, type?: 'success' | 'info' | 'error') => void
): void {
  if (!reminders || reminders.length === 0) return;

  const now = new Date();
  const todayDateStr = getTodayDateString();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();

  let lastTriggers: Record<string, string> = {};
  try {
    const stored = localStorage.getItem(LAST_TRIGGER_KEY);
    if (stored) lastTriggers = JSON.parse(stored);
  } catch {
    lastTriggers = {};
  }

  let updated = false;

  for (const rem of reminders) {
    if (rem.completed || !rem.notifyBrowser || rem.date !== todayDateStr) {
      continue;
    }

    const [hStr, mStr] = (rem.time || '').split(':');
    const h = parseInt(hStr, 10);
    const m = parseInt(mStr, 10);
    if (Number.isNaN(h) || Number.isNaN(m)) continue;

    const remMinutes = h * 60 + m;
    const diff = nowMinutes - remMinutes;

    // Trigger when time is reached (up to 5 minutes grace window if tab was briefly inactive)
    if (diff >= 0 && diff <= 5) {
      const triggerId = `cal_${rem.id}_${rem.date}_${rem.time}`;
      if (!lastTriggers[triggerId]) {
        const body = rem.notes
          ? `${rem.notes} (${formatReminderTime(rem.time)})`
          : `Scheduled for ${formatReminderTime(rem.time)}`;

        sendLocalNotification(`🔔 Winter Arc Reminder: ${rem.title}`, body, `cal-${rem.id}`);
        playReminderAlertSound();
        onToast?.(`🔔 Reminder: ${rem.title} (${formatReminderTime(rem.time)})`, 'info');

        lastTriggers[triggerId] = now.toISOString();
        updated = true;
      }
    }
  }

  if (updated) {
    try {
      localStorage.setItem(LAST_TRIGGER_KEY, JSON.stringify(lastTriggers));
    } catch {
      // Ignore storage quota errors
    }
  }
}
