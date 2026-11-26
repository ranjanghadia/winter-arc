import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { ACHIEVEMENTS_LIST } from '../../config/scoringConfig';
import {
  Trophy,
  Footprints,
  Flame,
  Shield,
  Code2,
  Cpu,
  BookOpen,
  GraduationCap,
  Dumbbell,
  Activity,
  CheckCircle2,
  Target,
  PenTool,
  Lock,
  Check,
} from 'lucide-react';

const ICON_MAP: Record<string, React.FC<{ className?: string }>> = {
  Footprints,
  Flame,
  Shield,
  Code2,
  Cpu,
  BookOpen,
  GraduationCap,
  Dumbbell,
  Activity,
  CheckCircle2,
  Target,
  PenTool,
  Trophy,
};

export const AchievementsList: React.FC = () => {
  const {
    habits,
    studySessions,
    codingProblems,
    workouts,
    journalEntries,
    goals,
    overallStreak,
    longestStreak,
    userAchievements,
  } = useArcData();

  const [categoryFilter, setCategoryFilter] = useState<string>('all');

  // Compute live progress for all achievements
  const totalHabitsCompleted = habits.reduce(
    (acc, h) => acc + (h.completionDates?.length || 0),
    0
  );
  const totalStudyHours = Math.floor(
    studySessions.reduce((acc, s) => acc + (s.duration || 0), 0) / 60
  );
  const totalGoalsCompleted = goals.filter((g) => g.status === 'Completed').length;
  const bestStreak = Math.max(overallStreak, longestStreak);

  const getProgress = (achKey: string): number => {
    switch (achKey) {
      case 'first_step':
        return totalHabitsCompleted >= 1 ? 1 : 0;
      case '7_day_warrior':
        return Math.min(7, bestStreak);
      case '30_day_discipline':
        return Math.min(30, bestStreak);
      case 'coding_starter':
        return Math.min(10, codingProblems.length);
      case 'code_machine':
        return Math.min(100, codingProblems.length);
      case 'study_mode':
        return Math.min(10, totalStudyHours);
      case 'deep_focus':
        return Math.min(50, totalStudyHours);
      case 'fitness_started':
        return Math.min(5, workouts.length);
      case 'iron_body':
        return Math.min(30, workouts.length);
      case 'consistency':
        return Math.min(100, totalHabitsCompleted);
      case 'first_goal':
        return Math.min(1, totalGoalsCompleted);
      case 'journaler':
        return Math.min(10, journalEntries.length);
      default:
        return 0;
    }
  };

  const unlockedCount = ACHIEVEMENTS_LIST.filter((ach) => {
    const p = getProgress(ach.key);
    return p >= ach.target;
  }).length;

  const filteredAchievements = categoryFilter === 'all'
    ? ACHIEVEMENTS_LIST
    : ACHIEVEMENTS_LIST.filter((ach) => ach.category === categoryFilter);

  return (
    <GlassCard className="p-5 sm:p-7 border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Trophy className="w-4 h-4 text-amber-400" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
              Crucible Achievements ({unlockedCount} / {ACHIEVEMENTS_LIST.length} Unlocked)
            </h3>
            <span className="text-xs text-slate-400 font-mono-nums">
              Milestones etched into permanent victory
            </span>
          </div>
        </div>

        {/* Filter categories */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          {[
            { key: 'all', label: 'All' },
            { key: 'streaks', label: 'Streaks' },
            { key: 'coding', label: 'Coding' },
            { key: 'study', label: 'Study' },
            { key: 'fitness', label: 'Fitness' },
            { key: 'habits', label: 'Habits' },
          ].map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setCategoryFilter(cat.key)}
              className={`min-h-[44px] px-3.5 py-1 rounded-xl text-xs font-mono-nums font-bold border transition-all ${
                categoryFilter === cat.key
                  ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                  : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* Achievements Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 pt-5">
        {filteredAchievements.map((ach) => {
          const Icon = ICON_MAP[ach.iconName] || Trophy;
          const currentProgress = getProgress(ach.key);
          const isUnlocked = currentProgress >= ach.target;
          const progressPercent = Math.min(100, Math.round((currentProgress / ach.target) * 100));

          return (
            <div
              key={ach.key}
              className={`p-4 rounded-xl border transition-all flex flex-col justify-between gap-3 ${
                isUnlocked
                  ? 'bg-slate-950/90 border-cyan-500/40 shadow-[0_0_15px_rgba(34,211,238,0.1)]'
                  : 'bg-slate-950/60 border-slate-850 opacity-80'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 border ${
                      isUnlocked
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_10px_rgba(34,211,238,0.3)]'
                        : 'bg-slate-900 text-slate-500 border-slate-800'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-white tracking-tight">
                      {ach.name}
                    </h4>
                    <p className="text-xs text-slate-400 leading-tight mt-0.5">
                      {ach.description}
                    </p>
                  </div>
                </div>

                <span className="text-[10px] font-mono-nums font-bold px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 shrink-0">
                  +{ach.xpReward} XP
                </span>
              </div>

              {/* Progress & Badge */}
              <div className="space-y-1.5 pt-1">
                <div className="flex items-center justify-between text-[11px] font-mono-nums">
                  <span className="text-slate-400">
                    {currentProgress} / {ach.target} {ach.unit}
                  </span>
                  {isUnlocked ? (
                    <span className="text-emerald-400 font-bold flex items-center gap-1">
                      <Check className="w-3.5 h-3.5" />
                      <span>UNLOCKED</span>
                    </span>
                  ) : (
                    <span className="text-slate-400 flex items-center gap-1">
                      <Lock className="w-3 h-3" />
                      <span>LOCKED</span>
                    </span>
                  )}
                </div>

                <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-700 ${
                      isUnlocked ? 'bg-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.5)]' : 'bg-slate-700'
                    }`}
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};
