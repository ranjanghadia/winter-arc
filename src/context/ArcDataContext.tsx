import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { useAuth } from './AuthContext';
import { Habit, Goal, Task } from '../types/arc';
import {
  StudySession,
  Subject,
  CodingProblem,
  Workout,
  JournalEntry,
  WorkoutType,
} from '../types/step4';
import {
  XpEvent,
  XpEventType,
  UserAchievement,
  StreakFreeze,
  DayAuditStats,
  LevelInfo,
} from '../types/step5';
import { CalendarReminder } from '../types/reminder';
import { subscribeHabits } from '../firebase/habitService';
import { subscribeGoals } from '../firebase/goalService';
import { subscribeTasks } from '../firebase/taskService';
import { subscribeCalendarReminders } from '../firebase/reminderService';
import { subscribeStudySessions, subscribeSubjects } from '../firebase/studyService';
import { subscribeCodingProblems } from '../firebase/codingService';
import { subscribeWorkouts } from '../firebase/fitnessService';
import { subscribeJournalEntries } from '../firebase/journalService';
import {
  awardXp,
  subscribeXpEvents,
  recordStreakFreeze,
  subscribeStreakFreezes,
  saveUserAchievement,
  subscribeUserAchievements,
  acknowledgeLevelUp,
} from '../firebase/xpService';
import { updateUserProfile } from '../firebase/userService';
import {
  getTodayDateString,
  addCalendarDays,
  calculateCalendarDayDifference,
  calculateChallengeMetrics,
  getUserDefaultTimezone,
} from '../utils/dateUtils';
import { calculateStreak } from '../utils/streakUtils';
import {
  calculateLevel,
  calculateDailyScore,
  DailyScoreBreakdown,
  ACHIEVEMENTS_LIST,
  XP_VALUES,
} from '../config/scoringConfig';
import { ARC_CONFIG } from '../config/arcConfig';
import {
  AlarmSoundType,
  getSavedAlarmSound,
  saveAlarmSound,
  unlockAlarmAudio,
  playTimerAlarm,
  stopTimerAlarm,
} from '../utils/alarmService';
import { sendLocalNotification } from '../utils/notificationService';

interface ToastMessage {
  id: string;
  message: string;
  type: 'success' | 'info' | 'error';
}

interface ArcDataContextType {
  // Step 3 entities
  habits: Habit[];
  goals: Goal[];
  tasks: Task[];
  isLoadingHabits: boolean;
  isLoadingGoals: boolean;
  isLoadingTasks: boolean;

  // Step 4 entities
  studySessions: StudySession[];
  subjects: Subject[];
  codingProblems: CodingProblem[];
  workouts: Workout[];
  journalEntries: JournalEntry[];

  isLoadingStudy: boolean;
  isLoadingCoding: boolean;
  isLoadingFitness: boolean;
  isLoadingJournal: boolean;

  // Step 5 entities
  xpEvents: XpEvent[];
  streakFreezes: StreakFreeze[];
  userAchievements: UserAchievement[];
  streakFreezesAvailable: number;

  // Calendar Reminders
  calendarReminders: CalendarReminder[];
  isLoadingReminders: boolean;

  error: string | null;

  // Real-time aggregate statistics for Dashboard
  todayHabitsCompleted: number;
  todayHabitsTotal: number;
  todayTasksCompleted: number;
  todayTasksTotal: number;
  activeGoalsCount: number;
  completedGoalsCount: number;

  todayStudyMinutes: number;
  todayCodingProblemsCount: number;
  todayWorkoutMinutes: number;
  todayJournalEntry: JournalEntry | undefined;

  // Step 5 Streaks
  overallStreak: number;
  longestStreak: number;
  currentStreak: number; // alias for overallStreak
  habitStreak: number;
  studyStreak: number;
  codingStreak: number;
  fitnessStreak: number;
  taskStreak: number;

  // Step 5 XP, Levels & Daily Score
  totalXp: number;
  currentLevelInfo: ReturnType<typeof calculateLevel>;
  todayScoreBreakdown: DailyScoreBreakdown;
  awardUserXp: (
    type: XpEventType,
    sourceId: string,
    title: string,
    xp: number,
    date?: string
  ) => Promise<{ awarded: boolean; xp: number }>;
  useStreakFreeze: (date: string) => Promise<void>;
  getDayAuditStats: (dateStr: string) => DayAuditStats;

  // Persistent Study Timer
  isTimerRunning: boolean;
  timerMode: 'stopwatch' | 'countdown';
  timerSubject: string;
  timerTargetMinutes: number;
  timerSecondsElapsed: number;
  timerSecondsRemaining: number;
  startTimer: (subject?: string) => void;
  pauseTimer: () => void;
  resetTimer: () => void;
  setTimerTargetMinutes: (mins: number) => void;
  setTimerMode: (mode: 'stopwatch' | 'countdown') => void;
  setTimerSubject: (sub: string) => void;
  alarmSound: AlarmSoundType;
  setAlarmSound: (sound: AlarmSoundType) => void;
  isAlarmRinging: boolean;
  dismissAlarm: () => void;
  testAlarm: () => void;

