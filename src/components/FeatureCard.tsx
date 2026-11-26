import React from 'react';
import { GlassCard } from './GlassCard';
import * as LucideIcons from 'lucide-react';

export interface FeatureCardProps {
  iconName: string;
  title: string;
  kicker: string;
  description: string;
  highlight?: string;
  metrics?: string[];
  className?: string;
}

export const FeatureCard: React.FC<FeatureCardProps> = ({
  iconName,
  title,
  kicker,
  description,
  highlight,
  metrics,
  className = '',
}) => {
  // Dynamically resolve icon or fallback
  const IconComponent = (LucideIcons as unknown as Record<string, React.ComponentType<{ className?: string }>>)[
    iconName
  ] || LucideIcons.Sparkles;

  return (
    <GlassCard variant="interactive" className={`p-6 md:p-8 flex flex-col justify-between ${className}`}>
      <div>
        <div className="flex items-center justify-between gap-4 mb-5">
          <div className="h-12 w-12 rounded-xl bg-cyan-500/10 border border-cyan-400/20 flex items-center justify-center text-cyan-400 shadow-[0_0_15px_-3px_rgba(34,211,238,0.25)]">
            <IconComponent className="h-6 w-6" />
          </div>
          {highlight && (
            <span className="text-xs font-mono-nums text-cyan-300/80 uppercase tracking-wider">
              {highlight}
            </span>
          )}
        </div>

        <div className="mb-2 text-xs font-medium tracking-wide uppercase text-slate-400">
          {kicker}
        </div>

        <h3 className="text-xl font-bold text-white tracking-tight mb-3">
          {title}
        </h3>

        <p className="text-sm leading-relaxed text-slate-300 mb-6">
          {description}
        </p>
      </div>

      {metrics && metrics.length > 0 && (
        <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center gap-y-2 gap-x-3 text-xs text-slate-400">
          {metrics.map((metric, idx) => (
            <React.Fragment key={metric}>
              <span className="text-slate-300 font-medium">{metric}</span>
              {idx < metrics.length - 1 && <span className="text-slate-600">·</span>}
            </React.Fragment>
          ))}
        </div>
      )}
    </GlassCard>
  );
};
