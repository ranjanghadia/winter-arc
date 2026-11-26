import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { Calendar, Compass, Sparkles, CheckCircle2, Edit3, X, Check, PlayCircle } from 'lucide-react';

export const ArcProgressCard: React.FC = () => {
  const { profile, updateUserArcProfile } = useAuth();
  const { challengeMetrics, startFreshChallenge } = useArcData();
  const [isEditingDates, setIsEditingDates] = useState(false);
  const [startDateInput, setStartDateInput] = useState(challengeMetrics.startDateStr);
  const [endDateInput, setEndDateInput] = useState(challengeMetrics.endDateStr);
  const [isSaving, setIsSaving] = useState(false);

  const {
    startDateStr,
    endDateStr,
    totalDays,
    elapsedChallengeDays: currentDay,
    remainingDays,
    completionPercentage,
  } = challengeMetrics;

  const daysRemaining = remainingDays;
  const percentageCompleted = completionPercentage;

  const daysCompleted = Math.max(0, currentDay - 1);

  const handleSaveDates = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!startDateInput || !endDateInput) return;
    setIsSaving(true);
    await updateUserArcProfile({
      startDate: startDateInput,
      endDate: endDateInput,
    });
    setIsSaving(false);
    setIsEditingDates(false);
  };

  const handleStartToday = async () => {
    setIsSaving(true);
    await startFreshChallenge();
    setIsSaving(false);
    setIsEditingDates(false);
  };

  return (
    <GlassCard variant="prominent" className="p-6 sm:p-8 border-cyan-500/25 relative overflow-hidden">
      {/* Background Cold Radial Glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-24 right-0 w-80 h-80 bg-cyan-600/10 blur-[100px] rounded-full -z-10"
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 pb-6 border-b border-cyan-500/15">
        <div>
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-cyan-950/70 border border-cyan-500/20 text-xs font-mono-nums uppercase tracking-widest text-cyan-300 mb-2">
            <Compass className="w-3.5 h-3.5" />
            <span>Active Transformation Protocol</span>
          </div>

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight">
            WINTER ARC
          </h2>

          <div className="flex items-center gap-2 text-xs text-slate-400 mt-2 font-mono-nums">
            <Calendar className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {startDateStr} &rarr; {endDateStr} ({totalDays} Days)
            </span>
            <button
              onClick={() => setIsEditingDates(!isEditingDates)}
              className="ml-2 text-cyan-400 hover:text-cyan-300 flex items-center gap-1 text-[11px] underline underline-offset-2 cursor-pointer"
            >
              <Edit3 className="w-3 h-3" />
              <span>{isEditingDates ? 'Cancel' : 'Adjust Window'}</span>
            </button>
          </div>
        </div>

        {/* DAY X / 90 Big Stat Badge */}
        <div className="flex items-center gap-4 bg-slate-950/80 border border-cyan-500/30 px-6 py-4 rounded-2xl shadow-[0_0_25px_rgba(34,211,238,0.15)] shrink-0 self-start lg:self-auto">
          <div>
            <div className="text-[11px] font-mono-nums uppercase tracking-widest text-slate-400">
              CURRENT CADENCE
            </div>
            <div className="text-3xl sm:text-4xl font-extrabold font-mono-nums text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 via-white to-cyan-100 drop-shadow-[0_0_15px_rgba(34,211,238,0.4)]">
              DAY {currentDay} / {totalDays}
            </div>
          </div>
        </div>
      </div>

      {/* Date Adjustment Form */}
      {isEditingDates && (
        <form onSubmit={handleSaveDates} className="py-4 border-b border-cyan-500/15 flex flex-wrap items-end gap-3">
          <div>
            <label className="block text-[11px] font-mono-nums uppercase text-slate-300 mb-1">
              Start Date
            </label>
            <input
              type="date"
              value={startDateInput}
              onChange={(e) => setStartDateInput(e.target.value)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <div>
            <label className="block text-[11px] font-mono-nums uppercase text-slate-300 mb-1">
              End Date
            </label>
            <input
              type="date"
              value={endDateInput}
              onChange={(e) => setEndDateInput(e.target.value)}
              className="px-3 py-1.5 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>
          <Button type="submit" size="sm" variant="primary" isLoading={isSaving} icon={<Check className="w-3.5 h-3.5" />}>
            Save Dates
          </Button>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={handleStartToday}
            isLoading={isSaving}
            icon={<PlayCircle className="w-3.5 h-3.5 text-cyan-400" />}
          >
            Start Today (Day 1)
          </Button>
          <Button
            type="button"
            size="sm"
            variant="ghost"
            onClick={() => setIsEditingDates(false)}
            icon={<X className="w-3.5 h-3.5" />}
          >
            Cancel
          </Button>
        </form>
      )}

      {/* Progress Breakdown Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-6">
        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="text-[10px] uppercase font-mono-nums tracking-wider text-slate-400 mb-1">
            Current Day
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono-nums text-white">
            Day {currentDay}
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="text-[10px] uppercase font-mono-nums tracking-wider text-slate-400 mb-1">
            Days Completed
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono-nums text-cyan-300">
            {daysCompleted} Days
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="text-[10px] uppercase font-mono-nums tracking-wider text-slate-400 mb-1">
            Days Remaining
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono-nums text-slate-200">
            {daysRemaining} Days
          </div>
        </div>

        <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <div className="text-[10px] uppercase font-mono-nums tracking-wider text-slate-400 mb-1">
            Percentage
          </div>
          <div className="text-xl sm:text-2xl font-bold font-mono-nums text-white">
            {percentageCompleted}%
          </div>
        </div>
      </div>

      {/* Visual Progress Bar */}
      <div className="pt-2">
        <div className="flex justify-between items-center text-xs font-mono-nums text-slate-400 mb-2">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Cycle Momentum: {percentageCompleted}% Completed</span>
          </span>
          <span className="flex items-center gap-1 text-slate-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-cyan-400" />
            <span>
              {daysRemaining === 0 ? 'Arc Completed' : `${daysRemaining} Days to Cold Crucible Finish`}
            </span>
          </span>
        </div>
        <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-teal-300 rounded-full transition-all duration-700 shadow-[0_0_15px_rgba(34,211,238,0.6)]"
            style={{ width: `${Math.max(percentageCompleted, 2)}%` }}
          />
        </div>
      </div>
    </GlassCard>
  );
};
