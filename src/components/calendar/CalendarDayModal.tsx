import React from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { DayAuditStats } from '../../types/step5';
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
  CheckCircle2,
  ArrowRight,
  Sparkles,
} from 'lucide-react';

interface CalendarDayModalProps {
  isOpen: boolean;
  onClose: () => void;
  dayStats: DayAuditStats | null;
}

export const CalendarDayModal: React.FC<CalendarDayModalProps> = ({
  isOpen,
  onClose,
  dayStats,
}) => {
  if (!isOpen || !dayStats) return null;

  const formattedDate = new Date(dayStats.date + 'T00:00:00').toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const studyHours = Math.floor(dayStats.studyMinutes / 60);
  const studyMins = dayStats.studyMinutes % 60;

  const statusColors = {
    Excellent: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Good: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    Partial: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Missed: 'bg-slate-800 text-slate-400 border-slate-700',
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
                  Day {dayStats.dayNumber || '—'} / 90 Crucible Log
                </div>
              </div>
            </div>

            <button
              onClick={onClose}
              className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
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
