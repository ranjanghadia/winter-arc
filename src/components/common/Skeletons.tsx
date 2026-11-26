import React from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { Plus } from 'lucide-react';

export const HabitSkeleton: React.FC = () => {
  return (
    <GlassCard className="p-5 border-slate-800/60 animate-pulse">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl bg-slate-800/80 shrink-0" />
        <div className="flex-1 space-y-2">
          <div className="h-3 w-16 bg-slate-800/70 rounded" />
          <div className="h-4 w-32 bg-slate-800/90 rounded" />
        </div>
      </div>
      <div className="h-6 w-full bg-slate-900/60 rounded mb-4" />
      <div className="grid grid-cols-7 gap-1.5 mb-5">
        {[...Array(7)].map((_, i) => (
          <div key={i} className="h-10 bg-slate-900/60 rounded-lg" />
        ))}
      </div>
      <div className="h-12 w-full bg-slate-800/80 rounded-xl" />
    </GlassCard>
  );
};

export const GoalSkeleton: React.FC = () => {
  return (
    <GlassCard className="p-6 border-slate-800/60 animate-pulse">
      <div className="flex items-center justify-between mb-3">
        <div className="h-3 w-20 bg-slate-800/80 rounded" />
        <div className="h-4 w-12 bg-slate-800/80 rounded" />
      </div>
      <div className="h-5 w-48 bg-slate-800/90 rounded mb-3" />
      <div className="h-3 w-full bg-slate-900/60 rounded mb-4" />
      <div className="space-y-2 mb-4">
        <div className="flex justify-between">
          <div className="h-3 w-24 bg-slate-800/60 rounded" />
          <div className="h-3 w-10 bg-slate-800/60 rounded" />
        </div>
        <div className="h-2 w-full bg-slate-900/80 rounded-full" />
      </div>
      <div className="h-11 w-full bg-slate-800/70 rounded-xl" />
    </GlassCard>
  );
};

export const TaskSkeleton: React.FC = () => {
  return (
    <GlassCard className="p-4 border-slate-800/60 animate-pulse flex items-center justify-between gap-4">
      <div className="flex items-center gap-3 flex-1">
        <div className="w-5 h-5 rounded-lg bg-slate-800/80 shrink-0" />
        <div className="space-y-1.5 flex-1">
          <div className="h-3 w-16 bg-slate-800/60 rounded" />
          <div className="h-4 w-40 bg-slate-800/90 rounded" />
        </div>
      </div>
      <div className="h-4 w-20 bg-slate-800/60 rounded" />
    </GlassCard>
  );
};

export const EmptyState: React.FC<{
  title: string;
  quote: string;
  actionText: string;
  onAction: () => void;
  icon?: React.ReactNode;
}> = ({ title, quote, actionText, onAction, icon }) => {
  return (
    <GlassCard variant="prominent" className="p-8 sm:p-12 text-center max-w-lg mx-auto border-cyan-500/20">
      {icon && (
        <div className="w-14 h-14 rounded-2xl bg-cyan-500/10 border border-cyan-400/25 text-cyan-300 flex items-center justify-center mx-auto mb-4 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
          {icon}
        </div>
      )}
      <h3 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight mb-2">
        {title}
      </h3>
      <p className="text-sm italic text-slate-300 mb-8 max-w-sm mx-auto leading-relaxed">
        &ldquo;{quote}&rdquo;
      </p>
      <Button
        size="lg"
        variant="primary"
        onClick={onAction}
        icon={<Plus className="w-4 h-4" />}
        className="w-full sm:w-auto min-h-[44px]"
      >
        {actionText}
      </Button>
    </GlassCard>
  );
};
