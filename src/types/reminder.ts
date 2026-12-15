export type ReminderCategory = 'general' | 'habit' | 'task' | 'study' | 'coding' | 'fitness';

export interface CalendarReminder {
  id: string;
  userId: string;
  title: string;
  notes?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:mm (24-hour local time)
  category: ReminderCategory;
  notifyBrowser: boolean;
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
