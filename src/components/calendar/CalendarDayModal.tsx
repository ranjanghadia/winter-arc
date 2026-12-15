import React from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { DayAuditStats } from '../../types/step5';
import { CalendarReminder } from '../../types/reminder';
import { useArcData } from '../../context/ArcDataContext';
import { useAuth } from '../../context/AuthContext';
import {
  toggleCalendarReminder,
  deleteCalendarReminder,
} from '../../firebase/reminderService';
import { formatReminderTime } from '../../utils/notificationService';
import { getReminderCategoryMeta } from './reminderMeta';
import { Link } from 'react-router-dom';
import {
  X,
  Calendar,
  Flame,
  CheckSquare,
  BookOpen,
  Code2,
  Dumbbell,
  PenTool,
  ArrowRight,
  Bell,
  Plus,
  Check,
  Clock,
  Pencil,
  Trash2,
} from 'lucide-react';

interface CalendarDayModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayStats: DayAuditStats | null;
  onAddReminder?: (date: string) => void;
  onEditReminder?: (reminder: CalendarReminder) => void;
}

export const CalendarDayModal: React.FC<CalendarDayModalProps> = ({
  isOpen,
  onClose,
  dayStats,
  onAddReminder,
  onEditReminder,
}) => {
  const { firebaseUser } = useAuth();
  const { calendarReminders, showToast } = useArcData();

  if (!isOpen || !dayStats) return null;

  const formattedDate = new Date(dayStats.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const dayReminders = calendarReminders.filter((r) => r.date === dayStats.date);

  const studyHours = Math.floor(dayStats.studyMinutes / 60);
  const studyMins = dayStats.studyMinutes % 60;

  const statusColors = {
    Excellent: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Good: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    Partial: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Missed: 'bg-slate-800 text-slate-400 border-slate-700',
  };

  const handleToggleReminder = async (rem: CalendarReminder) => {
    if (!firebaseUser) return;
    try {
      const done = await toggleCalendarReminder(firebaseUser.uid, rem);
      showToast(done ? 'Reminder completed' : 'Reminder marked pending', 'success');
    } catch {
      showToast('Could not update reminder', 'error');
    }
  };

  const handleDeleteReminder = async (rem: CalendarReminder) => {
    if (!firebaseUser) return;
    try {
      await deleteCalendarReminder(firebaseUser.uid, rem.id);
      showToast('Reminder deleted', 'info');
    } catch {
      showToast('Could not delete reminder', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full sm:max-w-lg max-h-[92vh] sm:max-h-[90vh] flex flex-col">
        <GlassCard
          variant="prominent"
          className="p-6 sm:p-8 border-cyan-500/30 rounded-t-2xl sm:rounded-2xl flex flex-col overflow-y-auto space-y-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  {formattedDate}
                </h3>
                <div className="text-xs text-slate-400 font-mono-nums">
                  {dayStats.dayNumber ? `Day ${dayStats.dayNumber} / 90 Crucible Log` : 'Calendar Day Schedule'}
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
              aria-label="Close day modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Day Score & Status */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-850 flex items-center justify-between">
            <div>
              <div className="text-[11px] font-mono-nums uppercase text-slate-400">
                Execution Score
              </div>
              <div className="text-2xl font-black font-mono-nums text-white">
                {dayStats.score} <span className="text-sm font-normal text-slate-500">/ 100</span>
              </div>
            </div>

            <span className={`text-xs font-mono-nums font-bold px-3 py-1 rounded-full border ${statusColors[dayStats.status]}`}>
              {dayStats.status}
            </span>
          </div>

          {/* Day Reminders Section */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/20 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Bell className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-mono-nums uppercase font-bold text-white tracking-wider">
                  Day Reminders ({dayReminders.length})
                </span>
              </div>
              {onAddReminder && (
                <button
                  type="button"
                  onClick={() => onAddReminder(dayStats.date)}
                  className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-400/40 text-cyan-300 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Reminder</span>
                </button>
              )}
            </div>

            {dayReminders.length === 0 ? (
              <p className="text-xs text-slate-400 py-1">
                No reminders scheduled for this day yet.
              </p>
            ) : (
              <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                {dayReminders.map((rem) => {
                  const catMeta = getReminderCategoryMeta(rem.category);
                  return (
                    <div
                      key={rem.id}
                      className={`p-2.5 rounded-xl border flex items-start justify-between gap-2.5 transition-colors ${
                        rem.completed
                          ? 'bg-slate-900/40 border-slate-800/70 opacity-65'
                          : 'bg-slate-900/80 border-slate-800 hover:border-cyan-500/35'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => handleToggleReminder(rem)}
                        className={`mt-0.5 w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                          rem.completed
                            ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                            : 'bg-slate-950 border-slate-700 hover:border-cyan-400 text-transparent'
                        }`}
                        aria-label={rem.completed ? 'Mark reminder pending' : 'Mark reminder complete'}
                      >
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </button>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span
                            className={`text-xs font-bold truncate ${
                              rem.completed ? 'line-through text-slate-400' : 'text-white'
                            }`}
                          >
                            {rem.title}
                          </span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded border font-semibold ${catMeta.badgeClass}`}>
                            {catMeta.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 mt-1 text-[11px] text-slate-400 font-mono-nums">
                          <span className="inline-flex items-center gap-1 text-cyan-300">
                            <Clock className="w-3 h-3" />
                            {formatReminderTime(rem.time)}
                          </span>
                          {rem.notifyBrowser && (
                            <span className="text-[10px] text-slate-500">• Alert On</span>
                          )}
                        </div>
                        {rem.notes && (
                          <p className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                            {rem.notes}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-1 shrink-0">
                        {onEditReminder && (
                          <button
                            type="button"
                            onClick={() => onEditReminder(rem)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-800 transition-colors cursor-pointer"
                            aria-label="Edit reminder"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleDeleteReminder(rem)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-800 transition-colors cursor-pointer"
                          aria-label="Delete reminder"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Activities Matrix */}
          <div className="space-y-2.5">
            {/* Habits */}
            <Link
              to="/habits"
              onClick={onClose}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-cyan-500/40 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Flame className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                  Daily Habits
                </span>
              </div>
              <div className="text-xs font-mono-nums text-white font-bold flex items-center gap-1.5">
                <span>{dayStats.habitsCompleted} / {dayStats.habitsTotal}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
              </div>
            </Link>

            {/* Tasks */}
            <Link
              to="/tasks"
              onClick={onClose}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-cyan-500/40 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-3">
                <CheckSquare className="w-4 h-4 text-cyan-400" />
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                  Action Tasks
                </span>
              </div>
              <div className="text-xs font-mono-nums text-white font-bold flex items-center gap-1.5">
                <span>{dayStats.tasksCompleted} / {dayStats.tasksTotal || dayStats.tasksCompleted}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
              </div>
            </Link>

            {/* Study */}
            <Link
              to="/study"
              onClick={onClose}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-cyan-500/40 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-3">
                <BookOpen className="w-4 h-4 text-blue-400" />
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                  Study & Research
                </span>
              </div>
              <div className="text-xs font-mono-nums text-white font-bold flex items-center gap-1.5">
                <span>{studyHours > 0 ? `${studyHours}h ` : ''}{studyMins}m</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
              </div>
            </Link>

            {/* Coding */}
            <Link
              to="/coding"
              onClick={onClose}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-cyan-500/40 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Code2 className="w-4 h-4 text-purple-400" />
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                  Coding Problems
                </span>
              </div>
              <div className="text-xs font-mono-nums text-white font-bold flex items-center gap-1.5">
                <span>{dayStats.codingProblems} problems</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
              </div>
            </Link>

            {/* Fitness */}
            <Link
              to="/fitness"
              onClick={onClose}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-cyan-500/40 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-3">
                <Dumbbell className="w-4 h-4 text-amber-400" />
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                  Physical Conditioning
                </span>
              </div>
              <div className="text-xs font-mono-nums text-white font-bold flex items-center gap-1.5">
                <span>{dayStats.workoutMinutes} minutes</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
              </div>
            </Link>

            {/* Journal */}
            <Link
              to="/journal"
              onClick={onClose}
              className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-cyan-500/40 flex items-center justify-between transition-colors group"
            >
              <div className="flex items-center gap-3">
                <PenTool className="w-4 h-4 text-cyan-300" />
                <span className="text-xs font-bold text-slate-200 group-hover:text-cyan-300">
                  Crucible Journal
                </span>
              </div>
              <div className="text-xs font-mono-nums text-white font-bold flex items-center gap-1.5">
                <span>{dayStats.journalCompleted ? '✓ Completed' : 'Pending'}</span>
                <ArrowRight className="w-3.5 h-3.5 text-slate-500 group-hover:text-cyan-400" />
              </div>
            </Link>
          </div>

          <div className="pt-2">
            <Button
              variant="secondary"
              size="md"
              onClick={onClose}
              className="w-full min-h-[44px]"
            >
              Close
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
