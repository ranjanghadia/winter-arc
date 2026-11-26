import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { getTodayDateString, addCalendarDays } from '../../utils/dateUtils';
import { ARC_CONFIG } from '../../config/arcConfig';
import { Activity, Sparkles, Check, CheckCircle2 } from 'lucide-react';

export const ProductivityHeatmap: React.FC = () => {
  const {
    habits,
    tasks,
    studySessions,
    codingProblems,
    workouts,
    journalEntries,
    challengeMetrics,
  } = useArcData();

  const todayStr = challengeMetrics.todayStr;
  const [selectedDate, setSelectedDate] = useState<string>(todayStr);

  // Generate all 90 days of the Winter Arc from authoritative challengeMetrics
  const startStr = challengeMetrics.startDateStr;
  const totalDays = challengeMetrics.totalDays; // 90

  const days = Array.from({ length: totalDays }, (_, i) => {
    const dateStr = addCalendarDays(startStr, i);
    return {
      dateStr,
      dayNumber: i + 1,
      isToday: dateStr === todayStr,
      isFuture: dateStr > todayStr,
    };
  });

  // Calculate stats for a given day
  const getStatsForDate = (dateStr: string) => {
    const activeHabits = habits.filter((h) => !h.isPaused);
    const completedHabits = activeHabits.filter((h) => h.completionDates?.includes(dateStr)).length;

    const completedTasks = tasks.filter(
      (t) => t.completed && t.completedAt && t.completedAt.startsWith(dateStr)
    ).length;

    const studyMins = studySessions
      .filter((s) => s.date === dateStr)
      .reduce((acc, s) => acc + (s.duration || 0), 0);

    const codingCount = codingProblems.filter((p) => p.dateSolved === dateStr).length;
    const workoutMins = workouts
      .filter((w) => w.date === dateStr)
      .reduce((acc, w) => acc + (w.duration || 0), 0);

    const journalDone = journalEntries.some((j) => j.date === dateStr);

    // Calculate score points (0 to 4 intensity)
    let points = 0;
    if (completedHabits > 0) points += 1;
    if (completedTasks > 0) points += 1;
    if (studyMins >= 45) points += 1;
    if (codingCount > 0) points += 1;
    if (workoutMins > 0) points += 1;
    if (journalDone) points += 1;

    let level: 0 | 1 | 2 | 3 | 4 = 0;
    if (points >= 5) level = 4;
    else if (points >= 3) level = 3;
    else if (points >= 2) level = 2;
    else if (points >= 1) level = 1;

    return {
      dateStr,
      completedHabits,
      totalHabits: activeHabits.length || 10,
      completedTasks,
      studyMins,
      codingCount,
      workoutMins,
      journalDone,
      level,
    };
  };

  const selectedStats = getStatsForDate(selectedDate);
  const selectedFormattedDate = new Date(selectedDate + 'T00:00:00').toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  const levelColors: Record<number, string> = {
    0: 'bg-slate-900 border-slate-800/80',
    1: 'bg-cyan-950/70 border-cyan-800/50',
    2: 'bg-cyan-800/70 border-cyan-600/60',
    3: 'bg-cyan-500 border-cyan-400 shadow-[0_0_8px_rgba(34,211,238,0.3)]',
    4: 'bg-cyan-300 border-white shadow-[0_0_12px_rgba(34,211,238,0.7)]',
  };

  return (
    <GlassCard className="p-5 sm:p-7 border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Activity className="w-4 h-4 text-cyan-400" />
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
              Productivity Crucible Heatmap
            </h3>
            <span className="text-xs text-slate-400 font-mono-nums">
              90-Day Unbroken Execution Grid
            </span>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-1.5 text-[10px] font-mono-nums text-slate-400">
          <span>Less</span>
          <div className="w-3 h-3 rounded-xs bg-slate-900 border border-slate-800" />
          <div className="w-3 h-3 rounded-xs bg-cyan-950 border border-cyan-800" />
          <div className="w-3 h-3 rounded-xs bg-cyan-800 border border-cyan-600" />
          <div className="w-3 h-3 rounded-xs bg-cyan-500 border border-cyan-400" />
          <div className="w-3 h-3 rounded-xs bg-cyan-300 border-white" />
          <span>More</span>
        </div>
      </div>

      {/* Horizontally scrollable heatmap container on mobile */}
      <div className="pt-5 overflow-x-auto pb-2">
        <div className="min-w-[640px]">
          {/* Grid: 7 rows (days of week) x ~13 columns (weeks of arc) */}
          <div className="grid grid-flow-col grid-rows-7 gap-1.5 sm:gap-2">
            {days.map((day) => {
              const stats = getStatsForDate(day.dateStr);
              const isSelected = selectedDate === day.dateStr;

              return (
                <button
                  key={day.dateStr}
                  type="button"
                  onClick={() => setSelectedDate(day.dateStr)}
                  title={`${day.dateStr} (Day ${day.dayNumber})`}
                  className={`w-4 h-4 sm:w-5 sm:h-5 rounded-sm border transition-all cursor-pointer ${
                    levelColors[stats.level]
                  } ${
                    isSelected ? 'ring-2 ring-cyan-300 ring-offset-2 ring-offset-slate-950 scale-110 z-10' : ''
                  } ${day.isFuture ? 'opacity-30' : ''}`}
                />
              );
            })}
          </div>
        </div>
      </div>

      {/* Selected Day Details Card */}
      <div className="mt-4 p-4 rounded-xl bg-slate-950/90 border border-cyan-500/25 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums font-bold text-cyan-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{selectedFormattedDate}</span>
            {selectedDate === todayStr && (
              <span className="px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 text-[10px] uppercase font-bold border border-cyan-500/30">
                Today
              </span>
            )}
          </div>
          <div className="text-xs text-slate-400 font-mono-nums mt-0.5">
            Tap any grid node to inspect that day's discipline output.
          </div>
        </div>

        {/* Breakdown chips */}
        <div className="flex flex-wrap items-center gap-2 text-xs font-mono-nums">
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Habits: <strong className="text-emerald-400 font-bold">{selectedStats.completedHabits}/{selectedStats.totalHabits}</strong>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Tasks: <strong className="text-cyan-400 font-bold">{selectedStats.completedTasks}</strong>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Study: <strong className="text-blue-400 font-bold">{Math.floor(selectedStats.studyMins / 60)}h {selectedStats.studyMins % 60}m</strong>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Coding: <strong className="text-purple-400 font-bold">{selectedStats.codingCount}</strong>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Workout: <strong className="text-amber-400 font-bold">{selectedStats.workoutMins}m</strong>
          </div>
          <div className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-300">
            Journal: <strong className="text-cyan-300 font-bold">{selectedStats.journalDone ? '✓ Completed' : '—'}</strong>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
