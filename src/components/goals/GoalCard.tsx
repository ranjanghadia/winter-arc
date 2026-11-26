import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Goal } from '../../types/arc';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { updateGoalProgress, deleteGoal } from '../../firebase/goalService';
import { getDeadlineStatus, formatDateString } from '../../utils/dateUtils';
import {
  Target,
  Clock,
  MoreVertical,
  Plus,
  Minus,
  Edit2,
  Trash2,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';

const CATEGORY_ICONS: Record<string, string> = {
  Career: '💻',
  Academics: '📚',
  Fitness: '🏋️',
  Personal: '🧠',
};

export const GoalCard: React.FC<{ goal: Goal }> = ({ goal }) => {
  const { firebaseUser } = useAuth();
  const { openEditGoal, showToast } = useArcData();

  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isQuickProgressOpen, setIsQuickProgressOpen] = useState(false);
  const [inputVal, setInputVal] = useState(String(goal.currentProgress || 0));
  const [isUpdating, setIsUpdating] = useState(false);

  const targetNum = goal.targetNumber || 100;
  const currentProg = goal.currentProgress || 0;
  const percentage = Math.min(100, Math.round((currentProg / targetNum) * 100));

  const deadlineInfo = getDeadlineStatus(goal.deadline);
  const isCompleted = goal.status === 'Completed' || percentage >= 100;

  const handleStepProgress = async (delta: number) => {
    if (!firebaseUser || isUpdating) return;
    const nextVal = currentProg + delta;
    // Clamp between 0 and targetNum
    const newProgress = Math.max(0, Math.min(targetNum, nextVal));
    if (newProgress === currentProg) return;

    setIsUpdating(true);
    try {
      await updateGoalProgress(firebaseUser.uid, goal, newProgress);
      if (newProgress >= targetNum && !isCompleted) {
        showToast(`🎯 Goal achieved: ${goal.title}!`, 'success');
      }
    } catch {
      showToast('Failed to update progress', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleCustomProgressSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || isUpdating) return;
    const parsed = Number(inputVal);
    if (isNaN(parsed) || parsed < 0) return;
    const clampedProgress = Math.max(0, Math.min(targetNum, parsed));

    setIsUpdating(true);
    try {
      await updateGoalProgress(firebaseUser.uid, goal, clampedProgress);
      setIsQuickProgressOpen(false);
      showToast('Progress updated', 'success');
    } catch {
      showToast('Failed to update progress', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!firebaseUser) return;
    try {
      await deleteGoal(firebaseUser.uid, goal.id);
      showToast('Goal removed', 'info');
    } catch {
      showToast('Failed to delete goal', 'error');
    }
  };

  return (
    <>
      <GlassCard
        className={`p-5 sm:p-6 flex flex-col justify-between border transition-all ${
          isCompleted
            ? 'border-emerald-500/30 bg-[#07171a]/70 shadow-[0_4px_24px_rgba(16,185,129,0.1)]'
            : 'border-slate-800/80 hover:border-cyan-500/25'
        }`}
      >
        <div>
          {/* Header Row: Category, Priority, Options Menu */}
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <span className="text-base" role="img" aria-label={goal.category}>
                {CATEGORY_ICONS[goal.category] || '🎯'}
              </span>
              <span className="text-[11px] font-mono-nums uppercase tracking-wider text-cyan-400">
                {goal.category}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                className={`text-[10px] font-mono-nums font-semibold px-2 py-0.5 rounded border uppercase ${
                  goal.priority === 'High'
                    ? 'bg-rose-950/50 text-rose-300 border-rose-500/30'
                    : goal.priority === 'Medium'
                    ? 'bg-amber-950/50 text-amber-300 border-amber-500/30'
                    : 'bg-slate-900 text-slate-300 border-slate-700'
                }`}
              >
                {goal.priority}
              </span>

              {/* Menu Trigger */}
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
                  aria-label="Goal options"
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
                          openEditGoal(goal);
                        }}
                        className="w-full px-3 py-2 text-xs text-left text-slate-200 hover:bg-slate-800 flex items-center gap-2"
                      >
                        <Edit2 className="w-3.5 h-3.5 text-cyan-400" />
                        <span>Edit</span>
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
          </div>

          {/* Goal Title */}
          <h3 className="text-base sm:text-lg font-bold text-white tracking-tight mb-2 leading-snug">
            {goal.title}
          </h3>

          {goal.description && (
            <p className="text-xs text-slate-400 mb-4 line-clamp-2 leading-relaxed">
              {goal.description}
            </p>
          )}

          {/* Progress Section */}
          <div className="space-y-2 mb-4 pt-2">
            <div className="flex items-center justify-between text-xs font-mono-nums">
              <span className="text-slate-300 font-semibold">
                {currentProg} / {targetNum} {goal.targetUnit || 'Units'}
              </span>
              <span className="text-cyan-300 font-extrabold text-sm">{percentage}%</span>
            </div>

            <div className="h-2 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
              <div
                className={`h-full rounded-full transition-all duration-500 ${
                  isCompleted
                    ? 'bg-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.6)]'
                    : 'bg-gradient-to-r from-cyan-500 to-sky-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]'
                }`}
                style={{ width: `${Math.max(percentage, 2)}%` }}
              />
            </div>
          </div>
        </div>

        {/* Card Footer: Deadline status & Quick Progress Toggles */}
        <div className="pt-3 border-t border-slate-800/80 space-y-3">
          <div className="flex items-center justify-between text-xs font-mono-nums">
            <div className="flex items-center gap-1.5 text-slate-400">
              <Clock className="w-3.5 h-3.5 text-cyan-400" />
              <span>Target: {formatDateString(goal.deadline)}</span>
            </div>

            <span
              className={`text-[11px] font-medium flex items-center gap-1 ${
                deadlineInfo.status === 'overdue'
                  ? 'text-rose-400'
                  : deadlineInfo.status === 'today'
                  ? 'text-amber-400'
                  : isCompleted
                  ? 'text-emerald-400'
                  : 'text-cyan-300'
              }`}
            >
              {deadlineInfo.status === 'overdue' && (
                <AlertTriangle className="w-3 h-3 text-rose-400" />
              )}
              {isCompleted ? (
                <span className="flex items-center gap-1 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  <span>Completed</span>
                </span>
              ) : (
                deadlineInfo.label
              )}
            </span>
          </div>

          {/* Quick Increment Controls (Min 44px touch targets) */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => handleStepProgress(1)}
              disabled={isUpdating || (targetNum > 0 && currentProg >= targetNum)}
              className="flex-1 min-h-[44px] h-11 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 hover:border-cyan-400/40 text-xs font-bold text-white flex items-center justify-center gap-1.5 transition-all active:scale-95 disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
            >
              <span>+1 Progress</span>
            </button>

            <button
              onClick={() => handleStepProgress(-1)}
              disabled={isUpdating || currentProg <= 0}
              className="w-11 min-h-[44px] h-11 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-400 hover:text-white flex items-center justify-center transition-all disabled:opacity-30 disabled:pointer-events-none active:scale-95 cursor-pointer"
              title="Decrement 1"
              aria-label="Decrement progress by 1"
            >
              <Minus className="w-3.5 h-3.5" />
            </button>

            <button
              onClick={() => {
                setInputVal(String(currentProg));
                setIsQuickProgressOpen(!isQuickProgressOpen);
              }}
              className="px-3 min-h-[44px] h-11 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-xs text-cyan-300 font-mono-nums flex items-center justify-center transition-all cursor-pointer"
              aria-label="Set custom progress value"
            >
              <span>Set</span>
            </button>
          </div>

          {/* Quick Custom Input Drawer */}
          {isQuickProgressOpen && (
            <form onSubmit={handleCustomProgressSubmit} className="flex gap-2 pt-1 animate-in fade-in">
              <input
                type="number"
                min="0"
                value={inputVal}
                onChange={(e) => setInputVal(e.target.value)}
                className="w-24 h-11 px-3 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 font-mono-nums"
              />
              <button
                type="submit"
                disabled={isUpdating}
                className="flex-1 min-h-[44px] h-11 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-bold transition-all shadow-[0_0_12px_rgba(34,211,238,0.3)]"
              >
                Save
              </button>
            </form>
          )}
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
                <h3 className="text-lg font-bold text-white mb-2">Delete this goal?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Removing <strong className="text-white">&ldquo;{goal.title}&rdquo;</strong> will cancel this quarterly target.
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
                  Delete Goal
                </button>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </>
  );
};