  // Modals - Step 3
  isHabitModalOpen: boolean;
  editingHabit: Habit | null;
  openAddHabit: () => void;
  openEditHabit: (habit: Habit) => void;
  closeHabitModal: () => void;

  isGoalModalOpen: boolean;
  editingGoal: Goal | null;
  openAddGoal: () => void;
  openEditGoal: (goal: Goal) => void;
  closeGoalModal: () => void;

  isTaskModalOpen: boolean;
  editingTask: Task | null;
  openAddTask: (preselectedGoalId?: string) => void;
  openEditTask: (task: Task) => void;
  closeTaskModal: () => void;

  // Modals - Step 4
  isStudyLogModalOpen: boolean;
  studyLogInitialData: { duration: number; subjectName: string } | null;
  openAddStudySession: (initialDuration?: number, initialSubject?: string) => void;
  closeStudyLogModal: () => void;

  isCodingModalOpen: boolean;
  editingCodingProblem: CodingProblem | null;
  openAddCodingProblem: () => void;
  openEditCodingProblem: (p: CodingProblem) => void;
  closeCodingModal: () => void;

  isWorkoutModalOpen: boolean;
  editingWorkout: Workout | null;
  initialWorkoutType: WorkoutType;
  openAddWorkout: (preset?: WorkoutType) => void;
  openEditWorkout: (w: Workout) => void;
  closeWorkoutModal: () => void;

  isJournalModalOpen: boolean;
  editingJournalEntry: JournalEntry | null;
  openJournalEditor: (entry?: JournalEntry) => void;
  closeJournalModal: () => void;

  // Modals - Step 5
  isStreakFreezeModalOpen: boolean;
  openStreakFreezeModal: () => void;
  closeStreakFreezeModal: () => void;

  isLevelUpModalOpen: boolean;
  newLevelUnlocked: number | null;
  closeLevelUpModal: () => Promise<{ success: boolean; error?: string }>;

  // Challenge Lifecycle & Integrity
  challengeMetrics: ReturnType<typeof calculateChallengeMetrics>;
  startFreshChallenge: (startDateInput?: string) => Promise<{ success: boolean; message?: string }>;
  reconcileChallengeData: () => Promise<{ success: boolean; message?: string }>;

  // Toasts
  toasts: ToastMessage[];
  showToast: (message: string, type?: 'success' | 'info' | 'error') => void;
  dismissToast: (id: string) => void;
}

const ArcDataContext = createContext<ArcDataContextType | undefined>(undefined);

