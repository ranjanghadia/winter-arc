import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useArcData } from '../../context/ArcDataContext';
import { LEVEL_TIERS } from '../../config/scoringConfig';
import { Flame, Sparkles, Check, AlertCircle } from 'lucide-react';

export const LevelUpModal: React.FC = () => {
  const { isLevelUpModalOpen, newLevelUnlocked, closeLevelUpModal } = useArcData();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [claimError, setClaimError] = useState<string | null>(null);

  if (!isLevelUpModalOpen || !newLevelUnlocked) return null;

  const tier = LEVEL_TIERS.find((t) => t.level === newLevelUnlocked) || LEVEL_TIERS[0];

  const handleClaim = async () => {
    if (isSubmitting) {
      console.log('[LevelUpModal] Claim already in progress. Ignoring duplicate click.');
      return; // Prevent duplicate clicks
    }
    console.log('[LevelUpModal] handleClaim triggered for tier level:', newLevelUnlocked);
    setIsSubmitting(true);
    setClaimError(null);

    try {
      console.log('[LevelUpModal] Awaiting closeLevelUpModal...');
      const result = await closeLevelUpModal();
      console.log('[LevelUpModal] closeLevelUpModal response received:', result);
      if (!result.success) {
        setClaimError(result.error || 'Failed to claim ascension. Please try again.');
      }
    } catch (err: unknown) {
      console.error('[LevelUpModal] Caught exception in handleClaim:', err);
      const message = err instanceof Error ? err.message : 'An unexpected error occurred.';
      setClaimError(message);
    } finally {
      console.log('[LevelUpModal] Finally block reached, resetting isSubmitting to false');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fade-in">
      <div className="w-full max-w-md">
        <GlassCard
          variant="prominent"
          className="p-8 border-cyan-400 text-center relative overflow-hidden shadow-[0_0_50px_rgba(34,211,238,0.3)] space-y-6"
        >
          {/* Subtle cyan background glow */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-48 h-48 bg-cyan-500/20 rounded-full blur-3xl pointer-events-none" />

          {/* Icon */}
          <div className="relative mx-auto w-20 h-20 rounded-2xl bg-cyan-500/20 border-2 border-cyan-400 flex items-center justify-center text-cyan-300 shadow-[0_0_30px_rgba(34,211,238,0.5)]">
            <Flame className="w-10 h-10 fill-cyan-400 stroke-cyan-200 animate-pulse" />
          </div>

          <div className="space-y-2 relative">
            <div className="text-xs font-mono-nums uppercase tracking-widest text-cyan-300 font-extrabold flex items-center justify-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              <span>ASCENSION ACHIEVED</span>
              <Sparkles className="w-3.5 h-3.5" />
            </div>

            <h2 className="text-3xl sm:text-4xl font-black text-white tracking-tight">
              LEVEL {tier.level}
            </h2>

            <div className="text-xl font-extrabold text-cyan-300 font-mono-nums tracking-wider uppercase">
              {tier.title}
            </div>

            <p className="text-xs sm:text-sm text-slate-300 max-w-xs mx-auto leading-relaxed pt-2">
              Your relentless crucible discipline has unlocked a higher tier of consistency. The version of yourself you always wanted is taking form.
            </p>
          </div>

          {claimError && (
            <div className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/50 text-rose-200 text-xs flex items-start gap-2.5 text-left animate-fade-in shadow-inner">
              <AlertCircle className="w-4 h-4 shrink-0 text-rose-400 mt-0.5" />
              <div className="flex-1 space-y-1">
                <div className="font-semibold text-rose-300">Ascension Sync Notice</div>
                <div className="text-[11px] text-rose-200/90 leading-relaxed font-mono-nums break-words">
                  {(() => {
                    try {
                      const parsed = JSON.parse(claimError);
                      if (parsed.error) {
                        return `${parsed.error} (Operation: ${parsed.operationType || 'update'} on ${parsed.path || 'users/profile'})`;
                      }
                    } catch {
                      // plain string
                    }
                    return claimError;
                  })()}
                </div>
              </div>
            </div>
          )}

          <div className="pt-2 relative">
            <Button
              variant="primary"
              size="lg"
              onClick={handleClaim}
              isLoading={isSubmitting}
              disabled={isSubmitting}
              className="w-full min-h-[48px] shadow-[0_0_20px_rgba(34,211,238,0.4)] text-slate-950 font-black cursor-pointer"
              icon={<Check className="w-5 h-5 stroke-[3]" />}
            >
              CLAIM ASCENSION
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
