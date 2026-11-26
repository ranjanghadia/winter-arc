import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { useArcData } from '../../context/ArcDataContext';
import { CheckCircle2, ChevronDown, ChevronUp, Sparkles, HelpCircle, Activity } from 'lucide-react';

export const DailyScoreCard: React.FC = () => {
  const { todayScoreBreakdown } = useArcData();
  const [showFormula, setShowFormula] = useState(false);

  const {
    totalScore,
    status,
    habitsScore,
    habitsMax,
    tasksScore,
    tasksMax,
    studyScore,
    studyMax,
    codingScore,
    codingMax,
    fitnessScore,
    fitnessMax,
  } = todayScoreBreakdown;

  const statusColors = {
    Excellent: 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30',
    Good: 'bg-cyan-500/15 text-cyan-300 border-cyan-500/30',
    Partial: 'bg-amber-500/15 text-amber-300 border-amber-500/30',
    Missed: 'bg-slate-800 text-slate-400 border-slate-700',
  };

  const categories = [
    { label: 'Habits', score: habitsScore, max: habitsMax, color: 'bg-emerald-400' },
    { label: 'Tasks', score: tasksScore, max: tasksMax, color: 'bg-cyan-400' },
    { label: 'Study', score: studyScore, max: studyMax, color: 'bg-blue-400' },
    { label: 'Coding', score: codingScore, max: codingMax, color: 'bg-purple-400' },
    { label: 'Fitness', score: fitnessScore, max: fitnessMax, color: 'bg-amber-400' },
  ];

  return (
    <GlassCard className="p-5 sm:p-7 border-slate-800">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" />
            <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
              Today's Crucible Execution Score
            </span>
          </div>
          <div className="flex items-baseline gap-3">
            <span className="text-4xl sm:text-5xl font-black font-mono-nums text-white">
              {totalScore}
            </span>
            <span className="text-lg font-mono-nums text-slate-500">/ 100</span>
            <span className={`text-xs font-mono-nums font-bold px-2.5 py-1 rounded-full border ${statusColors[status]}`}>
              {status} Output
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowFormula(!showFormula)}
          className="min-h-[44px] px-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-xs font-mono-nums text-slate-300 hover:text-white flex items-center gap-1.5 self-start sm:self-center transition-colors cursor-pointer"
        >
          <HelpCircle className="w-3.5 h-3.5 text-cyan-400" />
          <span>How It's Calculated</span>
          {showFormula ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {/* Category breakdown bars */}
      <div className="grid grid-cols-1 sm:grid-cols-5 gap-3 pt-4">
        {categories.map((cat) => {
          const pct = Math.min(100, Math.round((cat.score / cat.max) * 100));
          return (
            <div key={cat.label} className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 space-y-1.5">
              <div className="flex items-center justify-between text-xs font-mono-nums">
                <span className="text-slate-300 font-bold">{cat.label}</span>
                <span className="text-white font-bold">{cat.score} / {cat.max}</span>
              </div>
              <div className="h-1.5 w-full bg-slate-900 rounded-full overflow-hidden">
                <div
                  className={`h-full ${cat.color} rounded-full transition-all duration-700`}
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Collapsible formula explanation */}
      {showFormula && (
        <div className="mt-4 p-4 rounded-xl bg-slate-950 border border-cyan-500/20 text-xs text-slate-300 space-y-2 leading-relaxed">
          <div className="font-bold text-white flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
            <span>Winter Arc 100-Point Formula</span>
          </div>
          <p className="text-slate-400">
            Scores are normalized based on your active commitments so you are never penalized for uncreated categories:
          </p>
          <ul className="list-disc pl-5 space-y-1 text-slate-300 font-mono text-[11px]">
            <li><strong>Habits:</strong> 30 pts (Proportion of daily atomic habits completed)</li>
            <li><strong>Tasks:</strong> 20 pts (Action items scheduled and finalized today)</li>
            <li><strong>Study:</strong> 25 pts (Target: 2 hours of deep intellectual focus)</li>
            <li><strong>Coding:</strong> 15 pts (Target: 2 algorithmic problems solved)</li>
            <li><strong>Fitness:</strong> 10 pts (Target: 30 minutes of heavy training or roadwork)</li>
            <li><strong>Journal:</strong> +5 bonus pts for radical honesty reflection</li>
          </ul>
        </div>
      )}
    </GlassCard>
  );
};
