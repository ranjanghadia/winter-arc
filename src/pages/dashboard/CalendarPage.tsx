import React, { useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { getTodayDateString, calculateCalendarDayDifference } from '../../utils/dateUtils';
import { CalendarDayModal } from '../../components/calendar/CalendarDayModal';
import { DayAuditStats } from '../../types/step5';
import { ARC_CONFIG } from '../../config/arcConfig';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';

const ARC_MONTHS = [
  { year: 2026, month: 9, name: 'October 2026' },   // 0-indexed month: 9 = October
  { year: 2026, month: 10, name: 'November 2026' }, // 10 = November
  { year: 2026, month: 11, name: 'December 2026' }, // 11 = December
];

export const CalendarPage: React.FC = () => {
  const { getDayAuditStats, overallStreak, longestStreak, challengeMetrics } = useArcData();
  const todayStr = challengeMetrics.todayStr;

  // Find initial month index based on current date
  const now = new Date();
  const currentMonthIdx = Math.max(
    0,
    ARC_MONTHS.findIndex((m) => m.year === now.getFullYear() && m.month === now.getMonth())
  );
  const [selectedMonthIdx, setSelectedMonthIdx] = useState<number>(currentMonthIdx >= 0 ? currentMonthIdx : 0);

  const [activeModalStats, setActiveModalStats] = useState<DayAuditStats | null>(null);

  const activeMonth = ARC_MONTHS[selectedMonthIdx];

  // Build days for this month
  const firstDayOfMonth = new Date(activeMonth.year, activeMonth.month, 1);
  const lastDayOfMonth = new Date(activeMonth.year, activeMonth.month + 1, 0);
  const numDays = lastDayOfMonth.getDate();

  // Monday = 0, Sunday = 6 in our UI
  let firstDayWeekday = firstDayOfMonth.getDay() - 1;
  if (firstDayWeekday < 0) firstDayWeekday = 6;

  // Generate blank prefix cells
  const blanks = Array.from({ length: firstDayWeekday }, (_, i) => i);

  // Generate days
  const startStr = challengeMetrics.startDateStr;

  const monthDays = Array.from({ length: numDays }, (_, i) => {
    const dayNum = i + 1;
    const dateObj = new Date(activeMonth.year, activeMonth.month, dayNum);
    const dateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

    // Day number of the 90-day arc
    const diffDays = calculateCalendarDayDifference(startStr, dateStr);
    const arcDay = diffDays >= 0 && diffDays < challengeMetrics.totalDays ? diffDays + 1 : null;

    const stats = getDayAuditStats(dateStr);
    const isToday = dateStr === todayStr;
    const isFuture = dateStr > todayStr;

    return {
      dayNum,
      dateStr,
      arcDay: arcDay !== null && arcDay > 0 && arcDay <= 90 ? arcDay : null,
      stats,
      isToday,
      isFuture,
    };
  });

  const statusStyles: Record<string, string> = {
    Excellent: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300',
    Good: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-300',
    Partial: 'border-amber-500/40 bg-amber-950/20 text-amber-300',
    Missed: 'border-slate-800 bg-slate-950/40 text-slate-500',
  };

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-1.5 mb-1">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>90-Day Seasonal Crucible Matrix</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Winter Arc Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Full retrospective and daily accountability calendar for the 90-day protocol.
          </p>
        </div>

        {/* Streak banner */}
        <div className="flex items-center gap-3">
          <div className="px-4 py-2 rounded-xl bg-slate-900/80 border border-amber-500/30 flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-mono-nums font-bold text-white">
              {overallStreak} Day Streak
            </span>
          </div>
          <div className="px-4 py-2 rounded-xl bg-slate-900/80 border border-purple-500/30 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-mono-nums font-bold text-white">
              {longestStreak} Longest
            </span>
          </div>
        </div>
      </div>

      {/* 2. Month Navigation & Calendar Card */}
      <GlassCard className="p-4 sm:p-7 border-slate-800">
        <div className="flex items-center justify-between pb-6 border-b border-slate-800">
          <button
            type="button"
            onClick={() => setSelectedMonthIdx((prev) => Math.max(0, prev - 1))}
            disabled={selectedMonthIdx === 0}
            className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center">
            <h2 className="text-lg sm:text-xl font-black text-white tracking-wide uppercase font-mono-nums">
              {activeMonth.name}
            </h2>
            <span className="text-xs text-cyan-300 font-mono-nums">
              Crucible Quarter 2026
            </span>
          </div>

          <button
            type="button"
            onClick={() => setSelectedMonthIdx((prev) => Math.min(ARC_MONTHS.length - 1, prev + 1))}
            disabled={selectedMonthIdx === ARC_MONTHS.length - 1}
            className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-4 pb-2 text-[11px] font-mono-nums uppercase text-slate-400 font-bold">
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
          <div>Sun</div>
        </div>

        {/* Day Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-1">
          {/* Leading blank slots */}
          {blanks.map((b) => (
            <div key={`blank_${b}`} className="min-h-[64px] sm:min-h-[82px] rounded-xl bg-transparent" />
          ))}

          {/* Actual days */}
          {monthDays.map((d) => {
            const isSelected = activeModalStats?.date === d.dateStr;
            const statusClass = statusStyles[d.stats.status] || statusStyles.Missed;

            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => setActiveModalStats(d.stats)}
                className={`min-h-[64px] sm:min-h-[82px] p-1.5 sm:p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer group ${
                  statusClass
                } ${
                  d.isToday
                    ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950 font-bold'
                    : ''
                } ${d.isFuture ? 'opacity-40' : 'hover:scale-102 hover:border-cyan-400'}`}
              >
                <div className="flex items-center justify-between w-full">
                  <span
                    className={`text-xs sm:text-sm font-black font-mono-nums ${
                      d.isToday ? 'text-cyan-300' : 'text-white'
                    }`}
                  >
                    {d.dayNum}
                  </span>

                  {d.arcDay && (
                    <span className="text-[9px] font-mono-nums text-slate-400 hidden sm:inline">
                      D{d.arcDay}
                    </span>
                  )}
                </div>

                {/* Score / Status Indicator */}
                {!d.isFuture ? (
                  <div className="space-y-0.5 mt-auto">
                    <div className="text-[10px] sm:text-xs font-mono-nums font-bold leading-tight truncate">
                      {d.stats.score} pts
                    </div>
                    <div className="text-[9px] font-mono-nums opacity-75 hidden sm:block truncate">
                      {d.stats.status}
                    </div>
                  </div>
                ) : (
                  <div className="text-[9px] font-mono-nums text-slate-600 mt-auto">
                    Upcoming
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-8 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-nums text-slate-400">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span>Excellent (80–100)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-cyan-400" />
              <span>Good (60–79)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <span>Partial (25–59)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-slate-700" />
              <span>Missed (&lt;25)</span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400">
            Tap any day to review breakdown
          </span>
        </div>
      </GlassCard>

      {/* Day Details Modal */}
      <CalendarDayModal
        isOpen={Boolean(activeModalStats)}
        onClose={() => setActiveModalStats(null)}
        dayStats={activeModalStats}
      />
    </div>
  );
};
