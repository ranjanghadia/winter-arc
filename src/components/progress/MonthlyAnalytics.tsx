import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { Calendar, BookOpen, Code2, Dumbbell, Flame, CheckSquare, Target, PenTool } from 'lucide-react';

export const MonthlyAnalytics: React.FC = () => {
  const {
    studySessions,
    codingProblems,
    workouts,
    habits,
    tasks,
    goals,
    journalEntries,
  } = useArcData();

  // Winter Arc spans October, November, December 2026
  const [selectedMonth, setSelectedMonth] = useState<'current' | 'previous'>('current');

  const now = new Date();
  const currentMonthPrefix = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

  const prevMonthDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const prevMonthPrefix = `${prevMonthDate.getFullYear()}-${String(prevMonthDate.getMonth() + 1).padStart(2, '0')}`;

  const activePrefix = selectedMonth === 'current' ? currentMonthPrefix : prevMonthPrefix;
  const monthName = selectedMonth === 'current'
    ? now.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : prevMonthDate.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  // Calculate monthly stats
  const monthlyStudyMins = studySessions
    .filter((s) => s.date.startsWith(activePrefix))
    .reduce((acc, s) => acc + (s.duration || 0), 0);
  const monthlyStudyHours = (monthlyStudyMins / 60).toFixed(1);

  const monthlyCodingCount = codingProblems.filter((p) => p.dateSolved.startsWith(activePrefix)).length;
  const monthlyWorkoutCount = workouts.filter((w) => w.date.startsWith(activePrefix)).length;

  const monthlyHabitsCount = habits.reduce((acc, h) => {
    const dates = h.completionDates?.filter((d) => d.startsWith(activePrefix)) || [];
    return acc + dates.length;
  }, 0);

  const monthlyTasksCount = tasks.filter(
    (t) => t.completed && t.completedAt && t.completedAt.startsWith(activePrefix)
  ).length;

  const monthlyGoalsCompleted = goals.filter((g) => g.status === 'Completed').length;
  const monthlyJournalCount = journalEntries.filter((j) => j.date.startsWith(activePrefix)).length;

  const metrics = [
    { label: 'Study Time', value: `${monthlyStudyHours} hrs`, icon: BookOpen, color: 'text-cyan-400' },
    { label: 'Coding Problems', value: `${monthlyCodingCount}`, icon: Code2, color: 'text-purple-400' },
    { label: 'Workouts', value: `${monthlyWorkoutCount} sessions`, icon: Dumbbell, color: 'text-amber-400' },
    { label: 'Habits Executed', value: `${monthlyHabitsCount}`, icon: Flame, color: 'text-emerald-400' },
    { label: 'Tasks Done', value: `${monthlyTasksCount}`, icon: CheckSquare, color: 'text-cyan-300' },
    { label: 'Goals Finalized', value: `${monthlyGoalsCompleted}`, icon: Target, color: 'text-rose-400' },
    { label: 'Crucible Journals', value: `${monthlyJournalCount}`, icon: PenTool, color: 'text-blue-400' },
  ];

  return (
    <GlassCard className="p-5 sm:p-7 border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
              Monthly Crucible Aggregates
            </h3>
            <span className="text-xs text-slate-400 font-mono-nums">
              Auditing {monthName}
            </span>
          </div>
        </div>

        {/* Month Selector Buttons */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedMonth('current')}
            className={`min-h-[44px] px-4 py-1.5 rounded-xl text-xs font-mono-nums font-bold border transition-all ${
              selectedMonth === 'current'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Current Month
          </button>
          <button
            type="button"
            onClick={() => setSelectedMonth('previous')}
            className={`min-h-[44px] px-4 py-1.5 rounded-xl text-xs font-mono-nums font-bold border transition-all ${
              selectedMonth === 'previous'
                ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
            }`}
          >
            Previous Month
          </button>
        </div>
      </div>

      {/* Metric Cards Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3 pt-5">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className="p-3.5 rounded-xl bg-slate-950/70 border border-slate-850 space-y-1.5 text-center flex flex-col items-center justify-center"
            >
              <Icon className={`w-4 h-4 ${m.color}`} />
              <div className="text-lg font-black font-mono-nums text-white">
                {m.value}
              </div>
              <div className="text-[11px] text-slate-400 font-mono-nums leading-tight">
                {m.label}
              </div>
            </div>
          );
        })}
      </div>
    </GlassCard>
  );
};
