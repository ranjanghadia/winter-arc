import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Hero } from '../components/Hero';
import { Countdown } from '../components/Countdown';
import { FeatureCard } from '../components/FeatureCard';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { ARC_CONFIG } from '../config/arcConfig';
import {
  Compass,
  Flame,
  ArrowRight,
  Shield,
  Zap,
  Target,
  Dumbbell,
  Code2,
  BookOpen,
  TrendingUp,
  CheckCircle2,
} from 'lucide-react';

export const LandingPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="relative overflow-hidden">
      {/* 1. Hero Section */}
      <Hero />

      {/* 2. Winter Arc Countdown Section */}
      <section id="countdown-section" className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto scroll-mt-24">
        <Countdown />
      </section>

      {/* 3. What is Winter Arc? Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/20 text-xs font-semibold uppercase tracking-widest text-cyan-300 mb-4">
            <Compass className="w-3.5 h-3.5" />
            <span>The Seasonal Doctrine</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-6">
            What is the Winter Arc?
          </h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed text-balance">
            While the modern world retreats into seasonal lethargy, comfort food, and empty promises of January resolutions, the Winter Arc is a conscious 90-day severance from mediocrity. It is an intentional winter crucible of physical training, technical building, and radical focus.
          </p>
        </div>

        {/* 3 Core Laws Bento */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto mb-16">
          <GlassCard className="p-6 md:p-8 flex flex-col justify-between border-cyan-500/15">
            <div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-5">
                <Shield className="w-5 h-5" />
              </div>
              <div className="text-xs uppercase font-mono-nums text-cyan-400/80 mb-1">
                Law 01
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Silence Over Broadcast
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Cease broadcasting intentions on social feeds. True transformations occur in quiet morning frost and late-night terminals without external validation.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400">
              Discipline thrives in privacy
            </div>
          </GlassCard>

          <GlassCard className="p-6 md:p-8 flex flex-col justify-between border-cyan-500/15">
            <div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-5">
                <Flame className="w-5 h-5" />
              </div>
              <div className="text-xs uppercase font-mono-nums text-cyan-400/80 mb-1">
                Law 02
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Zero Zero-Days
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                Every single day without exception commands progress. No matter how brutal or fatigued, you advance the physical, coding, and intellectual dial every 24 hours.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400">
              Momentum compounds relentlessly
            </div>
          </GlassCard>

          <GlassCard className="p-6 md:p-8 flex flex-col justify-between border-cyan-500/15">
            <div>
              <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 mb-5">
                <Zap className="w-5 h-5" />
              </div>
              <div className="text-xs uppercase font-mono-nums text-cyan-400/80 mb-1">
                Law 03
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                Radical Identity Shift
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                90 consecutive days rewires neurological pathways. You do not just achieve goals; you emerge as a fundamentally higher-performing human organism.
              </p>
            </div>
            <div className="mt-6 pt-4 border-t border-slate-800 text-xs text-slate-400">
              Become unrecognizable by spring
            </div>
          </GlassCard>
        </div>
      </section>

      {/* 4. Visual Sections: The 6 Pillars */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-900/80">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/60 border border-cyan-500/20 text-xs font-semibold uppercase tracking-widest text-cyan-300 mb-4">
            <Target className="w-3.5 h-3.5" />
            <span>Structured Domains</span>
          </div>
          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-tight mb-4">
            Six Pillars of Complete Mastery
          </h2>
          <p className="text-base sm:text-lg text-slate-300 leading-relaxed">
            The Winter Arc is holistic. Build your body, fortify your mind, and engineer software that commands market respect.
          </p>
        </div>

        {/* Pillars Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ARC_CONFIG.pillars.map((pillar) => (
            <FeatureCard
              key={pillar.id}
              iconName={pillar.icon}
              title={pillar.title}
              kicker={pillar.kicker}
              description={pillar.description}
              highlight={pillar.highlight}
              metrics={pillar.metrics}
            />
          ))}
        </div>
      </section>

      {/* 5. The 90-Day Trajectory Overview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-slate-900/80">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-white mb-4">
              The 90-Day Transformation Roadmap
            </h2>
            <p className="text-sm sm:text-base text-slate-300">
              Each 30-day block serves a distinct psychological and physical milestone.
            </p>
          </div>

          <div className="space-y-6">
            <GlassCard className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-cyan-500/10">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center font-mono-nums font-extrabold text-cyan-300 shrink-0">
                  01
                </div>
                <div>
                  <div className="text-xs uppercase font-mono-nums text-cyan-400 tracking-wider">
                    Days 1 – 30
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">
                    The Severance & Foundation
                  </h3>
                  <p className="text-sm text-slate-300 max-w-xl">
                    Purge digital dopamine, establish 05:30 wake standard, lock in baseline training volume, and inaugurate daily GitHub commit streaks.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-nums text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Habit Inscription</span>
              </div>
            </GlassCard>

            <GlassCard className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-cyan-500/10">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center font-mono-nums font-extrabold text-cyan-300 shrink-0">
                  02
                </div>
                <div>
                  <div className="text-xs uppercase font-mono-nums text-cyan-400 tracking-wider">
                    Days 31 – 60
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">
                    The Dark Tunnel Crucible
                  </h3>
                  <p className="text-sm text-slate-300 max-w-xl">
                    When novelty evaporates and winter chill sets in, pure discipline takes over. Deep production codebase building, heavy lifts, and sub-zero outdoor conditioning.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-nums text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Discipline Mastery</span>
              </div>
            </GlassCard>

            <GlassCard className="p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-cyan-500/10">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 rounded-xl bg-cyan-950 border border-cyan-500/30 flex items-center justify-center font-mono-nums font-extrabold text-cyan-300 shrink-0">
                  03
                </div>
                <div>
                  <div className="text-xs uppercase font-mono-nums text-cyan-400 tracking-wider">
                    Days 61 – 90
                  </div>
                  <h3 className="text-lg font-bold text-white mb-1">
                    The Unstoppable Emergence
                  </h3>
                  <p className="text-sm text-slate-300 max-w-xl">
                    Compound output crystallizes. Ship full-stack apps to production, achieve peak strength-to-weight ratio, and cement an enduring mental armor.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono-nums text-slate-400 bg-slate-900/80 px-3 py-1.5 rounded-lg border border-slate-800 shrink-0">
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Metamorphosis</span>
              </div>
            </GlassCard>
          </div>
        </div>
      </section>

      {/* 6. High-Conversion CTA Banner */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
        <GlassCard variant="prominent" className="p-8 sm:p-12 text-center relative overflow-hidden">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-96 h-96 bg-cyan-500/15 blur-3xl rounded-full"
          />

          <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white mb-4 tracking-tight">
            Stop Negotiating With Your Future Self.
          </h2>

          <p className="text-base sm:text-lg text-slate-300 max-w-2xl mx-auto mb-8 leading-relaxed">
            90 days will pass regardless. In three months, you will either possess the compounding proof of your discipline, or another list of regrets.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button
              size="lg"
              variant="primary"
              onClick={() => navigate('/register')}
              iconRight={<ArrowRight className="w-4 h-4" />}
              className="w-full sm:w-auto min-w-[220px]"
            >
              CREATE MY ARC
            </Button>
            <Button
              size="lg"
              variant="secondary"
              onClick={() => navigate('/about')}
              className="w-full sm:w-auto"
            >
              READ THE MANIFESTO
            </Button>
          </div>
        </GlassCard>
      </section>
    </div>
  );
};
