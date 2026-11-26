import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Task } from '../../types/arc';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { toggleTaskCompletion, deleteTask } from '../../firebase/taskService';
import { formatDateString, getTodayDateString } from '../../utils/dateUtils';
import {
  Check,
  Calendar,
  Target,
  Edit2,
  Trash2,
} from 'lucide-react';

export const TaskItem: React.FC<{ task: Task }> = ({ task }) => {
  const { firebaseUser } = useAuth();
  const { openEditTask, goals, showToast, awardUserXp } = useArcData();

  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [isToggling, setIsToggling] = useState(false);

  const todayStr = getTodayDateString();
  const isDueToday = task.dueDate === todayStr;
  const isOverdue = task.dueDate && task.dueDate < todayStr && !task.completed;

  // Resolve linked goal
  const linkedGoal = task.goalId ? goals.find((g) => g.id === task.goalId) : null;

  const handleToggle = async () => {
    if (!firebaseUser || isToggling) return;
    setIsToggling(true);
    try {
      const willBeCompleted = await toggleTaskCompletion(firebaseUser.uid, task);
      if (willBeCompleted) {
        await awardUserXp('task', task.id, `Completed Task: ${task.title}`, 15);
      } else {
        showToast('Task moved back to active queue', 'info');
      }
    } catch {
      showToast('Failed to update task', 'error');
    } finally {
      setIsToggling(false);
    }
  };

  const handleDelete = async () => {
    if (!firebaseUser) return;
    try {
      await deleteTask(firebaseUser.uid, task.id);
      showToast('Task removed', 'info');
    } catch {
      showToast('Failed to delete task', 'error');
    }
  };

  return (
    <>
      <GlassCard
        className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border transition-all ${
          task.completed
            ? 'opacity-65 border-slate-800 bg-[#070d18]/50'
            : isOverdue
            ? 'border-rose-500/25 bg-[#140a12]/50'
            : 'border-slate-800/80 hover:border-cyan-500/30'
        }`}
      >
        {/* Left: Checkbox + Content */}
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          {/* Touch target $\ge 44\times 44\text{px}$ */}
          <button
            onClick={handleToggle}
            disabled={isToggling}
            className="w-11 h-11 -ml-1 -mt-1 sm:mt-0 rounded-xl flex items-center justify-center shrink-0 cursor-pointer active:scale-95 transition-all"
            aria-label={task.completed ? 'Mark task incomplete' : 'Complete task'}
          >
            <div
              className={`w-5 h-5 rounded-lg border flex items-center justify-center transition-all ${
                task.completed
                  ? 'bg-cyan-400 border-cyan-300 text-slate-950 font-bold shadow-[0_0_10px_rgba(34,211,238,0.4)]'
                  : 'border-slate-600 hover:border-cyan-400 bg-slate-950/60'
              }`}
            >
              {task.completed && <Check className="w-3.5 h-3.5 stroke-[3]" />}
            </div>
          </button>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 mb-1">
              <span
                className={`text-[10px] font-mono-nums px-2 py-0.5 rounded border uppercase ${
                  task.priority === 'High'
                    ? 'bg-rose-950/50 text-rose-300 border-rose-500/30'
                    : task.priority === 'Medium'
                    ? 'bg-amber-950/50 text-amber-300 border-amber-500/30'
                    : 'bg-slate-900 text-slate-400 border-slate-800'
                }`}
              >
                {task.priority}
              </span>

              <span className="text-[10px] font-mono-nums text-cyan-400">
                {task.category}
              </span>

              {linkedGoal && (
                <span className="text-[10px] font-mono-nums text-slate-400 flex items-center gap-1 truncate max-w-[180px]">
                  <Target className="w-3 h-3 text-cyan-400 shrink-0" />
                  <span className="truncate">{linkedGoal.title}</span>
                </span>
              )}
            </div>

            <h4
              className={`text-sm sm:text-base font-semibold leading-snug break-words ${
                task.completed ? 'line-through text-slate-500' : 'text-white'
              }`}
            >
              {task.title}
            </h4>

            {task.description && (
              <p className="text-xs text-slate-400 mt-0.5 line-clamp-1">
                {task.description}
              </p>
            )}
          </div>
        </div>

        {/* Right: Due Date & Action Buttons */}
        <div className="flex items-center justify-between sm:justify-end gap-3 pl-11 sm:pl-0 shrink-0">
          {task.dueDate && (
            <div
              className={`text-xs font-mono-nums flex items-center gap-1.5 ${
                task.completed
                  ? 'text-slate-500'
                  : isOverdue
                  ? 'text-rose-400 font-semibold'
                  : isDueToday
                  ? 'text-cyan-300 font-semibold'
                  : 'text-slate-400'
              }`}
            >
              <Calendar className="w-3.5 h-3.5" />
              <span>
                {isDueToday
                  ? 'Today'
                  : isOverdue
                  ? `Overdue (${formatDateString(task.dueDate)})`
                  : formatDateString(task.dueDate)}
              </span>
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              onClick={() => openEditTask(task)}
              className="w-11 h-11 flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
              aria-label="Edit task"
            >
              <Edit2 className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setIsConfirmingDelete(true)}
              className="w-11 h-11 flex items-center justify-center text-slate-400 hover:text-rose-400 rounded-lg hover:bg-rose-950/20 transition-colors"
              aria-label="Delete task"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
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
                <h3 className="text-lg font-bold text-white mb-2">Delete this action item?</h3>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Removing <strong className="text-white">&ldquo;{task.title}&rdquo;</strong> cannot be undone.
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
                  Delete
                </button>
              </div>
            </GlassCard>
          </div>
        </div>
      )}
    </>
  );
};
