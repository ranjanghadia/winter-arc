import React from 'react';
import { GlassCard } from '../GlassCard';

export interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle: string;
  icon: React.ReactNode;
  accentColor?: 'cyan' | 'amber' | 'emerald' | 'blue' | 'purple' | 'rose';
  progress?: number; // 0 - 100
  badge?: string;
  onClick?: () => void;
}

export const MetricCard: React.FC<MetricCardProps> = ({
  title,
  value,
  subtitle,
  icon,
  accentColor = 'cyan',
  progress,
  badge,
  onClick,
}) => {
  const colorMap = {
    cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-400/25',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-400/25',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-400/25',
    blue: 'text-blue-400 bg-blue-500/10 border-blue-400/25',
    purple: 'text-purple-400 bg-purple-500/10 border-purple-400/25',
    rose: 'text-rose-400 bg-rose-500/10 border-rose-400/25',
  };

  const barColorMap = {
    cyan: 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.5)]',
    amber: 'bg-amber-400 shadow-[0_0_10px_rgba(251,191,36,0.5)]',
    emerald: 'bg-emerald-400 shadow-[0_0_10px_rgba(52,211,153,0.5)]',
    blue: 'bg-blue-400 shadow-[0_0_10px_rgba(96,165,250,0.5)]',
    purple: 'bg-purple-400 shadow-[0_0_10px_rgba(192,132,252,0.5)]',
    rose: 'bg-rose-400 shadow-[0_0_10px_rgba(251,113,133,0.5)]',
  };

  return (
    <GlassCard
      variant="interactive"
      onClick={onClick}
      className="p-5 sm:p-6 flex flex-col justify-between"
    >
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div className="flex items-center gap-3">
            <div
              className={`w-10 h-10 rounded-xl border flex items-center justify-center ${colorMap[accentColor]}`}
            >
              {icon}
            </div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 font-mono-nums">
              {title}
            </span>
          </div>
          {badge && (
            <span className="text-[11px] font-mono-nums px-2 py-0.5 rounded-md bg-slate-900 border border-slate-800 text-slate-300">
              {badge}
            </span>
          )}
        </div>

        <div className="text-2xl sm:text-3xl font-extrabold text-white font-mono-nums tracking-tight mb-1">
          {value}
        </div>
        <div className="text-xs text-slate-400 leading-normal">{subtitle}</div>
      </div>

      {progress !== undefined && (
        <div className="mt-4 pt-3 border-t border-slate-800/80">
          <div className="flex justify-between items-center text-[10px] font-mono-nums text-slate-400 mb-1.5">
            <span>Progress</span>
            <span>{Math.round(progress)}%</span>
          </div>
          <div className="h-1.5 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800/80">
            <div
              className={`h-full rounded-full transition-all duration-500 ${barColorMap[accentColor]}`}
              style={{ width: `${Math.min(Math.max(progress, 0), 100)}%` }}
            />
          </div>
        </div>
      )}
    </GlassCard>
  );
};
