import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useArcData } from '../../context/ArcDataContext';
import { getTodayDateString } from '../../utils/dateUtils';
import { getPreviousDate } from '../../utils/streakUtils';
import { Snowflake, X, ShieldCheck, Check, History } from 'lucide-react';

export const StreakFreezeModal: React.FC = () => {
  const {
    isStreakFreezeModalOpen,
    closeStreakFreezeModal,
    streakFreezesAvailable,
    streakFreezes,
    useStreakFreeze,
    showToast,
  } = useArcData();

  const [isApplying, setIsApplying] = useState(false);
  const todayStr = getTodayDateString();
  const yesterdayStr = getPreviousDate(todayStr);

  if (!isStreakFreezeModalOpen) return null;

  const handleApplyFreeze = async () => {
    if (streakFreezesAvailable <= 0) {
      showToast('No streak freezes available', 'error');
      return;
    }

    setIsApplying(true);
    try {
      await useStreakFreeze(yesterdayStr);
      showToast(`❄️ Streak freeze deployed for ${yesterdayStr}! Chain protected.`, 'success');
      closeStreakFreezeModal();
    } catch {
      showToast('Failed to deploy freeze', 'error');
    } finally {
      setIsApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full max-w-md">
        <GlassCard
          variant="prominent"
          className="p-6 sm:p-8 border-cyan-500/30 rounded-2xl relative space-y-5"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                <Snowflake className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  Winter Arc Streak Freeze
                </h3>
                <div className="text-xs text-slate-400">Preserve discipline momentum</div>
              </div>
            </div>

            <button
              onClick={closeStreakFreezeModal}
              className="p-2 min-h-[44px] min-w-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Status info */}
          <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 space-y-2 text-center">
            <div className="text-3xl font-black font-mono-nums text-white flex items-center justify-center gap-2">
              <Snowflake className="w-6 h-6 text-cyan-400" />
              <span>{streakFreezesAvailable} Available</span>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed max-w-xs mx-auto">
              If unexpected friction or illness struck yesterday, deploy a streak freeze to shield your consecutive chain from resetting.
            </p>
          </div>

          {/* Used history */}
          {streakFreezes.length > 0 && (
            <div className="space-y-1.5">
              <div className="text-[11px] font-mono-nums text-slate-400 flex items-center gap-1">
                <History className="w-3 h-3 text-cyan-400" />
                <span>Used Freezes ({streakFreezes.length})</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {streakFreezes.map((f) => (
                  <span
                    key={f.id}
                    className="text-[10px] font-mono-nums px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800"
                  >
                    ❄️ {f.usedDate}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Action buttons (min 44x44px touch targets) */}
          <div className="pt-2 flex items-center justify-end gap-3 border-t border-slate-800">
            <Button
              variant="ghost"
              size="md"
              onClick={closeStreakFreezeModal}
              className="min-h-[44px]"
            >
              NOT NOW
            </Button>
            <Button
              variant="primary"
              size="md"
              disabled={streakFreezesAvailable <= 0}
              isLoading={isApplying}
              onClick={handleApplyFreeze}
              icon={<ShieldCheck className="w-4 h-4" />}
              className="min-h-[44px]"
            >
              USE FREEZE
            </Button>
          </div>
        </GlassCard>
      </div>
    </div>
  );
};
