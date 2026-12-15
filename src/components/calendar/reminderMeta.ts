import { ReminderCategory } from '../../types/reminder';

export interface ReminderCategoryMeta {
  id: ReminderCategory;
  label: string;
  badgeClass: string;
  dotClass: string;
}

export const REMINDER_CATEGORIES: ReminderCategoryMeta[] = [
  {
    id: 'general',
    label: 'General',
    badgeClass: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    dotClass: 'bg-cyan-400',
  },
  {
    id: 'habit',
    label: 'Habit',
    badgeClass: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    dotClass: 'bg-emerald-400',
  },
  {
    id: 'task',
    label: 'Task',
    badgeClass: 'bg-sky-500/15 text-sky-300 border-sky-500/30',
    dotClass: 'bg-sky-400',
  },
  {
    id: 'study',
    label: 'Study',
    badgeClass: 'bg-blue-500/15 text-blue-300 border-blue-500/30',
    dotClass: 'bg-blue-400',
  },
  {
    id: 'coding',
    label: 'Coding',
    badgeClass: 'bg-purple-500/15 text-purple-300 border-purple-500/30',
    dotClass: 'bg-purple-400',
  },
  {
    id: 'fitness',
    label: 'Fitness',
    badgeClass: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    dotClass: 'bg-amber-400',
  },
];

export function getReminderCategoryMeta(category: ReminderCategory): ReminderCategoryMeta {
  return REMINDER_CATEGORIES.find((c) => c.id === category) || REMINDER_CATEGORIES[0];
}
