import { AchievementDefinition, LevelInfo } from '../types/step5';

export const LEVEL_TIERS: LevelInfo[] = [
  { level: 1, title: 'BEGINNER', minXp: 0, maxXp: 499, badgeColor: 'text-slate-400 border-slate-700 bg-slate-900/50' },
  { level: 2, title: 'CONSISTENT', minXp: 500, maxXp: 1499, badgeColor: 'text-cyan-400 border-cyan-500/40 bg-cyan-950/30' },
  { level: 3, title: 'DISCIPLINED', minXp: 1500, maxXp: 2999, badgeColor: 'text-blue-400 border-blue-500/40 bg-blue-950/30' },
  { level: 4, title: 'FOCUSED', minXp: 3000, maxXp: 4999, badgeColor: 'text-purple-400 border-purple-500/40 bg-purple-950/30' },
  { level: 5, title: 'UNSTOPPABLE', minXp: 5000, maxXp: 7499, badgeColor: 'text-amber-400 border-amber-500/40 bg-amber-950/30' },
  { level: 6, title: 'IRONCLAD', minXp: 7500, maxXp: 9999, badgeColor: 'text-rose-400 border-rose-500/40 bg-rose-950/30' },
  { level: 7, title: 'APEX PREDATOR', minXp: 10000, maxXp: 999999, badgeColor: 'text-cyan-300 border-cyan-300/60 bg-cyan-950/50' },
];

export function calculateLevel(totalXp: number) {
  let currentTier = LEVEL_TIERS[0];
  let nextTier: LevelInfo | null = LEVEL_TIERS[1];

  for (let i = 0; i < LEVEL_TIERS.length; i++) {
    if (totalXp >= LEVEL_TIERS[i].minXp) {
      currentTier = LEVEL_TIERS[i];
      nextTier = i < LEVEL_TIERS.length - 1 ? LEVEL_TIERS[i + 1] : null;
    }
  }

  const rangeSpan = nextTier ? nextTier.minXp - currentTier.minXp : 5000;
  const xpInLevel = totalXp - currentTier.minXp;
  const progressPercent = nextTier
    ? Math.min(100, Math.max(0, Math.round((xpInLevel / rangeSpan) * 100)))
    : 100;
  const xpToNextLevel = nextTier ? Math.max(0, nextTier.minXp - totalXp) : 0;

  return {
    level: currentTier.level,
    title: currentTier.title,
    badgeColor: currentTier.badgeColor,
    currentLevelMinXp: currentTier.minXp,
    nextLevelMinXp: nextTier ? nextTier.minXp : currentTier.maxXp,
    xpInLevel,
    rangeSpan,
    progressPercent,
    xpToNextLevel,
  };
}

export const XP_VALUES = {
  HABIT_COMPLETION: 10,
  TASK_COMPLETION: 15,
  STUDY_HOURLY: 20, // 20 XP per 60 min session
  CODING_PROBLEM: 25,
  WORKOUT: 20,
  JOURNAL: 10,
};

export const ACHIEVEMENTS_LIST: AchievementDefinition[] = [
  {
    key: 'first_step',
    name: 'First Step',
    description: 'Complete your first atomic habit.',
    iconName: 'Footprints',
    target: 1,
    unit: 'habits',
    category: 'habits',
    xpReward: 50,
  },
  {
    key: '7_day_warrior',
    name: '7 Day Warrior',
    description: 'Maintain an unbroken 7-day streak.',
    iconName: 'Flame',
    target: 7,
    unit: 'days',
    category: 'streaks',
    xpReward: 150,
  },
  {
    key: '30_day_discipline',
    name: '30 Day Discipline',
    description: 'Maintain an unbroken 30-day streak.',
    iconName: 'Shield',
    target: 30,
    unit: 'days',
    category: 'streaks',
    xpReward: 500,
  },
  {
    key: 'coding_starter',
    name: 'Coding Starter',
    description: 'Solve 10 technical coding problems.',
    iconName: 'Code2',
    target: 10,
    unit: 'problems',
    category: 'coding',
    xpReward: 100,
  },
  {
    key: 'code_machine',
    name: 'Code Machine',
    description: 'Solve 100 technical coding problems.',
    iconName: 'Cpu',
    target: 100,
    unit: 'problems',
    category: 'coding',
    xpReward: 1000,
  },
  {
    key: 'study_mode',
    name: 'Study Mode',
    description: 'Log 10 hours of high-signal deep study.',
    iconName: 'BookOpen',
    target: 10,
    unit: 'hours',
    category: 'study',
    xpReward: 100,
  },
  {
    key: 'deep_focus',
    name: 'Deep Focus',
    description: 'Log 50 hours of high-signal deep study.',
    iconName: 'GraduationCap',
    target: 50,
    unit: 'hours',
    category: 'study',
    xpReward: 500,
  },
  {
    key: 'fitness_started',
    name: 'Fitness Started',
    description: 'Complete 5 physical conditioning sessions.',
    iconName: 'Dumbbell',
    target: 5,
    unit: 'workouts',
    category: 'fitness',
    xpReward: 100,
  },
  {
    key: 'iron_body',
    name: 'Iron Body',
    description: 'Complete 30 physical conditioning sessions.',
    iconName: 'Activity',
    target: 30,
    unit: 'workouts',
    category: 'fitness',
    xpReward: 400,
  },
  {
    key: 'consistency',
    name: 'Consistency King',
    description: 'Complete 100 daily habits across your arc.',
    iconName: 'CheckCircle2',
    target: 100,
    unit: 'habits',
    category: 'habits',
    xpReward: 500,
  },
  {
    key: 'first_goal',
    name: 'First Victory',
    description: 'Cross the finish line on your first quarterly goal.',
    iconName: 'Target',
    target: 1,
    unit: 'goals',
    category: 'goals',
    xpReward: 200,
  },
  {
    key: 'journaler',
    name: 'Crucible Journaler',
    description: 'Write 10 radical honesty daily journal reflections.',
    iconName: 'PenTool',
    target: 10,
    unit: 'entries',
    category: 'journal',
    xpReward: 150,
  },
];

