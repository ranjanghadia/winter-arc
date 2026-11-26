import React, { useState, useEffect } from 'react';
import { ARC_CONFIG } from '../config/arcConfig';
import { useAuth } from '../context/AuthContext';
import { calculateChallengeMetrics } from '../utils/dateUtils';
import { GlassCard } from './GlassCard';
import { Clock, ShieldCheck, Sparkles } from 'lucide-react';

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  currentDay: number;
  totalDays: number;
  phase: 'pre-arc' | 'in-progress' | 'completed';
  progressPercentage: number;
}

export const Countdown: React.FC<{ className?: string }> = ({ className = '' }) => {
  const { profile } = useAuth();

  const calculateTimeLeft = (): TimeLeft => {
    const now = new Date();
    const startDateStr = profile?.startDate || ARC_CONFIG.startDate;
    const endDateStr = profile?.endDate || ARC_CONFIG.endDate;
    const start = new Date(startDateStr.slice(0, 10) + 'T00:00:00');
    const end = new Date(endDateStr.slice(0, 10) + 'T23:59:59');

    const metrics = calculateChallengeMetrics(startDateStr, endDateStr, profile?.timezone, ARC_CONFIG.totalDays);
    const diffToStart = start.getTime() - now.getTime();
    const diffToEnd = end.getTime() - now.getTime();

    if (diffToStart > 0) {
      // Before start
      const days = Math.floor(diffToStart / (1000 * 60 * 60 * 24));
      const hours = Math.floor((diffToStart / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diffToStart / 1000 / 60) % 60);
      const seconds = Math.floor((diffToStart / 1000) % 60);
      return {
        days,
        hours,
        minutes,
        seconds,
        currentDay: metrics.elapsedChallengeDays,
        totalDays: metrics.totalDays,
        phase: 'pre-arc',
        progressPercentage: 0,
      };
    } else if (diffToEnd > 0) {
      // In progress
      const days = metrics.remainingDays;
      const hours = Math.floor((diffToEnd / (1000 * 60 * 60)) % 24);
      const minutes = Math.floor((diffToEnd / 1000 / 60) % 60);
      const seconds = Math.floor((diffToEnd / 1000) % 60);

      return {
        days,
        hours,
        minutes,
        seconds,
        currentDay: metrics.elapsedChallengeDays,
        totalDays: metrics.totalDays,
        phase: 'in-progress',
        progressPercentage: metrics.completionPercentage,
      };
    } else {
      // Completed
      return {
        days: 0,
        hours: 0,
        minutes: 0,
        seconds: 0,
        currentDay: metrics.totalDays,
        totalDays: metrics.totalDays,
        phase: 'completed',
        progressPercentage: 100,
      };
    }
  };

  const [timeLeft, setTimeLeft] = useState<TimeLeft>(calculateTimeLeft);

  useEffect(() => {
    setTimeLeft(calculateTimeLeft());
    const timer = setInterval(() => {
      setTimeLeft(calculateTimeLeft());
    }, 1000);

    return () => clearInterval(timer);
  }, [profile?.startDate, profile?.endDate, profile?.timezone]);

  const timeUnits = [
    { label: 'DAYS', value: timeLeft.days },
    { label: 'HOURS', value: timeLeft.hours },
    { label: 'MINUTES', value: timeLeft.minutes },
    { label: 'SECONDS', value: timeLeft.seconds },
  ];

  return (
    <GlassCard variant="prominent" className={`p-6 sm:p-8 max-w-4xl mx-auto ${className}`}>
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-cyan-500/15">
        <div className="flex items-center gap-2.5 text-center sm:text-left">
          <div className="p-2 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-400/20">
            <Clock className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              <span>WINTER ARC {ARC_CONFIG.year}</span>
            </h2>
            <div className="text-xs text-slate-400 mt-0.5">
              <span>90-Day Seasonal Crucible</span>
              <span className="mx-2 text-slate-600">·</span>
              <span className="text-cyan-400/90 font-medium">
                {timeLeft.phase === 'in-progress'
                  ? 'Active Transformation Protocol'
                  : timeLeft.phase === 'pre-arc'
                  ? 'Incoming Arc'
                  : 'Arc Victor'}
              </span>
            </div>
          </div>
        </div>

        {/* Day X / 90 Highlight Display */}
        <div className="flex items-center gap-3 bg-slate-950/70 border border-cyan-500/25 px-4 py-2.5 rounded-xl shadow-inner">
          <ShieldCheck className="w-5 h-5 text-cyan-400 shrink-0" />
          <div className="text-right">
            <div className="text-[10px] font-mono-nums uppercase tracking-widest text-slate-400">
              CURRENT CADENCE
            </div>
            <div className="text-lg sm:text-xl font-extrabold font-mono-nums text-transparent bg-clip-text bg-gradient-to-r from-cyan-300 to-white">
              DAY {timeLeft.currentDay} / {timeLeft.totalDays}
            </div>
          </div>
        </div>
      </div>

      {/* Countdown Digits */}
      <div className="py-8">
        <div className="text-center mb-6">
          <span className="text-xs uppercase tracking-widest font-mono-nums text-cyan-300/80">
            {timeLeft.phase === 'in-progress'
              ? 'TIME REMAINING UNTIL RESET & COMPLETION'
              : timeLeft.phase === 'pre-arc'
              ? 'COUNTDOWN TO ARC INITIATION'
              : 'ARC CONCLUDED · PROTOCOL COMPLETE'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4 max-w-2xl mx-auto">
          {timeUnits.map((unit) => (
            <div
              key={unit.label}
              className="bg-slate-950/80 border border-slate-800 hover:border-cyan-500/30 transition-colors p-4 rounded-xl text-center group"
            >
              <div className="text-3xl sm:text-4xl md:text-5xl font-extrabold font-mono-nums text-white group-hover:text-cyan-200 transition-colors">
                {String(unit.value).padStart(2, '0')}
              </div>
              <div className="text-[10px] sm:text-xs font-semibold tracking-wider text-slate-400 mt-2 font-mono-nums">
                {unit.label}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Progress Track */}
      <div className="pt-4 border-t border-cyan-500/10">
        <div className="flex justify-between items-center text-xs font-mono-nums text-slate-400 mb-2">
          <div className="flex items-center gap-1.5 text-cyan-300">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Arc Completion: {timeLeft.progressPercentage}%</span>
          </div>
          <span>
            {timeLeft.phase === 'in-progress'
              ? `${timeLeft.totalDays - timeLeft.currentDay} Days to Forging`
              : `${timeLeft.totalDays} Total Days`}
          </span>
        </div>
        <div className="h-2.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-sky-400 to-teal-300 rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
            style={{ width: `${Math.max(timeLeft.progressPercentage, 2)}%` }}
          />
        </div>
      </div>
    </GlassCard>
  );
};
