import React from 'react';
import { GlassCard } from '../GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { Zap, Calendar, ArrowUpRight, Flame, Code2, BookOpen, Dumbbell, CheckSquare, PenTool } from 'lucide-react';

const TYPE_ICONS = {
  habit: Flame,
  task: CheckSquare,
  study: BookOpen,
  coding: Code2,
  workout: Dumbbell,
  journal: PenTool,
};

export const XpHistoryFeed: React.FC = () => {
  const { xpEvents } = useArcData();

  return (
    <GlassCard className="p-5 sm:p-7 border-slate-800">
      <div className="flex items-center justify-between pb-4 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <Zap className="w-4 h-4 text-cyan-400" />
          <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
            Crucible XP Ledger ({xpEvents.length} Events)
          </h3>
        </div>
        <span className="text-xs text-slate-400 font-mono-nums">
          Anti-farming verified
        </span>
      </div>

      {xpEvents.length === 0 ? (
        <div className="py-10 text-center text-xs text-slate-400 space-y-2">
          <p>No individual XP events recorded yet.</p>
          <div className="text-[11px] text-slate-400 max-w-sm mx-auto">
            Earn XP automatically by checking off habits (+10 XP), executing tasks (+15 XP), studying (+20 XP), solving problems (+25 XP), training (+20 XP), or writing your daily journal (+10 XP).
          </div>
        </div>
      ) : (
        <div className="mt-4 space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
          {xpEvents.slice(0, 30).map((event) => {
            const Icon = TYPE_ICONS[event.type] || Zap;
            return (
              <div
                key={event.id}
                className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-slate-750 flex items-center justify-between gap-3 transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300 shrink-0">
                    <Icon className="w-4 h-4" />
                  </div>
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-white truncate">
                      {event.title}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono-nums flex items-center gap-2">
                      <span className="capitalize">{event.type}</span>
                      <span>•</span>
                      <span>{event.date}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-1 font-mono-nums font-extrabold text-xs text-cyan-300 px-2.5 py-1 rounded-lg bg-cyan-950/60 border border-cyan-500/30 shrink-0">
                  <ArrowUpRight className="w-3 h-3 text-cyan-400" />
                  <span>+{event.xp} XP</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
};