export interface DailyScoreBreakdown {
  habitsScore: number;
  habitsMax: number;
  tasksScore: number;
  tasksMax: number;
  studyScore: number;
  studyMax: number;
  codingScore: number;
  codingMax: number;
  fitnessScore: number;
  fitnessMax: number;
  totalScore: number;
  status: 'Excellent' | 'Good' | 'Partial' | 'Missed';
}

/**
 * Calculates a fair, unpenalized daily performance score out of 100.
 * If user has no active habits, tasks, coding, etc., weights are normalized cleanly.
 */
export function calculateDailyScore(params: {
  habitsCompleted: number;
  habitsTotal: number;
  tasksCompleted: number;
  tasksTotal: number;
  studyMinutes: number;
  codingProblems: number;
  workoutMinutes: number;
  journalCompleted: boolean;
}): DailyScoreBreakdown {
  const {
    habitsCompleted,
    habitsTotal,
    tasksCompleted,
    tasksTotal,
    studyMinutes,
    codingProblems,
    workoutMinutes,
    journalCompleted,
  } = params;

  // Standard maximum bucket points:
  // Habits: 30
  // Tasks: 20
  // Study: 25 (target: 120 mins)
  // Coding: 15 (target: 2 problems)
  // Fitness: 10 (target: 30 mins)
  const habitsMax = 30;
  const tasksMax = 20;
  const studyMax = 25;
  const codingMax = 15;
  const fitnessMax = 10;

  // 1. Habits score (up to 30)
  const habitRatio = habitsTotal > 0 ? Math.min(1, habitsCompleted / habitsTotal) : (habitsCompleted > 0 ? 1 : 0);
  const habitsScore = Math.round(habitRatio * habitsMax);

  // 2. Tasks score (up to 20)
  const taskRatio = tasksTotal > 0 ? Math.min(1, tasksCompleted / tasksTotal) : (tasksCompleted > 0 ? 1 : 0);
  const tasksScore = Math.round(taskRatio * tasksMax);

  // 3. Study score (up to 25, 120m target)
  const studyRatio = Math.min(1, studyMinutes / 120);
  const studyScore = Math.round(studyRatio * studyMax);

  // 4. Coding score (up to 15, 2 problems target)
  const codingRatio = Math.min(1, codingProblems / 2);
  const codingScore = Math.round(codingRatio * codingMax);

  // 5. Fitness score (up to 10, 30m target)
  const fitnessRatio = Math.min(1, workoutMinutes / 30);
  const fitnessScore = Math.round(fitnessRatio * fitnessMax);

  let rawTotal = habitsScore + tasksScore + studyScore + codingScore + fitnessScore;

  // Bonus +5 if journal completed (up to max 100)
  if (journalCompleted) {
    rawTotal = Math.min(100, rawTotal + 5);
  }

  const totalScore = Math.min(100, Math.max(0, rawTotal));

  let status: 'Excellent' | 'Good' | 'Partial' | 'Missed' = 'Missed';
  if (totalScore >= 80) status = 'Excellent';
  else if (totalScore >= 60) status = 'Good';
  else if (totalScore >= 25) status = 'Partial';
  else status = 'Missed';

  return {
    habitsScore,
    habitsMax,
    tasksScore,
    tasksMax,
    studyScore,
    studyMax,
    codingScore,
    codingMax,
    fitnessScore,
    fitnessMax,
    totalScore,
    status,
  };
}
