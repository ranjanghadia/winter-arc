import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { PlanExercise } from '../../types/workoutPlan';
import { EXERCISE_DATABASE, DatabaseExercise } from '../../data/exerciseDatabase';
import { X, RefreshCw, Check, Dumbbell, Sparkles } from 'lucide-react';

interface ReplaceExerciseModalProps {
  currentExercise: PlanExercise;
  location: string;
  onReplace: (newExercise: PlanExercise) => void;
  onClose: () => void;
}

export const ReplaceExerciseModal: React.FC<ReplaceExerciseModalProps> = ({
  currentExercise,
  location,
  onReplace,
  onClose,
}) => {
  // Find alternatives in database
  const muscle = currentExercise.targetMuscle;

  const candidateExercises = EXERCISE_DATABASE.filter(
    (e) =>
      (e.muscle.toLowerCase().includes(muscle.toLowerCase()) ||
        muscle.toLowerCase().includes(e.muscle.toLowerCase())) &&
      e.name !== currentExercise.name
  );

  // If alternatives were specified on current exercise, make sure they are listed first
  const suggestedNames = currentExercise.alternatives || [];

  const [customName, setCustomName] = useState('');

  const handleSelectReplacement = (dbEx: DatabaseExercise) => {
    const replaced: PlanExercise = {
      ...currentExercise,
      name: dbEx.name,
      targetMuscle: dbEx.muscle,
      category: dbEx.category,
      equipmentNeeded: dbEx.equipment.join(', '),
      cues: dbEx.cues,
      alternatives: dbEx.alternatives,
    };
    onReplace(replaced);
  };

  const handleCustomReplacement = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customName.trim()) return;
    const replaced: PlanExercise = {
      ...currentExercise,
      name: customName.trim(),
    };
    onReplace(replaced);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/80 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-xl bg-[#070e1e] border border-cyan-500/30 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-cyan-500/20 bg-slate-900/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
              <RefreshCw className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-mono-nums uppercase text-cyan-400 font-bold">
                Swap Exercise • {currentExercise.targetMuscle}
              </div>
              <h3 className="text-base font-extrabold text-white">
                Replace "{currentExercise.name}"
              </h3>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Alternatives List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          <div className="text-xs text-slate-400 font-mono-nums uppercase tracking-wider font-bold">
            Recommended Alternatives for {muscle} ({candidateExercises.length} options)
          </div>

          <div className="space-y-2.5">
            {candidateExercises.map((cand) => {
              const isDirectAlternative = suggestedNames.some(
                (name) => name.toLowerCase() === cand.name.toLowerCase()
              );

              return (
                <div
                  key={cand.id}
                  onClick={() => handleSelectReplacement(cand)}
                  className="p-3.5 rounded-xl border border-slate-800 bg-slate-950/80 hover:border-cyan-400/60 hover:bg-slate-900/90 transition-all cursor-pointer flex items-center justify-between gap-3 group"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-extrabold text-white group-hover:text-cyan-200 transition-colors">
                        {cand.name}
                      </span>
                      {isDirectAlternative && (
                        <span className="text-[10px] font-mono-nums uppercase px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-300 border border-cyan-500/30 font-bold flex items-center gap-1">
                          <Sparkles className="w-2.5 h-2.5" />
                          <span>Direct Swap</span>
                        </span>
                      )}
                      <span className="text-[10px] font-mono-nums uppercase px-1.5 py-0.2 rounded bg-slate-900 text-slate-400 border border-slate-800">
                        {cand.category}
                      </span>
                    </div>

                    <div className="text-[11px] text-slate-400 font-mono-nums">
                      Gear: {cand.equipment.join(', ')}
                    </div>

                    {cand.cues && (
                      <p className="text-[11px] text-slate-400 italic line-clamp-1">
                        "{cand.cues}"
                      </p>
                    )}
                  </div>

                  <Button variant="outline" size="sm" className="shrink-0 text-xs py-1">
                    Select
                  </Button>
                </div>
              );
            })}
          </div>

          {/* Custom Name Fallback */}
          <div className="pt-4 border-t border-slate-800">
            <div className="text-xs text-slate-400 font-mono-nums uppercase tracking-wider font-bold mb-2">
              Or Type Custom Exercise Name
            </div>
            <form onSubmit={handleCustomReplacement} className="flex gap-2">
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., Incline Hammer Strength Chest Press"
                className="flex-1 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
              <Button type="submit" variant="primary" size="sm">
                Apply Custom
              </Button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};