export const ArcDataProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { firebaseUser, profile, refreshProfile } = useAuth();

  // Step 3
  const [habits, setHabits] = useState<Habit[]>([]);
  const [goals, setGoals] = useState<Goal[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);

  const [isLoadingHabits, setIsLoadingHabits] = useState(true);
  const [isLoadingGoals, setIsLoadingGoals] = useState(true);
  const [isLoadingTasks, setIsLoadingTasks] = useState(true);

  // Step 4
  const [studySessions, setStudySessions] = useState<StudySession[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [codingProblems, setCodingProblems] = useState<CodingProblem[]>([]);
  const [workouts, setWorkouts] = useState<Workout[]>([]);
  const [journalEntries, setJournalEntries] = useState<JournalEntry[]>([]);

  const [isLoadingStudy, setIsLoadingStudy] = useState(true);
  const [isLoadingCoding, setIsLoadingCoding] = useState(true);
  const [isLoadingFitness, setIsLoadingFitness] = useState(true);
  const [isLoadingJournal, setIsLoadingJournal] = useState(true);

  // Step 5
  const [xpEvents, setXpEvents] = useState<XpEvent[]>([]);
  const [streakFreezes, setStreakFreezes] = useState<StreakFreeze[]>([]);
  const [userAchievements, setUserAchievements] = useState<UserAchievement[]>([]);

  // Calendar Reminders
  const [calendarReminders, setCalendarReminders] = useState<CalendarReminder[]>([]);
  const [isLoadingReminders, setIsLoadingReminders] = useState(true);

  const [error, setError] = useState<string | null>(null);

  // Modals - Step 3
  const [isHabitModalOpen, setIsHabitModalOpen] = useState(false);
  const [editingHabit, setEditingHabit] = useState<Habit | null>(null);

  const [isGoalModalOpen, setIsGoalModalOpen] = useState(false);
  const [editingGoal, setEditingGoal] = useState<Goal | null>(null);

  const [isTaskModalOpen, setIsTaskModalOpen] = useState(false);
  const [editingTask, setEditingTask] = useState<Task | null>(null);

  // Modals - Step 4
  const [isStudyLogModalOpen, setIsStudyLogModalOpen] = useState(false);
  const [studyLogInitialData, setStudyLogInitialData] = useState<{
    duration: number;
    subjectName: string;
  } | null>(null);

  const [isCodingModalOpen, setIsCodingModalOpen] = useState(false);
  const [editingCodingProblem, setEditingCodingProblem] = useState<CodingProblem | null>(null);

  const [isWorkoutModalOpen, setIsWorkoutModalOpen] = useState(false);
  const [editingWorkout, setEditingWorkout] = useState<Workout | null>(null);
  const [initialWorkoutType, setInitialWorkoutType] = useState<WorkoutType>('Strength');

  const [isJournalModalOpen, setIsJournalModalOpen] = useState(false);
  const [editingJournalEntry, setEditingJournalEntry] = useState<JournalEntry | null>(null);

  // Modals - Step 5
  const [isStreakFreezeModalOpen, setIsStreakFreezeModalOpen] = useState(false);
  const [isLevelUpModalOpen, setIsLevelUpModalOpen] = useState(false);
  const [newLevelUnlocked, setNewLevelUnlocked] = useState<number | null>(null);

  // Persistent Timer State
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerMode, setTimerMode] = useState<'stopwatch' | 'countdown'>('countdown');
  const [timerSubject, setTimerSubject] = useState<string>('Machine Learning');
  const [timerTargetMinutes, setTimerTargetMinutes] = useState<number>(25);
  const [timerAccumulatedSeconds, setTimerAccumulatedSeconds] = useState<number>(0);
  const [timerSecondsElapsed, setTimerSecondsElapsed] = useState<number>(0);
  const [alarmSound, setAlarmSoundState] = useState<AlarmSoundType>(getSavedAlarmSound);
  const [isAlarmRinging, setIsAlarmRinging] = useState<boolean>(false);

  const startTimeRef = useRef<number | null>(null);

  const setAlarmSound = (sound: AlarmSoundType) => {
    setAlarmSoundState(sound);
    saveAlarmSound(sound);
  };

  const dismissAlarm = () => {
    stopTimerAlarm();
    setIsAlarmRinging(false);
  };

  const testAlarm = () => {
    unlockAlarmAudio();
    const started = playTimerAlarm(alarmSound, () => setIsAlarmRinging(false));
    if (started) {
      setIsAlarmRinging(true);
    } else {
      showToast('Timer alarm is currently muted', 'info');
    }
  };

  // Toasts
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    const id = 'toast_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3200);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Timer Tick Listener using timestamps for accuracy
  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isTimerRunning) {
      if (!startTimeRef.current) {
        startTimeRef.current = Date.now();
      }

      interval = setInterval(() => {
        if (startTimeRef.current) {
          const deltaSec = Math.floor((Date.now() - startTimeRef.current) / 1000);
          const totalSec = timerAccumulatedSeconds + deltaSec;
          setTimerSecondsElapsed(totalSec);

          // Check countdown completion
          if (timerMode === 'countdown' && totalSec >= timerTargetMinutes * 60) {
            setIsTimerRunning(false);
            startTimeRef.current = null;
            setTimerAccumulatedSeconds(timerTargetMinutes * 60);
            const started = playTimerAlarm(alarmSound, () => setIsAlarmRinging(false));
            if (started) {
              setIsAlarmRinging(true);
            }
            sendLocalNotification(
              '⏰ Winter Arc — Study Timer Complete!',
              `${timerTargetMinutes}m session for ${timerSubject || 'Deep Focus'} finished.`,
              'study-timer-complete'
            );
            showToast('⏰ Study session target completed! Alarm ringing...', 'info');
            openAddStudySession(timerTargetMinutes, timerSubject);
          }
        }
      }, 500);
    } else {
      startTimeRef.current = null;
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isTimerRunning, timerAccumulatedSeconds, timerMode, timerTargetMinutes, timerSubject, alarmSound]);

  const startTimer = (subject?: string) => {
    unlockAlarmAudio();
    dismissAlarm();
    if (subject) setTimerSubject(subject);
    startTimeRef.current = Date.now();
    setIsTimerRunning(true);
  };

  const pauseTimer = () => {
    if (isTimerRunning && startTimeRef.current) {
      const deltaSec = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setTimerAccumulatedSeconds((prev) => prev + deltaSec);
    }
    setIsTimerRunning(false);
    startTimeRef.current = null;
  };

  const resetTimer = () => {
    setIsTimerRunning(false);
    startTimeRef.current = null;
    setTimerAccumulatedSeconds(0);
    setTimerSecondsElapsed(0);
  };

  const timerSecondsRemaining = Math.max(0, timerTargetMinutes * 60 - timerSecondsElapsed);

  // Subscriptions
  useEffect(() => {
    if (!firebaseUser) {
      setHabits([]);
      setGoals([]);
      setTasks([]);
      setStudySessions([]);
      setSubjects([]);
      setCodingProblems([]);
      setWorkouts([]);
      setJournalEntries([]);
      setXpEvents([]);
      setStreakFreezes([]);
      setUserAchievements([]);
      setCalendarReminders([]);

      setIsLoadingHabits(false);
      setIsLoadingGoals(false);
      setIsLoadingTasks(false);
      setIsLoadingStudy(false);
      setIsLoadingCoding(false);
      setIsLoadingFitness(false);
      setIsLoadingJournal(false);
      setIsLoadingReminders(false);
      return;
    }

    const unsubHabits = subscribeHabits(firebaseUser.uid, (data) => {
      setHabits(data);
      setIsLoadingHabits(false);
    });

    const unsubGoals = subscribeGoals(firebaseUser.uid, (data) => {
      setGoals(data);
      setIsLoadingGoals(false);
    });

    const unsubTasks = subscribeTasks(firebaseUser.uid, (data) => {
      setTasks(data);
      setIsLoadingTasks(false);
    });

    const unsubStudy = subscribeStudySessions(firebaseUser.uid, (data) => {
      setStudySessions(data);
      setIsLoadingStudy(false);
    });

    const unsubSubjects = subscribeSubjects(firebaseUser.uid, (data) => {
      setSubjects(data);
    });

    const unsubCoding = subscribeCodingProblems(firebaseUser.uid, (data) => {
      setCodingProblems(data);
      setIsLoadingCoding(false);
    });

    const unsubWorkouts = subscribeWorkouts(firebaseUser.uid, (data) => {
      setWorkouts(data);
      setIsLoadingFitness(false);
    });

    const unsubJournal = subscribeJournalEntries(firebaseUser.uid, (data) => {
      setJournalEntries(data);
      setIsLoadingJournal(false);
    });

    const unsubXp = subscribeXpEvents(firebaseUser.uid, (data) => {
      setXpEvents(data);
    });

    const unsubFreezes = subscribeStreakFreezes(firebaseUser.uid, (data) => {
      setStreakFreezes(data);
    });

    const unsubAch = subscribeUserAchievements(firebaseUser.uid, (data) => {
      setUserAchievements(data);
    });

    const unsubReminders = subscribeCalendarReminders(firebaseUser.uid, (data) => {
      setCalendarReminders(data);
      setIsLoadingReminders(false);
    });

    return () => {
      if (unsubHabits) unsubHabits();
      if (unsubGoals) unsubGoals();
      if (unsubTasks) unsubTasks();
      if (unsubStudy) unsubStudy();
      if (unsubSubjects) unsubSubjects();
      if (unsubCoding) unsubCoding();
      if (unsubWorkouts) unsubWorkouts();
      if (unsubJournal) unsubJournal();
      if (unsubXp) unsubXp();
      if (unsubFreezes) unsubFreezes();
      if (unsubAch) unsubAch();
      if (unsubReminders) unsubReminders();
    };
  }, [firebaseUser]);

  // User timezone and authoritative challenge date
  const userTimezone = profile?.timezone || getUserDefaultTimezone();
  const todayStr = getTodayDateString(userTimezone);

  // Authoritative Challenge Metrics (Day 1..90, elapsed, remaining, %)
  const challengeMetrics = calculateChallengeMetrics(
    profile?.startDate,
    profile?.endDate,
    userTimezone,
    ARC_CONFIG.totalDays
  );

  const activeHabits = habits.filter((h) => !h.isPaused);
  const todayHabitsTotal = activeHabits.length;
  const todayHabitsCompleted = activeHabits.filter((h) => h.completionDates?.includes(todayStr)).length;

  const todayTasks = tasks.filter((t) => !t.dueDate || t.dueDate === todayStr || (!t.completed && t.dueDate < todayStr));
  const todayTasksTotal = todayTasks.length;
  const todayTasksCompleted = tasks.filter(
    (t) => t.completed && (t.completedAt?.startsWith(todayStr) || t.dueDate === todayStr)
  ).length;

  const activeGoalsCount = goals.filter((g) => g.status !== 'Completed').length;
  const completedGoalsCount = goals.filter((g) => g.status === 'Completed').length;

  // Step 4 Metrics for today strictly from real records
  const todaySessions = studySessions.filter((s) => s.date === todayStr);
  const todayStudyMinutes = todaySessions.reduce((acc, curr) => acc + (curr.duration || 0), 0);

  const todayCodingProblems = codingProblems.filter((p) => p.dateSolved === todayStr);
  const todayCodingProblemsCount = todayCodingProblems.length;

  const todayWorkouts = workouts.filter((w) => w.date === todayStr);
  const todayWorkoutMinutes = todayWorkouts.reduce((acc, curr) => acc + (curr.duration || 0), 0);

  const todayJournalEntry = journalEntries.find((j) => j.date === todayStr);

  // Step 5: Streaks calculation across all real activities
  const habitDates = habits.flatMap((h) => h.completionDates || []);
  const taskDates = tasks.filter((t) => t.completed && t.completedAt).map((t) => t.completedAt!.slice(0, 10));
  const studyDates = studySessions.map((s) => s.date);
  const codingDates = codingProblems.map((p) => p.dateSolved);
  const workoutDates = workouts.map((w) => w.date);
  const journalDates = journalEntries.map((j) => j.date);

  const allActivityDates = [
    ...habitDates,
    ...taskDates,
    ...studyDates,
    ...codingDates,
    ...workoutDates,
    ...journalDates,
  ].filter(Boolean);

  const freezeDates = streakFreezes.map((f) => f.usedDate);
  const overallStreakCalc = calculateStreak(allActivityDates, freezeDates, userTimezone);
  const calculatedOverallStreak = overallStreakCalc.currentStreak;
  const calculatedLongestStreak = overallStreakCalc.longestStreak;

  const habitStreak = calculateStreak(habitDates, [], userTimezone).currentStreak;
  const studyStreak = calculateStreak(studyDates, [], userTimezone).currentStreak;
  const codingStreak = calculateStreak(codingDates, [], userTimezone).currentStreak;
  const fitnessStreak = calculateStreak(workoutDates, [], userTimezone).currentStreak;
  const taskStreak = calculateStreak(taskDates, [], userTimezone).currentStreak;

  // Step 5: Authoritative XP & Level derived strictly from verified event ledger
  const totalEarnedXpFromEvents = xpEvents.reduce((acc, ev) => acc + (ev.xp || 0), 0);
  const totalXp = totalEarnedXpFromEvents;
  const currentLevelInfo = calculateLevel(totalXp);

  // Step 5: Streak Freezes available
  const streakFreezesAvailable = Math.max(0, 2 - streakFreezes.length);

  // Step 5: Today's Daily Score
  const todayScoreBreakdown = calculateDailyScore({
    habitsCompleted: todayHabitsCompleted,
    habitsTotal: todayHabitsTotal,
    tasksCompleted: todayTasksCompleted,
    tasksTotal: todayTasksTotal,
    studyMinutes: todayStudyMinutes,
    codingProblems: todayCodingProblemsCount,
    workoutMinutes: todayWorkoutMinutes,
    journalCompleted: Boolean(todayJournalEntry),
  });

  // Function to calculate DayAuditStats for any date
  const getDayAuditStats = (dateStr: string): DayAuditStats => {
    const startStr = (profile?.startDate || ARC_CONFIG.startDate).slice(0, 10);
    const dayDiff = calculateCalendarDayDifference(startStr, dateStr) + 1;

    const dHabitsTotal = activeHabits.length;
    const dHabitsCompleted = habits.filter((h) => h.completionDates?.includes(dateStr)).length;

    const dTasksCompleted = tasks.filter(
      (t) => t.completed && t.completedAt && t.completedAt.startsWith(dateStr)
    ).length;
    const dTasksTotal = tasks.filter((t) => t.dueDate === dateStr).length || dTasksCompleted;

    const dStudyMinutes = studySessions
      .filter((s) => s.date === dateStr)
      .reduce((acc, s) => acc + (s.duration || 0), 0);

    const dCodingProblems = codingProblems.filter((p) => p.dateSolved === dateStr).length;
    const dWorkoutMinutes = workouts
      .filter((w) => w.date === dateStr)
      .reduce((acc, w) => acc + (w.duration || 0), 0);

    const dJournalCompleted = journalEntries.some((j) => j.date === dateStr);

    const scoreBreakdown = calculateDailyScore({
      habitsCompleted: dHabitsCompleted,
      habitsTotal: dHabitsTotal,
      tasksCompleted: dTasksCompleted,
      tasksTotal: dTasksTotal,
      studyMinutes: dStudyMinutes,
      codingProblems: dCodingProblems,
      workoutMinutes: dWorkoutMinutes,
      journalCompleted: dJournalCompleted,
    });

    const xpEarned = xpEvents
      .filter((e) => e.date === dateStr)
      .reduce((acc, e) => acc + (e.xp || 0), 0);

    return {
      date: dateStr,
      dayNumber: dayDiff > 0 && dayDiff <= 90 ? dayDiff : undefined,
      habitsCompleted: dHabitsCompleted,
      habitsTotal: dHabitsTotal,
      tasksCompleted: dTasksCompleted,
      tasksTotal: dTasksTotal,
      studyMinutes: dStudyMinutes,
      codingProblems: dCodingProblems,
      workoutMinutes: dWorkoutMinutes,
      journalCompleted: dJournalCompleted,
      score: scoreBreakdown.totalScore,
      status: scoreBreakdown.status,
      xpEarned,
    };
  };

  // Step 5: Award XP handler
  const awardUserXp = async (
    type: XpEventType,
    sourceId: string,
    title: string,
    xp: number,
    date?: string
  ) => {
    if (!firebaseUser) return { awarded: false, xp: 0 };
    try {
      const res = await awardXp(firebaseUser.uid, {
        type,
        sourceId,
        title,
        xp,
        date: date || getTodayDateString(),
      });

      if (res.awarded) {
        showToast(`⚡ +${res.xp} XP: ${title}`, 'success');
        if (refreshProfile) refreshProfile();
      }
      return res;
    } catch (err) {
      console.warn('Failed to award user XP:', err);
      return { awarded: false, xp: 0 };
    }
  };

  // Step 5: Use Streak Freeze handler
  const useStreakFreeze = async (dateStr: string) => {
    if (!firebaseUser) return;
    await recordStreakFreeze(firebaseUser.uid, dateStr);
    if (refreshProfile) refreshProfile();
  };

  // Step 5: Level-up modal handler
  const closeLevelUpModal = async (): Promise<{ success: boolean; error?: string }> => {
    console.log('[closeLevelUpModal] Triggered. User UID:', firebaseUser?.uid, 'newLevelUnlocked:', newLevelUnlocked);
    if (!firebaseUser || !newLevelUnlocked) {
      console.log('[closeLevelUpModal] No authenticated user or pending level. Dismissing modal.');
      setIsLevelUpModalOpen(false);
      setNewLevelUnlocked(null);
      return { success: true };
    }

    const levelToAck = newLevelUnlocked;
    try {
      console.log(`[closeLevelUpModal] Beginning Firestore acknowledgeLevelUp for user ${firebaseUser.uid} -> Level ${levelToAck}`);
      await acknowledgeLevelUp(firebaseUser.uid, levelToAck, {
        name: profile?.name,
        email: profile?.email || firebaseUser.email || '',
      });
      console.log(`[closeLevelUpModal] acknowledgeLevelUp write confirmed for Level ${levelToAck}`);

      // Optimistically update profile state to avoid re-triggering modal
      if (profile) {
        profile.highestAcknowledgedLevel = Math.max(
          profile.highestAcknowledgedLevel ?? 1,
          levelToAck
        );
      }

      // Close modal and clear level before refreshing profile to ensure immediate, crisp UI feedback
      setIsLevelUpModalOpen(false);
      setNewLevelUnlocked(null);

      if (refreshProfile) {
        console.log('[closeLevelUpModal] Triggering background profile refresh...');
        refreshProfile().catch((err) => console.warn('[closeLevelUpModal] Profile refresh warn:', err));
      }

      showToast(`⚡ Ascension Confirmed: Level ${levelToAck} Ascended!`, 'success');
      return { success: true };
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Failed to claim ascension';
      console.error('[closeLevelUpModal] Failed to claim ascension in Firestore:', err);
      showToast(`Failed to claim ascension: ${errMsg}`, 'error');
      // Keep modal open on failure as required
      return { success: false, error: errMsg };
    }
  };

  // Step 5: Level-up auto-detection
  useEffect(() => {
    if (!firebaseUser) return;
    const highestAck = (profile as any)?.highestAcknowledgedLevel ?? 1;
    if (currentLevelInfo.level > highestAck && !isLevelUpModalOpen) {
      setNewLevelUnlocked(currentLevelInfo.level);
      setIsLevelUpModalOpen(true);
    }
  }, [firebaseUser, currentLevelInfo.level, profile?.highestAcknowledgedLevel, isLevelUpModalOpen]);

  // Step 5: Auto-evaluate achievements and unlock without duplicate awards
  useEffect(() => {
    if (!firebaseUser || isLoadingHabits || isLoadingStudy || isLoadingCoding) return;

    const totalHabitsCount = habits.reduce((acc, h) => acc + (h.completionDates?.length || 0), 0);
    const totalStudyHoursCount = Math.floor(studySessions.reduce((acc, s) => acc + (s.duration || 0), 0) / 60);
    const totalGoalsDoneCount = goals.filter((g) => g.status === 'Completed').length;
    const bestStreakCount = calculatedLongestStreak;

    ACHIEVEMENTS_LIST.forEach((ach) => {
      let progress = 0;
      switch (ach.key) {
        case 'first_step': progress = totalHabitsCount >= 1 ? 1 : 0; break;
        case '7_day_warrior': progress = Math.min(7, bestStreakCount); break;
        case '30_day_discipline': progress = Math.min(30, bestStreakCount); break;
        case 'coding_starter': progress = Math.min(10, codingProblems.length); break;
        case 'code_machine': progress = Math.min(100, codingProblems.length); break;
        case 'study_mode': progress = Math.min(10, totalStudyHoursCount); break;
        case 'deep_focus': progress = Math.min(50, totalStudyHoursCount); break;
        case 'fitness_started': progress = Math.min(5, workouts.length); break;
        case 'iron_body': progress = Math.min(30, workouts.length); break;
        case 'consistency': progress = Math.min(100, totalHabitsCount); break;
        case 'first_goal': progress = Math.min(1, totalGoalsDoneCount); break;
        case 'journaler': progress = Math.min(10, journalEntries.length); break;
      }

      const existing = userAchievements.find((u) => u.achievementKey === ach.key);
      const isNowUnlocked = progress >= ach.target;
      const wasMarkedUnlocked = Boolean(existing?.unlockedAt);

      if (isNowUnlocked && !wasMarkedUnlocked) {
        saveUserAchievement(firebaseUser.uid, ach.key, progress, true).catch(() => {});
        awardUserXp('task', `ach_${ach.key}`, `Unlocked Achievement: ${ach.name}`, ach.xpReward).catch(() => {});
        showToast(`🏆 Achievement Unlocked: ${ach.name}! (+${ach.xpReward} XP)`, 'success');
      } else if (!isNowUnlocked && wasMarkedUnlocked) {
        // Automatically rectify false unlock from legacy seed bugs
        saveUserAchievement(firebaseUser.uid, ach.key, progress, false).catch(() => {});
      } else if (!existing || existing.progress !== progress) {
        saveUserAchievement(
          firebaseUser.uid,
          ach.key,
          progress,
          isNowUnlocked,
          isNowUnlocked ? existing?.unlockedAt : undefined
        ).catch(() => {});
      }
    });
  }, [
    firebaseUser,
    habits,
    studySessions,
    codingProblems,
    workouts,
    journalEntries,
    goals,
    calculatedLongestStreak,
    userAchievements,
    isLoadingHabits,
    isLoadingStudy,
    isLoadingCoding,
  ]);

  // Auto-heal legacy corrupted defaults if user has 0 stored activities
  useEffect(() => {
    if (!firebaseUser || !profile || isLoadingHabits || isLoadingStudy || isLoadingCoding) return;
    if (
      allActivityDates.length === 0 &&
      (profile.streak === 12 || profile.xp === 2450 || profile.studyMinutesToday === 165)
    ) {
      console.log('[ArcData] Auto-healing legacy demo defaults to clean 0 baseline in Firestore for UID:', firebaseUser.uid);
      updateUserProfile(firebaseUser.uid, {
        streak: 0,
        longestStreak: 0,
        xp: 0,
        habitsCompletedToday: 0,
        habitsTotalToday: activeHabits.length,
        tasksCompletedToday: 0,
        tasksTotalToday: todayTasks.length,
        studyMinutesToday: 0,
        codingProblemsToday: 0,
        highestAcknowledgedLevel: 1,
      }).catch((e: unknown) => console.warn('[ArcData] Auto-heal note:', e));
    }
  }, [firebaseUser, profile, allActivityDates.length, isLoadingHabits, isLoadingStudy, isLoadingCoding]);

  // Challenge Lifecycle & Integrity Methods
  const startFreshChallenge = async (startDateInput?: string): Promise<{ success: boolean; message?: string }> => {
    if (!firebaseUser) return { success: false, message: 'Not authenticated' };
    const tz = profile?.timezone || getUserDefaultTimezone();
    const startDate = (startDateInput || getTodayDateString(tz)).slice(0, 10);
    const endDate = addCalendarDays(startDate, 89);

    try {
      await updateUserProfile(firebaseUser.uid, {
        startDate,
        endDate,
        timezone: tz,
        streak: 0,
        longestStreak: 0,
        habitsCompletedToday: 0,
        habitsTotalToday: activeHabits.length,
        tasksCompletedToday: 0,
        tasksTotalToday: todayTasks.length,
        studyMinutesToday: 0,
        codingProblemsToday: 0,
        xp: totalEarnedXpFromEvents,
        highestAcknowledgedLevel: 1,
      });

      if (refreshProfile) await refreshProfile();
      showToast(`Challenge timeline initialized to Day 1: ${startDate} (90 Days)`, 'success');
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Failed to start challenge';
      showToast(`Initialization failed: ${msg}`, 'error');
      return { success: false, message: msg };
    }
  };

  const reconcileChallengeData = async (): Promise<{ success: boolean; message?: string }> => {
    if (!firebaseUser) return { success: false, message: 'Not authenticated' };
    try {
      const tz = profile?.timezone || getUserDefaultTimezone();
      await updateUserProfile(firebaseUser.uid, {
        streak: calculatedOverallStreak,
        longestStreak: calculatedLongestStreak,
        xp: totalEarnedXpFromEvents,
        timezone: tz,
        habitsCompletedToday: todayHabitsCompleted,
        habitsTotalToday: todayHabitsTotal,
        tasksCompletedToday: todayTasksCompleted,
        tasksTotalToday: todayTasksTotal,
        studyMinutesToday: todayStudyMinutes,
        codingProblemsToday: todayCodingProblemsCount,
      });

      if (refreshProfile) await refreshProfile();
      showToast('Challenge records successfully audited & reconciled', 'success');
      return { success: true };
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Reconciliation failed';
      showToast(`Reconciliation failed: ${msg}`, 'error');
      return { success: false, message: msg };
    }
  };

  // Modals Handlers - Step 3
  const openAddHabit = () => {
    setEditingHabit(null);
    setIsHabitModalOpen(true);
  };
  const openEditHabit = (habit: Habit) => {
    setEditingHabit(habit);
    setIsHabitModalOpen(true);
  };
  const closeHabitModal = () => {
    setEditingHabit(null);
    setIsHabitModalOpen(false);
  };

  const openAddGoal = () => {
    setEditingGoal(null);
    setIsGoalModalOpen(true);
  };
  const openEditGoal = (goal: Goal) => {
    setEditingGoal(goal);
    setIsGoalModalOpen(true);
  };
  const closeGoalModal = () => {
    setEditingGoal(null);
    setIsGoalModalOpen(false);
  };

  const openAddTask = (preselectedGoalId?: string) => {
    setEditingTask(preselectedGoalId ? ({ goalId: preselectedGoalId } as Task) : null);
    setIsTaskModalOpen(true);
  };
  const openEditTask = (task: Task) => {
    setEditingTask(task);
    setIsTaskModalOpen(true);
  };
  const closeTaskModal = () => {
    setEditingTask(null);
    setIsTaskModalOpen(false);
  };

  // Step 4 Modal Handlers
  const openAddStudySession = (initialDuration?: number, initialSubject?: string) => {
    setStudyLogInitialData({
      duration: initialDuration || Math.max(1, Math.round(timerSecondsElapsed / 60)) || 25,
      subjectName: initialSubject || timerSubject || 'Machine Learning',
    });
    setIsStudyLogModalOpen(true);
  };
  const closeStudyLogModal = () => {
    setStudyLogInitialData(null);
    setIsStudyLogModalOpen(false);
  };

  const openAddCodingProblem = () => {
    setEditingCodingProblem(null);
    setIsCodingModalOpen(true);
  };
  const openEditCodingProblem = (p: CodingProblem) => {
    setEditingCodingProblem(p);
    setIsCodingModalOpen(true);
  };
  const closeCodingModal = () => {
    setEditingCodingProblem(null);
    setIsCodingModalOpen(false);
  };

  const openAddWorkout = (preset: WorkoutType = 'Strength') => {
    setEditingWorkout(null);
    setInitialWorkoutType(preset);
    setIsWorkoutModalOpen(true);
  };
  const openEditWorkout = (w: Workout) => {
    setEditingWorkout(w);
    setInitialWorkoutType(w.type);
    setIsWorkoutModalOpen(true);
  };
  const closeWorkoutModal = () => {
    setEditingWorkout(null);
    setIsWorkoutModalOpen(false);
  };

  const openJournalEditor = (entry?: JournalEntry) => {
    setEditingJournalEntry(entry || null);
    setIsJournalModalOpen(true);
  };
  const closeJournalModal = () => {
    setEditingJournalEntry(null);
    setIsJournalModalOpen(false);
  };

  // Step 5 Modal Handlers
  const openStreakFreezeModal = () => setIsStreakFreezeModalOpen(true);
  const closeStreakFreezeModal = () => setIsStreakFreezeModalOpen(false);

  return (
    <ArcDataContext.Provider
      value={{
        habits,
        goals,
        tasks,
        isLoadingHabits,
        isLoadingGoals,
        isLoadingTasks,

        studySessions,
        subjects,
        codingProblems,
        workouts,
        journalEntries,
        isLoadingStudy,
        isLoadingCoding,
        isLoadingFitness,
        isLoadingJournal,

        xpEvents,
        streakFreezes,
        userAchievements,
        streakFreezesAvailable,

        calendarReminders,
        isLoadingReminders,

        error,

        todayHabitsCompleted,
        todayHabitsTotal,
        todayTasksCompleted,
        todayTasksTotal,
        activeGoalsCount,
        completedGoalsCount,

        todayStudyMinutes,
        todayCodingProblemsCount,
        todayWorkoutMinutes,
        todayJournalEntry,

        overallStreak: calculatedOverallStreak,
        longestStreak: calculatedLongestStreak,
        currentStreak: calculatedOverallStreak,
        habitStreak,
        studyStreak,
        codingStreak,
        fitnessStreak,
        taskStreak,

        totalXp,
        currentLevelInfo,
        todayScoreBreakdown,
        awardUserXp,
        useStreakFreeze,
        getDayAuditStats,

        isTimerRunning,
        timerMode,
        timerSubject,
        timerTargetMinutes,
        timerSecondsElapsed,
        timerSecondsRemaining,
        startTimer,
        pauseTimer,
        resetTimer,
        setTimerTargetMinutes,
        setTimerMode,
        setTimerSubject,
        alarmSound,
        setAlarmSound,
        isAlarmRinging,
        dismissAlarm,
        testAlarm,

        isHabitModalOpen,
        editingHabit,
        openAddHabit,
        openEditHabit,
        closeHabitModal,

        isGoalModalOpen,
        editingGoal,
        openAddGoal,
        openEditGoal,
        closeGoalModal,

        isTaskModalOpen,
        editingTask,
        openAddTask,
        openEditTask,
        closeTaskModal,

        isStudyLogModalOpen,
        studyLogInitialData,
        openAddStudySession,
        closeStudyLogModal,

        isCodingModalOpen,
        editingCodingProblem,
        openAddCodingProblem,
        openEditCodingProblem,
        closeCodingModal,

        isWorkoutModalOpen,
        editingWorkout,
        initialWorkoutType,
        openAddWorkout,
        openEditWorkout,
        closeWorkoutModal,

        isJournalModalOpen,
        editingJournalEntry,
        openJournalEditor,
        closeJournalModal,

        isStreakFreezeModalOpen,
        openStreakFreezeModal,
        closeStreakFreezeModal,

        isLevelUpModalOpen,
        newLevelUnlocked,
        closeLevelUpModal,

        challengeMetrics,
        startFreshChallenge,
        reconcileChallengeData,

        toasts,
        showToast,
        dismissToast,
      }}
    >
      {children}
    </ArcDataContext.Provider>
  );
};

export const useArcData = () => {
  const context = useContext(ArcDataContext);
  if (!context) {
    throw new Error('useArcData must be used within an ArcDataProvider');
  }
  return context;
};
