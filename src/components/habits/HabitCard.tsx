import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Habit } from '../../types/arc';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import {
  toggleHabitCompletion,
  deleteHabit,
  updateHabit,
} from '../../firebase/habitService';
import { getPast7Days, getTodayDateString } from '../../utils/dateUtils';
import {
  Flame,
  Dumbbell,
  Code2,
  BookOpen,
  Brain,
  Droplet,
  Sun,
  Moon,
  Target,
  Zap,
  Shield,
  Clock,
  MoreVertical,
  Check,
  Pause,
  Play,
  Trash2,
  Edit2,
  Sparkles,
} from 'lucide-react';

const ICON_MAP: Record<string, React.ComponentType<{ className?: string }>> = {
  Flame,
  Dumbbell,
  Code2,
  BookOpen,
  Brain,
  Droplet,
  Sun,
  Moon,
  Target,
  Zap,
  Shield,
  Clock,
};

export const HabitCard: React.FC<{ habit: Habit }> = ({ habit }) => {
  const { firebaseUser } = useAuth();
  const { openEditHabit, showToast, awardUserXp } = useArcData();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const todayStr = getTodayDateString();
  const isCompletedToday = habit.completionDates?.includes(todayStr);

  const past7Days = getPast7Days();
  const completedInPast7 = past7Days.filter((day) =>
    habit.completionDates?.includes(day.dateStr)
  ).length;
  const weeklyRate = Math.round((completedInPast7 / 7) * 100);

  const IconComp = ICON_MAP[habit.icon] || Flame;

  const handleToggleToday = async () => {
    if (!firebaseUser || isToggling) return;
    setIsToggling(true);

    try {
      const res = await toggleHabitCompletion(firebaseUser.uid, habit);
      if (res.completed) {
        await awardUserXp('habit', habit.id, `Completed Habit: ${habit.name}`, 10);
      } else {
        showToast('Habit completion undone for today', 'info');
      }
    } catch {
      showToast('Error updating habit status', 'error');
    } finally {
      setIsToggling(false);
    }
  };

  const handleTogglePause = async () => {
    if (!firebaseUser) return;
    setIsMenuOpen(false);
    try {
      await updateHabit(firebaseUser.uid, habit.id, { isPaused: !habit.isPaused });
      showToast(habit.isPaused ? 'Habit resumed' : 'Habit paused', 'info');
    } catch {
      showToast('Failed to update habit', 'error');
    }
  };

  const handleDelete = async () => {
    if (!firebaseUser) return;
    try {
      await deleteHabit(firebaseUser.uid, habit.id);
      showToast('Habit removed', 'info');
    } catch {
      showToast('Failed to delete habit', 'error');
    }
  };

  return (
    <>
      <GlassCard
        className={`p-5 flex flex-col justify-between border transition-all ${
          habit.isPaused
            ? 'opacity-60 border-slate-800'
            : isCompletedToday
            ? 'border-cyan-500/30 bg-[#091326]/75 shadow-[0_4px_24px_rgba(34,211,238,0.12)]'
            : 'border-slate-800/80 hover:border-cyan-500/25'
        }`}
      >
        <div>
          {/* Card Top: Icon, Title, Category, Menu */}
          <div className="flex items-start justify-between gap-3 mb-4">
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 border transition-all ${
                  isCompletedToday
                    ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                    : 'bg-slate-900 border-slate-800 text-slate-400'
                }`}
              >
                <IconComp className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-mono-nums uppercase tracking-wider text-slate-400">
                  {habit.category} {habit.isPaused && '· (Paused)'}
                </div>
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight truncate">
                  {habit.name}
                </h3>
              </div>
            </div>

            {/* Menu Trigger */}
            <div className="relative">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
                aria-label="Habit options"
              >
                <MoreVertical className="w-4 h-4" />
              </button>

              {isMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-20"
                    onClick={() => setIsMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-10 z-30 w-36 py-1 bg-slate-900 border border-slate-700 rounded-xl shadow-xl">
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        openEditHabit(habit);
                      }}
                      className="w-full px-3 py-2 text-xs text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                    >
                      <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Edit</span>
                    </button>
                    <button
                      onClick={handleTogglePause}
                      className="w-full px-3 py-2 text-xs text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                    >
                      {habit.isPaused ? (
                        <>
                          <Play className="w-3.5 h-3.5 text-emerald-400" />
                          <span>Resume</span>
                        </>
                      ) : (
                        <>
                          <Pause className="w-3.5 h-3.5 text-amber-400" />
                          <span>Pause</span>
                        </>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        setIsMenuOpen(false);
                        setIsConfirmingDelete(true);
                      }}
                      className="w-full px-3 py-2 text-xs text-left text-rose-400 hover:bg-rose-950/40 flex items-center gap-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Streaks & Weekly completion rate */}
          <div className="flex items-center justify-between py-2 text-xs font-mono-nums border-y border-slate-800/80 mb-4">
            <div className="flex items-center gap-1.5 text-amber-400">
              <Flame className="w-4 h-4" />
              <span className="font-bold text-white">{habit.currentStreak || 0}</span>
              <span className="text-slate-400">day streak</span>
            </div>
            <div className="text-slate-400">
              <span>Best: </span>
              <span className="text-slate-200 font-bold">{habit.bestStreak || 0}d</span>
              <span className="mx-1.5 text-slate-600">·</span>
              <span className="text-cyan-400">{weeklyRate}% 7d</span>
            </div>
          </div>

          {/* 7-Day Mini Calendar Strip */}
          <div className="mb-5">
            <div className="grid grid-cols-7 gap-1.5 text-center">
              {past7Days.map((day) => {
                const done = habit.completionDates?.includes(day.dateStr);
                return (
                  <div
                    key={day.dateStr}
                    className={`py-1.5 px-1 rounded-lg flex flex-col items-center justify-center transition-all ${
                      day.isToday
                        ? 'bg-slate-900 border border-cyan-500/40'
                        : 'bg-slate-950/60 border border-slate-800/50'
                    }`}
                  >
                    <span className="text-[9px] font-mono-nums text-slate-400 mb-0.5">
                      {day.label}
                    </span>
                    <span
                      className={`text-xs font-bold ${
                        done ? 'text-cyan-300' : 'text-slate-600'
                      }`}
                    >
                      {done ? '✓' : '○'}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Big Touch-Friendly Action Button (min 44px) */}
        <div>
          <button
            onClick={handleToggleToday}
            disabled={isToggling}
            className={`w-full min-h-[44px] h-12 rounded-xl flex items-center justify-center gap-2 text-xs sm:text-sm font-bold tracking-wide transition-all cursor-pointer active:scale-[0.98] select-none ${
              isCompletedToday
                ? 'bg-cyan-500/15 hover:bg-cyan-500/25 text-cyan-300 border border-cyan-400/40 shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                : 'bg-slate-900 hover:bg-slate-800 text-slate-200 border border-slate-700 hover:border-cyan-400/40'
            }`}
          >
            {isCompletedToday ? (
              <>
                <Check className="w-4 h-4 text-cyan-400" />
                <span>COMPLETED TODAY (TAP TO UNDO)</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-cyan-400" />
                <span>COMPLETE TODAY (+10 XP)</span>
              </>
            )}
          </button>
        </div>
      </GlassCard>

      {/* Delete Confirmation Modal */}
      {isConfirmingDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm">
            <GlassCard variant="prominent" className="p-6 border-rose-500/30">
              <div className="text-center mb-5">
                <div className="w-12 h-12 rounded-full bg-rose-950/60 border border-rose-500/40 text-rose-400 flex items-center justify-center mx-auto mb-3">
                  <Trash2 className="w-6 h-6" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Delete this habit?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Removing <strong className="text-white">&ldquo;{habit.name}&rdquo;</strong> will permanently erase its historical completion records and streak calculations.
                </p>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setIsConfirmingDelete(false)}
                  className="flex-1 min-h-[44px] h-11 rounded-xl bg-slate-900 border border-slate-700 text-xs font-semibold text-slate-300 hover:text-white"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleDelete}
                  className="flex-1 min-h-[44px] h-11 rounded-xl bg-rose-600 hover:bg-rose-500 text-xs font-bold text-white shadow-[0_0_15px_rgba(244,63,94,0.4)]"
                >
                  Delete Habit
                </button>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </>
  );
};
