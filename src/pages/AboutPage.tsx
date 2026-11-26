import React from 'react';
import { useNavigate } from 'react-router-dom';
import { GlassCard } from '../components/GlassCard';
import { Button } from '../components/Button';
import { ARC_CONFIG } from '../config/arcConfig';
import { ShieldCheck, Snowflake, ArrowRight, Check, X } from 'lucide-react';

export const AboutPage: React.FC = () => {
  const navigate = useNavigate();

  return (
    <div className="py-12 md:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto mb-16">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/60 border border-cyan-500/25 text-xs text-cyan-300 mb-6 font-mono-nums">
          <Snowflake className="w-3.5 h-3.5" />
          <span>The Winter Manifesto</span>
        </div>
        <h1 className="text-4xl sm:text-6xl font-extrabold text-white tracking-tight mb-6">
          The Philosophy of the Arc
        </h1>
        <p className="text-base sm:text-xl text-slate-300 leading-relaxed text-balance">
          Winter is nature&apos;s ultimate filter. While the crowd slows down, gains weight, and surrenders to seasonal lethargy, the disciplined minority harnesses the dark months to forge an unshakeable edge.
        </p>
      </div>

      {/* Origin Story / The Sacred 90 Days */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-20 items-stretch">
        <GlassCard className="p-8 border-cyan-500/15 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono-nums text-cyan-400 uppercase tracking-widest mb-2">
              Why 90 Days?
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">
              The Seasonal Window of Compounding
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              Ninety days is the biological threshold required to replace chronic behavioral patterns with reflexive instinct. It is long enough to dramatically transform physical body composition and ship production-grade codebases, yet short enough to maintain emergency-level focus.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              When October arrives, sunlight diminishes and temperatures plummet. You can either fight the cold with comfort and escapism, or lean into the friction to harden your mind.
            </p>
          </div>
          <div className="mt-8 pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Oct 01 – Dec 30 · Peak seasonal discipline</span>
          </div>
        </GlassCard>

        <GlassCard className="p-8 border-cyan-500/15 flex flex-col justify-between">
          <div>
            <div className="text-xs font-mono-nums text-cyan-400 uppercase tracking-widest mb-2">
              The Protocol
            </div>
            <h2 className="text-2xl font-bold text-white mb-4">
              Silence. Execution. Sovereign Identity.
            </h2>
            <p className="text-sm text-slate-300 leading-relaxed mb-4">
              Modern culture preaches announcement before execution. We do the opposite. The Winter Arc is conducted in absolute silence. You disappear into the work, execute without an audience, and let your outcomes deliver the verdict in spring.
            </p>
            <p className="text-sm text-slate-300 leading-relaxed">
              No cheat days. No skipped sessions. No excuses when you sit in front of the terminal at 06:00.
            </p>
          </div>
          <div className="mt-8 pt-4 border-t border-slate-800 text-xs text-slate-400 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-cyan-400" />
            <span>Built for engineers, athletes, and builders</span>
          </div>
        </GlassCard>
      </div>

      {/* Comparison Table: Conventional Winter vs Winter Arc */}
      <div className="max-w-4xl mx-auto mb-20">
        <div className="text-center mb-10">
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white mb-3">
            Two Paths Through The Winter
          </h2>
          <p className="text-sm text-slate-400">
            A decisive comparison between conventional complacency and arc discipline.
          </p>
        </div>

        <GlassCard variant="prominent" className="overflow-x-auto p-0">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-950/70">
                <th className="py-4 px-6 font-semibold text-slate-400 font-mono-nums uppercase text-xs">
                  Domain
                </th>
                <th className="py-4 px-6 font-semibold text-slate-400 font-mono-nums uppercase text-xs">
                  Conventional Mentality
                </th>
                <th className="py-4 px-6 font-semibold text-cyan-300 font-mono-nums uppercase text-xs">
                  Winter Arc Protocol
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              <tr>
                <td className="py-4 px-6 font-semibold text-white">Physical Training</td>
                <td className="py-4 px-6 text-slate-400 flex items-center gap-2">
                  <X className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Hibernates, skips cardio, gains unwanted fat</span>
                </td>
                <td className="py-4 px-6 text-cyan-200 flex items-center gap-2 bg-cyan-950/20">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Sub-zero roadwork, progressive overload, lean mass</span>
                </td>
              </tr>
              <tr>
                <td className="py-4 px-6 font-semibold text-white">Technical Output</td>
                <td className="py-4 px-6 text-slate-400 flex items-center gap-2">
                  <X className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Endless tutorial consumption, zero shipped code</span>
                </td>
                <td className="py-4 px-6 text-cyan-200 flex items-center gap-2 bg-cyan-950/20">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Daily production commits, scalable full-stack apps</span>
                </td>
              </tr>
              <tr>
                <td className="py-4 px-6 font-semibold text-white">Digital Consumption</td>
                <td className="py-4 px-6 text-slate-400 flex items-center gap-2">
                  <X className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>5+ hours daily doomscrolling in warm blankets</span>
                </td>
                <td className="py-4 px-6 text-cyan-200 flex items-center gap-2 bg-cyan-950/20">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Aggressive screen-time caps, rigorous books only</span>
                </td>
              </tr>
              <tr>
                <td className="py-4 px-6 font-semibold text-white">New Year&apos;s Arrival</td>
                <td className="py-4 px-6 text-slate-400 flex items-center gap-2">
                  <X className="w-4 h-4 text-rose-500 shrink-0" />
                  <span>Wakes up in January exhausted with empty resolutions</span>
                </td>
                <td className="py-4 px-6 text-cyan-200 flex items-center gap-2 bg-cyan-950/20">
                  <Check className="w-4 h-4 text-cyan-400 shrink-0" />
                  <span>Already 90 days ahead of the global baseline</span>
                </td>
              </tr>
            </tbody>
          </table>
        </GlassCard>
      </div>

      {/* CTA */}
      <div className="text-center max-w-2xl mx-auto pt-8">
        <h3 className="text-2xl font-bold text-white mb-4">
          Ready to accept the challenge?
        </h3>
        <p className="text-slate-400 mb-8 text-sm">
          Join thousands of warriors committing to the {ARC_CONFIG.year} seasonal standard.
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
  );
};
