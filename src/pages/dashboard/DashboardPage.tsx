import React from 'react';
import { ArcProgressCard } from '../../components/dashboard/ArcProgressCard';
import { MetricCard } from '../../components/dashboard/MetricCard';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { GlassCard } from '../../components/GlassCard';
import { HabitCard } from '../../components/habits/HabitCard';
import { TaskItem } from '../../components/tasks/TaskItem';
import { ACHIEVEMENTS_LIST } from '../../config/scoringConfig';
import { getTodaysGitaShloka } from '../../data/dailyBriefData';
import {
  Flame,
  CheckSquare,
  Target,
  ArrowRight,
  TrendingUp,
  Plus,
  CheckCircle2,
  Sparkles,
  BookOpen,
  Code2,
  Dumbbell,
  PenTool,
  Zap,
  Trophy,
  Calendar,
  Activity,
  Award,
  Headphones,
} from 'lucide-react';
import { Link } from 'react-router-dom';

export const DashboardPage: React.FC = () => {
  const { profile } = useAuth();
  const {
    habits,
    tasks,
    todayHabitsCompleted,
    todayHabitsTotal,
    todayTasksCompleted,
    todayTasksTotal,
    activeGoalsCount,
    completedGoalsCount,
    overallStreak,
    todayStudyMinutes,
    todayCodingProblemsCount,
    todayWorkoutMinutes,
    todayJournalEntry,
    journalEntries,
    totalXp,
    longestStreak,
    currentLevelInfo,
    todayScoreBreakdown,
    codingProblems,
    studySessions,
    workouts,
    goals,
    openAddHabit,
    openAddGoal,
    openAddTask,
    openAddStudySession,
    openAddCodingProblem,
    openAddWorkout,
  } = useArcData();

  const habitsProgress = todayHabitsTotal > 0 ? (todayHabitsCompleted / todayHabitsTotal) * 100 : 0;
  const tasksProgress = todayTasksTotal > 0 ? (todayTasksCompleted / todayTasksTotal) * 100 : 0;

  const studyHours = Math.floor(todayStudyMinutes / 60);
  const studyMins = todayStudyMinutes % 60;
  const studyProgress = Math.min(100, Math.round((todayStudyMinutes / 240) * 100));
  const codingProgress = Math.min(100, Math.round((todayCodingProblemsCount / 3) * 100));

  // Determine next achievement in progress
  const totalHabitsCompleted = habits.reduce((acc, h) => acc + (h.completionDates?.length || 0), 0);
  const totalStudyHoursCount = Math.floor(studySessions.reduce((acc, s) => acc + (s.duration || 0), 0) / 60);

  const achievementsWithProgress = ACHIEVEMENTS_LIST.map((ach) => {
    let progress = 0;
    const bestStreak = Math.max(overallStreak, longestStreak);
    switch (ach.key) {
      case 'first_step': progress = totalHabitsCompleted >= 1 ? 1 : 0; break;
      case '7_day_warrior': progress = Math.min(7, bestStreak); break;
      case '30_day_discipline': progress = Math.min(30, bestStreak); break;
      case 'coding_starter': progress = Math.min(10, codingProblems.length); break;
      case 'code_machine': progress = Math.min(100, codingProblems.length); break;
      case 'study_mode': progress = Math.min(10, totalStudyHoursCount); break;
      case 'deep_focus': progress = Math.min(50, totalStudyHoursCount); break;
      case 'fitness_started': progress = Math.min(5, workouts.length); break;
      case 'iron_body': progress = Math.min(30, workouts.length); break;
      case 'consistency': progress = Math.min(100, totalHabitsCompleted); break;
      case 'first_goal': progress = Math.min(1, goals.filter((g) => g.status === 'Completed').length); break;
      case 'journaler': progress = Math.min(10, journalEntries.length); break;
      default: progress = 0;
    }
    const percent = Math.round((progress / ach.target) * 100);
    return { ...ach, progress, percent, isLocked: progress < ach.target };
  });

  const nextAchievement =
    achievementsWithProgress.find((ach) => ach.isLocked) || achievementsWithProgress[0];

  // Dynamic Personalized Summary
  const habitSummary = `${todayHabitsCompleted} of ${todayHabitsTotal} habits`;
  const studySummary = studyHours > 0 || studyMins > 0 ? `${studyHours}h ${studyMins}m` : '0m';
  const workoutSummary = todayWorkoutMinutes > 0 ? `${todayWorkoutMinutes}-minute workout` : 'no workout yet';

  let momentumPhrase = "“You're building momentum. Keep going.”";
  if (todayScoreBreakdown.totalScore >= 80) {
    momentumPhrase = "“Apex output locked today. Unstoppable standard maintained.”";
  } else if (todayScoreBreakdown.totalScore < 30) {
    momentumPhrase = "“The day is not over. Execute your non-negotiables before sleep.”";
  }

  // Active habits list for quick inline completion
  const displayedHabits = habits.slice(0, 4);
  const pendingTasks = tasks.filter((t) => !t.completed).slice(0, 4);

  return (
    <div className="space-y-8 pb-12">
      {/* 1. Quick Actions Bar */}
      <GlassCard className="p-4 sm:p-5 border-cyan-500/20 bg-[#091326]/60">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold">
              Rapid Crucible Actions
            </span>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 sm:gap-2.5 w-full sm:w-auto">
            <button
              onClick={openAddHabit}
              className="min-h-[44px] h-11 px-3 rounded-xl bg-slate-900 hover:bg-cyan-500/10 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400 stroke-[3]" />
              <span>Habit</span>
            </button>

            <button
              onClick={() => openAddTask()}
              className="min-h-[44px] h-11 px-3 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(34,211,238,0.4)]"
            >
              <Plus className="w-3.5 h-3.5 stroke-[3]" />
              <span>Task</span>
            </button>

            <button
              onClick={openAddGoal}
              className="min-h-[44px] h-11 px-3 rounded-xl bg-slate-900 hover:bg-cyan-500/10 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Plus className="w-3.5 h-3.5 text-cyan-400 stroke-[3]" />
              <span>Goal</span>
            </button>

            <button
              onClick={() => openAddStudySession()}
              className="min-h-[44px] h-11 px-3 rounded-xl bg-slate-900 hover:bg-cyan-500/10 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <BookOpen className="w-3.5 h-3.5 text-cyan-400" />
              <span>Study</span>
            </button>

            <button
              onClick={openAddCodingProblem}
              className="min-h-[44px] h-11 px-3 rounded-xl bg-slate-900 hover:bg-cyan-500/10 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Code2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Code</span>
            </button>

            <button
              onClick={() => openAddWorkout('Strength')}
              className="min-h-[44px] h-11 px-3 rounded-xl bg-slate-900 hover:bg-cyan-500/10 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-sm"
            >
              <Dumbbell className="w-3.5 h-3.5 text-cyan-400" />
              <span>Workout</span>
            </button>
          </div>
        </div>
      </GlassCard>

      {/* 1.5 Daily Gita Shloka + IT News + Scholarships + Earn Brief Banner */}
      {(() => {
        const { shloka } = getTodaysGitaShloka();
        return (
          <GlassCard className="p-4 sm:p-5 border-amber-500/25 bg-gradient-to-r from-[#141122]/90 via-[#091326]/90 to-[#09182b]/90">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1 flex-1 min-w-0">
                <div className="flex items-center gap-2 text-[11px] font-mono-nums uppercase tracking-wider text-amber-300 font-bold">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span>Today&apos;s Gita ({shloka.chapter}.{shloka.verse}) + Daily IT, Scholarships &amp; Earn Radar</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-200 line-clamp-2">
                  {shloka.hinglishMeaning}
                </p>
              </div>
              <Link
                to="/daily-brief"
                className="px-4 py-2.5 rounded-xl bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-200 text-xs font-extrabold flex items-center justify-center gap-2 shrink-0 transition-all"
              >
                <Headphones className="w-4 h-4 text-cyan-300" />
                <span>Open Daily Brief &amp; Audio</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </GlassCard>
        );
      })()}

      {/* 2. Step 5 Upgrade: Level, Daily Score & Next Achievement Summary Ribbon */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Current Level */}
        <Link to="/progress" className="group">
          <GlassCard className="p-4 border-cyan-500/20 group-hover:border-cyan-400/50 transition-all flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono-nums uppercase text-slate-400 font-bold flex items-center gap-1">
                <Zap className="w-3.5 h-3.5 text-cyan-400" />
                <span>Current Spartan Level</span>
              </span>
              <div className="text-sm font-extrabold text-white">
                LEVEL {currentLevelInfo.level} — <span className="text-cyan-300">{currentLevelInfo.title}</span>
              </div>
              <div className="text-[11px] font-mono-nums text-slate-400">
                {totalXp.toLocaleString()} XP · {currentLevelInfo.progressPercent}% to Lv. {currentLevelInfo.level + 1}
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
          </GlassCard>
        </Link>

        {/* Today's Score */}
        <Link to="/progress" className="group">
          <GlassCard className="p-4 border-slate-800 group-hover:border-cyan-400/50 transition-all flex items-center justify-between">
            <div className="space-y-1">
              <span className="text-[10px] font-mono-nums uppercase text-slate-400 font-bold flex items-center gap-1">
                <Activity className="w-3.5 h-3.5 text-cyan-400" />
                <span>Today's Execution Score</span>
              </span>
              <div className="text-xl font-black font-mono-nums text-white flex items-center gap-2">
                <span>{todayScoreBreakdown.totalScore} / 100</span>
                <span className="text-[10px] font-mono-nums px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                  {todayScoreBreakdown.status}
                </span>
              </div>
              <div className="text-[11px] font-mono-nums text-slate-400">
                Habits, tasks, study, & training audited
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
          </GlassCard>
        </Link>

        {/* Next Achievement */}
        <Link to="/progress" className="group">
          <GlassCard className="p-4 border-slate-800 group-hover:border-cyan-400/50 transition-all flex items-center justify-between">
            <div className="space-y-1 min-w-0">
              <span className="text-[10px] font-mono-nums uppercase text-slate-400 font-bold flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>Next Crucible Achievement</span>
              </span>
              <div className="text-sm font-bold text-white truncate">
                {nextAchievement.name}
              </div>
              <div className="text-[11px] font-mono-nums text-slate-400">
                {nextAchievement.progress} / {nextAchievement.target} {nextAchievement.unit} ({nextAchievement.percent}%)
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors shrink-0 ml-2" />
          </GlassCard>
        </Link>
      </div>

      {/* 3. Personalized Daily Summary (TODAY'S ARC) */}
      <GlassCard className="p-5 sm:p-6 border-cyan-500/30 bg-[#081124]/90 relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <div className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <span className="text-xs font-mono-nums uppercase tracking-widest text-cyan-300 font-extrabold">
                TODAY'S ARC AUDIT
              </span>
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed max-w-2xl">
              You completed <strong className="text-white font-bold">{habitSummary}</strong>, studied for <strong className="text-white font-bold">{studySummary}</strong>, solved <strong className="text-white font-bold">{todayCodingProblemsCount} coding problem{todayCodingProblemsCount === 1 ? '' : 's'}</strong>, and completed a <strong className="text-white font-bold">{workoutSummary}</strong>.
            </p>
            <div className="text-xs sm:text-sm font-semibold text-cyan-400 italic">
              {momentumPhrase}
            </div>
          </div>

          <div className="flex sm:flex-col gap-2 shrink-0">
            <Link
              to="/calendar"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-slate-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Calendar className="w-4 h-4 text-cyan-400" />
              <span>Full Calendar</span>
            </Link>
            <Link
              to="/progress"
              className="min-h-[44px] px-4 py-2 rounded-xl bg-cyan-500/15 border border-cyan-500/40 text-xs font-bold text-cyan-300 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <TrendingUp className="w-4 h-4" />
              <span>All Analytics</span>
            </Link>
          </div>
        </div>
      </GlassCard>

      {/* 4. Large Winter Arc Progress Card */}
      <ArcProgressCard />

      {/* 5. Core Dashboard Cards Grid */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-slate-300 font-mono-nums">
              Real-Time Crucible Diagnostics
            </h3>
          </div>
          <span className="text-xs text-slate-500 font-mono-nums">
            Synchronized with Firestore
          </span>
        </div>

        {/* Responsive Grid: 1 col on mobile, 2 col on sm, 3 col on lg */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {/* Card 1: Streak */}
          <Link to="/habits">
            <MetricCard
              title="Current Streak"
              value={`🔥 ${overallStreak} days`}
              subtitle="Consecutive daily chain without zero-days"
              icon={<Flame className="w-5 h-5 text-amber-400" />}
              accentColor="amber"
              badge="Unbroken"
            />
          </Link>

          {/* Card 2: Today's Habits */}
          <Link to="/habits">
            <MetricCard
              title="Today's Habits"
              value={`${todayHabitsCompleted} / ${todayHabitsTotal}`}
              subtitle="Disciplines completed today"
              icon={<CheckSquare className="w-5 h-5 text-emerald-400" />}
              accentColor="emerald"
              progress={habitsProgress}
              badge={`${Math.round(habitsProgress)}% Completed`}
            />
          </Link>

          {/* Card 3: Today's Tasks */}
          <Link to="/tasks">
            <MetricCard
              title="Today's Tasks"
              value={`${todayTasksCompleted} / ${todayTasksTotal}`}
              subtitle="Action items executed"
              icon={<CheckCircle2 className="w-5 h-5 text-cyan-400" />}
              accentColor="cyan"
              progress={tasksProgress}
              badge={`${Math.round(tasksProgress)}% Done`}
            />
          </Link>

          {/* Card 4: Study */}
          <Link to="/study">
            <MetricCard
              title="Study"
              value={`${studyHours}h ${studyMins}m`}
              subtitle="Deep learning & technical rigor"
              icon={<BookOpen className="w-5 h-5 text-cyan-400" />}
              accentColor="cyan"
              progress={studyProgress}
              badge={`${studyProgress}% of 4h Target`}
            />
          </Link>

          {/* Card 5: Coding */}
          <Link to="/coding">
            <MetricCard
              title="Coding"
              value={`${todayCodingProblemsCount} problems`}
              subtitle="Algorithmic problem-solving"
              icon={<Code2 className="w-5 h-5 text-purple-400" />}
              accentColor="purple"
              progress={codingProgress}
              badge={`${todayCodingProblemsCount} / 3 Target`}
            />
          </Link>

          {/* Card 6: XP */}
          <Link to="/progress">
            <MetricCard
              title="Total XP"
              value={`${totalXp.toLocaleString()} XP`}
              subtitle={`Level ${currentLevelInfo.level} · ${currentLevelInfo.title}`}
              icon={<Sparkles className="w-5 h-5 text-cyan-400" />}
              accentColor="cyan"
              progress={currentLevelInfo.progressPercent}
              badge={`Lv. ${currentLevelInfo.level}`}
            />
          </Link>

          {/* Card 7: Fitness */}
          <Link to="/fitness">
            <MetricCard
              title="Physical Conditioning"
              value={`${todayWorkoutMinutes} mins`}
              subtitle="Compound lifts & sub-zero endurance"
              icon={<Dumbbell className="w-5 h-5 text-amber-400" />}
              accentColor="amber"
              badge={todayWorkoutMinutes > 0 ? 'Forged' : 'Pending'}
            />
          </Link>

          {/* Card 8: Active Goals */}
          <Link to="/goals">
            <MetricCard
              title="Active Goals"
              value={`${activeGoalsCount}`}
              subtitle="Major non-negotiable quarterly objectives"
              icon={<Target className="w-5 h-5 text-emerald-400" />}
              accentColor="emerald"
              badge="Crucible Targets"
            />
          </Link>

          {/* Card 9: Crucible Journal */}
          <Link to="/journal">
            <MetricCard
              title="Crucible Journal"
              value={todayJournalEntry ? 'Audit Logged' : 'Pending'}
              subtitle="Daily introspection & battle plan"
              icon={<PenTool className="w-5 h-5 text-cyan-400" />}
              accentColor="cyan"
              badge={todayJournalEntry ? 'Logged ✓' : 'Daily Audit'}
            />
          </Link>
        </div>
      </div>

      {/* 6. Live Habits & Tasks Direct Execution Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Habits Snapshot */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono-nums">
                Active Habits ({todayHabitsCompleted} / {todayHabitsTotal})
              </h4>
            </div>
            <Link
              to="/habits"
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono-nums"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {displayedHabits.length === 0 ? (
            <GlassCard className="p-6 text-center border-slate-800">
              <p className="text-xs text-slate-400 mb-3">No active habits tracked yet.</p>
              <button
                onClick={openAddHabit}
                className="text-xs font-bold text-cyan-400 hover:underline"
              >
                + Forge First Habit
              </button>
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {displayedHabits.map((habit) => (
                <HabitCard key={habit.id} habit={habit} />
              ))}
            </div>
          )}
        </div>

        {/* Tasks Snapshot */}
        <div className="space-y-4">
          <div className="flex items-center justify-between pb-1 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <CheckSquare className="w-4 h-4 text-cyan-400" />
              <h4 className="text-sm font-bold text-white uppercase tracking-wider font-mono-nums">
                Pending Action Items ({todayTasksCompleted} / {todayTasksTotal})
              </h4>
            </div>
            <Link
              to="/tasks"
              className="text-xs text-cyan-400 hover:text-cyan-300 flex items-center gap-1 font-mono-nums"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {pendingTasks.length === 0 ? (
            <GlassCard className="p-6 text-center border-slate-800">
              <p className="text-xs text-slate-400 mb-3">Queue is completely clear.</p>
              <button
                onClick={() => openAddTask()}
                className="text-xs font-bold text-cyan-400 hover:underline"
              >
                + Queue New Action Item
              </button>
            </GlassCard>
          ) : (
            <div className="space-y-3">
              {pendingTasks.map((task) => (
                <TaskItem key={task.id} task={task} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
