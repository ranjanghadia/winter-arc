import React from 'react';
import { GlassCard } from '../GlassCard';
import { ARC_CONFIG } from '../../config/arcConfig';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { Flame, Trophy, Snowflake, Calendar, ArrowRight, ShieldCheck } from 'lucide-react';

export const OverallPerformanceCard: React.FC = () => {
  const { profile } = useAuth();
  const {
    overallStreak,
    longestStreak,
    streakFreezesAvailable,
    openStreakFreezeModal,
    challengeMetrics,
  } = useArcData();

  const currentDay = challengeMetrics.elapsedChallengeDays;
  const totalDays = challengeMetrics.totalDays;
  const daysCompleted = Math.max(0, currentDay - 1);
  const daysRemaining = challengeMetrics.remainingDays;
  const completionPercent = challengeMetrics.completionPercentage;

  // Circular progress SVG calculations
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (completionPercent / 100) * circumference;

  return (
    <GlassCard variant="prominent" className="p-6 sm:p-8 border-cyan-500/30 bg-[#070e20]/80">
      <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
        {/* Left: Headline & Ring */}
        <div className="flex flex-col sm:flex-row items-center gap-6 text-center sm:text-left w-full lg:w-auto">
          {/* Animated Circular Ring */}
          <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
            <svg className="w-full h-full -rotate-90 transform" viewBox="0 0 128 128">
              {/* Background circle */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-slate-900"
                strokeWidth="10"
                fill="transparent"
              />
              {/* Progress glow circle */}
              <circle
                cx="64"
                cy="64"
                r={radius}
                className="stroke-cyan-400 transition-all duration-1000 ease-out"
                strokeWidth="10"
                strokeDasharray={circumference}
                strokeDashoffset={strokeDashoffset}
                strokeLinecap="round"
                fill="transparent"
                style={{
                  filter: 'drop-shadow(0 0 8px rgba(34, 211, 238, 0.6))',
                }}
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-black font-mono-nums text-white">
                {completionPercent}%
              </span>
              <span className="text-[10px] font-mono-nums uppercase tracking-wider text-cyan-300">
                Completed
              </span>
            </div>
          </div>

          {/* Title & Arc Day */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-center sm:justify-start gap-2">
              <span className="text-xs font-mono-nums uppercase tracking-widest text-cyan-400 font-extrabold flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Winter Arc 2026 Crucible</span>
              </span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight font-mono-nums">
              DAY {currentDay} <span className="text-slate-500 text-2xl font-normal">/ {totalDays}</span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 max-w-sm">
              Discipline now. Become unstoppable later. Every single day compounds into permanent transformation.
            </p>
          </div>
        </div>

        {/* Right: Crucial Statistics Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 w-full lg:w-auto">
          {/* Current Streak */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-amber-500/30 text-center space-y-1">
            <div className="flex items-center justify-center gap-1 text-[11px] font-mono-nums uppercase text-amber-400 font-bold">
              <Flame className="w-3.5 h-3.5" />
              <span>Current</span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono-nums text-white">
              {overallStreak} <span className="text-xs font-normal text-slate-400">days</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono-nums">Unbroken chain</div>
          </div>

          {/* Longest Streak */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-purple-500/30 text-center space-y-1">
            <div className="flex items-center justify-center gap-1 text-[11px] font-mono-nums uppercase text-purple-400 font-bold">
              <Trophy className="w-3.5 h-3.5" />
              <span>Longest</span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono-nums text-white">
              {longestStreak} <span className="text-xs font-normal text-slate-400">days</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono-nums">Arc record</div>
          </div>

          {/* Days Remaining */}
          <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 text-center space-y-1">
            <div className="flex items-center justify-center gap-1 text-[11px] font-mono-nums uppercase text-slate-400 font-bold">
              <Calendar className="w-3.5 h-3.5" />
              <span>Remaining</span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono-nums text-white">
              {daysRemaining} <span className="text-xs font-normal text-slate-400">days</span>
            </div>
            <div className="text-[10px] text-slate-400 font-mono-nums">{daysCompleted} days locked</div>
          </div>

          {/* Streak Freezes */}
          <button
            type="button"
            onClick={openStreakFreezeModal}
            className="p-3.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 hover:border-cyan-400 text-center space-y-1 transition-all group cursor-pointer"
          >
            <div className="flex items-center justify-center gap-1 text-[11px] font-mono-nums uppercase text-cyan-300 font-bold group-hover:text-cyan-200">
              <Snowflake className="w-3.5 h-3.5" />
              <span>Freezes</span>
            </div>
            <div className="text-xl sm:text-2xl font-black font-mono-nums text-white">
              {streakFreezesAvailable} <span className="text-xs font-normal text-slate-400">avail</span>
            </div>
            <div className="text-[10px] text-cyan-400/80 font-mono-nums">Manage shield</div>
          </button>
        </div>
      </div>
    </GlassCard>
  );
};
