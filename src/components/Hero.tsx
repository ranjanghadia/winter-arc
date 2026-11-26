import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from './Button';
import { ARC_CONFIG } from '../config/arcConfig';
import { ArrowRight, Compass, ShieldAlert } from 'lucide-react';

export const Hero: React.FC = () => {
  const navigate = useNavigate();

  const handleStartArc = () => {
    navigate('/register');
  };

  const handleViewProgress = () => {
    const countdownEl = document.getElementById('countdown-section');
    if (countdownEl) {
      countdownEl.scrollIntoView({ behavior: 'smooth' });
    } else {
      navigate('/features');
    }
  };

  return (
    <section className="relative pt-12 pb-16 md:pt-20 md:pb-24 overflow-hidden text-center">
      {/* Subtle radial cold ambient glow */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] md:w-[900px] md:h-[450px] bg-cyan-600/10 blur-[130px] rounded-full -z-10"
      />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Quiet Kicker / Tagline */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900/80 border border-cyan-500/20 text-xs sm:text-sm text-cyan-300 mb-6 backdrop-blur-md shadow-inner">
          <ShieldAlert className="w-3.5 h-3.5 text-cyan-400" />
          <span className="font-medium tracking-wide">
            {ARC_CONFIG.tagline}
          </span>
        </div>

        {/* Marquee Headline */}
        <h1 className="text-5xl sm:text-7xl md:text-8xl font-extrabold tracking-tight text-white mb-6 uppercase">
          <span className="ice-gradient-text drop-shadow-[0_0_35px_rgba(56,189,248,0.25)]">
            {ARC_CONFIG.appName}
          </span>
        </h1>

        {/* Subtitle */}
        <p className="text-lg sm:text-xl md:text-2xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed mb-10 text-balance">
          &ldquo;{ARC_CONFIG.subtitle}&rdquo;
        </p>

        {/* Primary Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 max-w-md mx-auto">
          <Button
            size="lg"
            variant="primary"
            onClick={handleStartArc}
            iconRight={<ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />}
            className="w-full sm:w-auto min-w-[200px]"
          >
            START YOUR ARC
          </Button>

          <Button
            size="lg"
            variant="secondary"
            onClick={handleViewProgress}
            icon={<Compass className="w-4 h-4 text-cyan-400" />}
            className="w-full sm:w-auto min-w-[180px]"
          >
            VIEW PROGRESS
          </Button>
        </div>

        {/* Restrained Social Evidence Bar */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 max-w-xl mx-auto flex items-center justify-around text-center text-xs text-slate-400">
          <div>
            <div className="text-lg font-bold font-mono-nums text-white">90 Days</div>
            <div className="text-slate-500 uppercase tracking-wider text-[11px] mt-0.5">Consecutive Crucible</div>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            <div className="text-lg font-bold font-mono-nums text-cyan-300">0 Excuses</div>
            <div className="text-slate-500 uppercase tracking-wider text-[11px] mt-0.5">Absolute Discipline</div>
          </div>
          <span className="text-slate-700">|</span>
          <div>
            <div className="text-lg font-bold font-mono-nums text-white">Spring 2027</div>
            <div className="text-slate-500 uppercase tracking-wider text-[11px] mt-0.5">Unstoppable Emergence</div>
          </div>
        </div>
      </div>
    </section>
  );
};
