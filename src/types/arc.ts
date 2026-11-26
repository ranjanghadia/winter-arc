export type HabitCategory = 'Health' | 'Study' | 'Coding' | 'Fitness' | 'Personal' | 'Other';

export interface Habit {
  id: string;
  userId: string;
  name: string;
  category: HabitCategory;
  icon: string;
  frequency: 'Every day';
  reminderTime?: string;
  completionDates: string[]; // ['2026-10-01', '2026-10-02', ...]
  currentStreak: number;
  bestStreak: number;
  isPaused: boolean;
  createdAt: string;
  updatedAt: string;
}

export type GoalCategory = 'Career' | 'Academics' | 'Fitness' | 'Personal';
export type GoalPriority = 'High' | 'Medium' | 'Low';
export type GoalStatus = 'Not Started' | 'In Progress' | 'Completed';

export interface Goal {
  id: string;
  userId: string;
  title: string;
  description?: string;
  category: GoalCategory;
  target?: string; // e.g. "Solve 300 LeetCode problems"
  targetNumber?: number; // e.g. 300
  targetUnit?: string; // e.g. "problems"
  currentProgress: number; // e.g. 120
  deadline: string; // YYYY-MM-DD
  priority: GoalPriority;
  status: GoalStatus;
  createdAt: string;
  updatedAt: string;
}

export type TaskPriority = 'High' | 'Medium' | 'Low';
export type TaskCategory = 'Study' | 'Coding' | 'Fitness' | 'Personal' | 'Other';

export interface Task {
  id: string;
  userId: string;
  title: string;
  description?: string;
  dueDate?: string; // YYYY-MM-DD
  priority: TaskPriority;
  category: TaskCategory;
  goalId?: string; // linked goal id
  completed: boolean;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}
