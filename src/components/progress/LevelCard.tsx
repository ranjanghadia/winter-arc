import React from 'react';
import { GlassCard } from '../GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { Zap, Award, Sparkles, ArrowRight } from 'lucide-react';

export const LevelCard: React.FC = () => {
  const { currentLevelInfo, totalXp } = useArcData();
  const {
    level,
    title,
    badgeColor,
    currentLevelMinXp,
    nextLevelMinXp,
    progressPercent,
    xpToNextLevel,
  } = currentLevelInfo;

  return (
    <GlassCard className="p-5 sm:p-7 border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
              Spartan Rank & Ascension
            </span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <span className={`text-xs font-mono-nums font-extrabold px-3 py-1 rounded-full border ${badgeColor}`}>
              LEVEL {level} — {title}
            </span>
            <span className="text-2xl sm:text-3xl font-black font-mono-nums text-white">
              {totalXp.toLocaleString()} XP
            </span>
          </div>
        </div>

        <div className="text-right sm:text-right">
          <div className="text-xs font-mono-nums text-cyan-300 font-bold">
            {xpToNextLevel > 0 ? `${xpToNextLevel.toLocaleString()} XP to Next Level` : 'Apex Rank Reached'}
          </div>
          <div className="text-[11px] text-slate-400 font-mono-nums">
            {totalXp.toLocaleString()} / {nextLevelMinXp.toLocaleString()} XP Tier Threshold
          </div>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="pt-4 space-y-2">
        <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
          <div
            className="h-full bg-gradient-to-r from-cyan-500 via-blue-500 to-purple-500 rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex justify-between text-[10px] font-mono-nums text-slate-400">
          <span>{currentLevelMinXp.toLocaleString()} XP (Lv. {level})</span>
          <span>{progressPercent}% Complete</span>
          <span>{nextLevelMinXp.toLocaleString()} XP (Lv. {level + 1})</span>
        </div>
      </div>
    </GlassCard>
  );
};
