export type XpEventType = 'habit' | 'task' | 'study' | 'coding' | 'workout' | 'journal';

export interface XpEvent {
  id: string;
  userId: string;
  type: XpEventType;
  sourceId: string;
  title: string;
  xp: number;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export type AchievementCategory = 'habits' | 'streaks' | 'coding' | 'study' | 'fitness' | 'journal' | 'goals';

export interface AchievementDefinition {
  key: string;
  name: string;
  description: string;
  iconName: string;
  target: number;
  unit: string;
  category: AchievementCategory;
  xpReward: number;
}

export interface UserAchievement {
  id: string;
  userId: string;
  achievementKey: string;
  unlockedAt?: string;
  progress: number;
}

export interface StreakFreeze {
  id: string;
  userId: string;
  usedDate: string; // YYYY-MM-DD
  createdAt: string;
}

export type DayStatus = 'Excellent' | 'Good' | 'Partial' | 'Missed';

export interface DayAuditStats {
  date: string; // YYYY-MM-DD
  dayNumber?: number; // 1 to 90
  habitsCompleted: number;
  habitsTotal: number;
  tasksCompleted: number;
  tasksTotal: number;
  studyMinutes: number;
  codingProblems: number;
  workoutMinutes: number;
  journalCompleted: boolean;
  score: number; // 0 to 100
  status: DayStatus;
  xpEarned: number;
}

export interface LevelInfo {
  level: number;
  title: string;
  minXp: number;
  maxXp: number;
  badgeColor: string;
}
