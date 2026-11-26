import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { ARC_CONFIG } from '../config/arcConfig';
import {
  Target,
  Flame,
  TrendingUp,
  Code2,
  Dumbbell,
  BookOpen,
  ArrowRight,
  Sparkles,
  Layers,
  Calendar,
} from 'lucide-react';

export const FeaturesPage: React.FC = () => {
  const [selectedPillarId, setSelectedPillarId] = useState<string>('goals');
  const navigate = useNavigate();

  const iconMap: Record<string, React.ReactNode> = {
    goals: <Target className="w-5 h-5 text-cyan-400" />,
    habits: <Flame className="w-5 h-5 text-cyan-400" />,
    progress: <TrendingUp className="w-5 h-5 text-cyan-400" />,
    coding: <Code2 className="w-5 h-5 text-cyan-400" />,
    fitness: <Dumbbell className="w-5 h-5 text-cyan-400" />,
    study: <BookOpen className="w-5 h-5 text-cyan-400" />,
  };

  const selectedPillar = ARC_CONFIG.pillars.find((p) => p.id === selectedPillarId) || ARC_CONFIG.pillars[0];

  return (
    <div className="py-12 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/25 text-xs text-cyan-300 mb-6 font-mono-nums">
          <Layers className="w-3.5 h-3.5" />
          <span>Core Capabilities & Protocols</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-6">
          System Architecture
        </h1>
        <p className="text-base sm:text-xl text-slate-300 leading-relaxed text-balance">
          The Winter Arc architecture is split across six non-negotiable operational disciplines, designed to maintain unbroken momentum through the freezing months.
        </p>
      </div>

      {/* Interactive Segmented Selector for Disciplines */}
      <div className="max-w-4xl mx-auto mb-12">
        <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 bg-slate-900/80 border border-slate-800 rounded-2xl backdrop-blur-md">
          {ARC_CONFIG.pillars.map((pillar) => {
            const isSelected = pillar.id === selectedPillarId;
            return (
              <button
                key={pillar.id}
                onClick={() => setSelectedPillarId(pillar.id)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? 'bg-cyan-500 text-slate-950 shadow-[0_0_20px_rgba(34,211,238,0.4)] scale-100'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <span className={isSelected ? 'text-slate-950' : 'text-cyan-400'}>
                  {iconMap[pillar.id]}
                </span>
                <span>{pillar.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Selected Pillar Feature Showcase */}
      <div className="max-w-4xl mx-auto mb-20">
        <GlassCard variant="prominent" className="p-8 sm:p-12 border-cyan-500/25 relative overflow-hidden">
          <div className="flex flex-col md:flex-row items-start justify-between gap-8 mb-8 pb-8 border-b border-cyan-500/15">
            <div>
              <div className="text-xs font-mono-nums uppercase tracking-widest text-cyan-400 mb-2">
                Operational Discipline: {selectedPillar.kicker}
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-white mb-4">
                {selectedPillar.title}
              </h2>
              <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
                {selectedPillar.description}
              </p>
            </div>
            <div className="px-4 py-2 rounded-xl bg-slate-950 border border-cyan-500/30 text-cyan-300 text-xs font-mono-nums whitespace-nowrap shrink-0">
              {selectedPillar.highlight}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
            {selectedPillar.metrics.map((metric, idx) => (
              <div
                key={metric}
                className="bg-slate-950/70 border border-slate-800 p-4 rounded-xl"
              >
                <div className="text-[11px] font-mono-nums text-cyan-400 uppercase tracking-wider mb-1">
                  Metric {idx + 1}
                </div>
                <div className="text-sm font-semibold text-white">
                  {metric}
                </div>
              </div>
            ))}
          </div>

          <div className="p-4 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-slate-300 flex items-center gap-3">
            <Sparkles className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>
              Detailed tracking dashboard, habit matrices, and daily metric logging are scheduled for forthcoming development stages.
            </span>
          </div>
        </GlassCard>
      </div>

      {/* Grid of All Six Disciplines at a Glance */}
      <div className="max-w-6xl mx-auto mb-20">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
            The 6 Pillars at a Glance
          </h2>
          <p className="text-sm text-slate-400">
            A comprehensive matrix designed for high-agency performers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ARC_CONFIG.pillars.map((pillar) => (
            <GlassCard
              key={pillar.id}
              className={`p-6 flex flex-col justify-between cursor-pointer border ${
                selectedPillarId === pillar.id
                  ? 'border-cyan-400/60 bg-slate-900/90 shadow-[0_0_20px_rgba(34,211,238,0.2)]'
                  : 'border-slate-800 hover:border-cyan-500/30'
              }`}
              onClick={() => setSelectedPillarId(pillar.id)}
            >
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div className="p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-400/20">
                    {iconMap[pillar.id]}
                  </div>
                  <span className="text-xs font-mono-nums text-slate-400 uppercase">
                    {pillar.highlight}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{pillar.title}</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-4">
                  {pillar.description}
                </p>
              </div>

              <div className="pt-3 border-t border-slate-800 text-[11px] text-cyan-400 font-mono-nums flex items-center justify-between">
                <span>View specification</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </div>
            </GlassCard>
          ))}
        </div>
      </div>

      {/* Bottom CTA */}
      <div className="text-center max-w-2xl mx-auto pt-8">
        <div className="p-8 rounded-2xl bg-gradient-to-b from-cyan-950/40 to-slate-950 border border-cyan-500/20">
          <Calendar className="w-8 h-8 text-cyan-400 mx-auto mb-4" />
          <h3 className="text-2xl font-bold text-white mb-2">
            The Winter Arc Clock is Running
          </h3>
          <p className="text-slate-400 mb-6 text-sm">
            Step 1 is ready. Secure your profile and prepare your tracking regimen.
          </p>
          <Button
            size="lg"
            variant="primary"
            onClick={() => navigate('/register')}
            iconRight={<ArrowRight className="w-4 h-4" />}
          >
            START YOUR ARC
          </Button>
        </div>
      </div>
    </div>
  );
};
