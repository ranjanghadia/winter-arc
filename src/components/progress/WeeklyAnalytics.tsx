import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { getTodayDateString } from '../../utils/dateUtils';
import { BarChart3, Flame, BookOpen, Code2, Dumbbell } from 'lucide-react';

type WeeklyMetric = 'habits' | 'study' | 'coding' | 'fitness';

export const WeeklyAnalytics: React.FC = () => {
  const { habits, studySessions, codingProblems, workouts } = useArcData();
  const [activeTab, setActiveTab] = useState<WeeklyMetric>('habits');

  // Compute the 7 days of the current week (Monday to Sunday)
  const todayStr = getTodayDateString();
  const now = new Date();
  const dayOfWeek = now.getDay(); // 0 is Sunday, 1 is Monday...
  const distanceToMonday = dayOfWeek === 0 ? -6 : 1 - dayOfWeek;

  const monday = new Date(now);
  monday.setDate(now.getDate() + distanceToMonday);

  const weekDays = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + i);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${y}-${m}-${day}`;
    const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
    return { dateStr, dayName, isToday: dateStr === todayStr };
  });

  // Calculate values for each day
  const weekData = weekDays.map((day) => {
    // Habits completion %
    const activeHabits = habits.filter((h) => !h.isPaused);
    const completedHabits = activeHabits.filter((h) => h.completionDates?.includes(day.dateStr)).length;
    const habitPercent = activeHabits.length > 0 ? Math.round((completedHabits / activeHabits.length) * 100) : 0;

    // Study hours
    const dayStudyMins = studySessions
      .filter((s) => s.date === day.dateStr)
      .reduce((acc, s) => acc + (s.duration || 0), 0);
    const studyHours = Math.round((dayStudyMins / 60) * 10) / 10;

    // Coding problems
    const codingCount = codingProblems.filter((p) => p.dateSolved === day.dateStr).length;

    // Workouts count
    const workoutCount = workouts.filter((w) => w.date === day.dateStr).length;

    return {
      ...day,
      habitPercent,
      completedHabits,
      totalHabits: activeHabits.length,
      studyHours,
      dayStudyMins,
      codingCount,
      workoutCount,
    };
  });

  const tabs: { key: WeeklyMetric; label: string; icon: React.FC<{ className?: string }> }[] = [
    { key: 'habits', label: 'Habits', icon: Flame },
    { key: 'study', label: 'Study Hours', icon: BookOpen },
    { key: 'coding', label: 'Coding', icon: Code2 },
    { key: 'fitness', label: 'Workouts', icon: Dumbbell },
  ];

  // Determine max values for scaling bars
  const maxStudy = Math.max(4, ...weekData.map((d) => d.studyHours));
  const maxCoding = Math.max(3, ...weekData.map((d) => d.codingCount));
  const maxWorkout = Math.max(2, ...weekData.map((d) => d.workoutCount));

  return (
    <GlassCard className="p-5 sm:p-7 border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <BarChart3 className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
            Weekly Performance Arc
          </h3>
        </div>

        {/* Responsive Metric Tabs */}
        <div className="flex items-center gap-1 overflow-x-auto pb-1 sm:pb-0">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isSelected = activeTab === tab.key;
            return (
              <button
                key={tab.key}
                type="button"
                onClick={() => setActiveTab(tab.key)}
                className={`min-h-[44px] px-3.5 py-1.5 rounded-xl text-xs font-mono-nums font-bold flex items-center gap-1.5 border transition-all ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                    : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Chart visualization */}
      <div className="pt-6">
        <div className="grid grid-cols-7 gap-2 sm:gap-4 h-52 sm:h-56 items-end pb-2">
          {weekData.map((d) => {
            let heightPercent = 0;
            let displayVal = '';

            if (activeTab === 'habits') {
              heightPercent = d.habitPercent;
              displayVal = `${d.habitPercent}%`;
            } else if (activeTab === 'study') {
              heightPercent = Math.min(100, Math.round((d.studyHours / maxStudy) * 100));
              displayVal = `${d.studyHours}h`;
            } else if (activeTab === 'coding') {
              heightPercent = Math.min(100, Math.round((d.codingCount / maxCoding) * 100));
              displayVal = `${d.codingCount}`;
            } else if (activeTab === 'fitness') {
              heightPercent = Math.min(100, Math.round((d.workoutCount / maxWorkout) * 100));
              displayVal = `${d.workoutCount}`;
            }

            const isZero = heightPercent === 0;

            return (
              <div key={d.dateStr} className="flex flex-col items-center justify-end h-full group">
                {/* Numeric label on top */}
                <span className="text-[10px] sm:text-xs font-mono-nums text-slate-400 group-hover:text-cyan-300 font-bold mb-1 transition-colors">
                  {displayVal}
                </span>

                {/* Bar */}
                <div className="w-full max-w-[42px] bg-slate-900 rounded-t-lg overflow-hidden flex flex-col justify-end border border-slate-800 h-full p-0.5">
                  <div
                    className={`w-full rounded-t transition-all duration-500 ${
                      d.isToday
                        ? 'bg-gradient-to-t from-cyan-500 to-cyan-300 shadow-[0_0_12px_rgba(34,211,238,0.5)]'
                        : isZero
                        ? 'bg-transparent'
                        : 'bg-gradient-to-t from-blue-600 to-cyan-500'
                    }`}
                    style={{ height: `${Math.max(isZero ? 0 : 8, heightPercent)}%` }}
                  />
                </div>

                {/* Day label */}
                <div className="mt-2 text-center">
                  <span
                    className={`text-xs font-mono-nums block font-bold ${
                      d.isToday ? 'text-cyan-400 font-extrabold' : 'text-slate-400'
                    }`}
                  >
                    {d.dayName}
                  </span>
                  <span className="text-[9px] font-mono-nums text-slate-400 hidden sm:block">
                    {d.dateStr.slice(5)}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </GlassCard>
  );
};
