import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { DailyWorkout, PlanExercise, SessionExerciseLog } from '../../types/workoutPlan';
import { playRestDoneChime, unlockAlarmAudio } from '../../utils/alarmService';
import {
  X,
  Play,
  Check,
  RotateCcw,
  Clock,
  Dumbbell,
  Sparkles,
  Flame,
  Award,
  ChevronRight,
  Plus,
  Minus,
} from 'lucide-react';

interface ActiveWorkoutSessionModalProps {
  dayWorkout: DailyWorkout;
  planName: string;
  onFinishWorkout: (summary: {
    durationMinutes: number;
    exercisesLoggedText: string;
    completedSetsCount: number;
  }) => Promise<void>;
  onClose: () => void;
}

export const ActiveWorkoutSessionModal: React.FC<ActiveWorkoutSessionModalProps> = ({
  dayWorkout,
  planName,
  onFinishWorkout,
  onClose,
}) => {
  const [activeExerciseIndex, setActiveExerciseIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [restSecondsRemaining, setRestSecondsRemaining] = useState<number | null>(null);

  // Initialize exercise logs with empty sets
  const [exerciseLogs, setExerciseLogs] = useState<SessionExerciseLog[]>(() => {
    return dayWorkout.exercises.map((ex) => {
      const parsedReps = parseInt(ex.reps.split('–')[0] || ex.reps) || 10;
      const sets = Array.from({ length: ex.sets }).map((_, idx) => ({
        setNumber: idx + 1,
        weight: 20, // default placeholder
        reps: parsedReps,
        completed: false,
      }));

      return {
        exerciseId: ex.id,
        exerciseName: ex.name,
        targetSets: ex.sets,
        targetReps: ex.reps,
        targetRestSeconds: ex.restSeconds,
        sets,
      };
    });
  });

  const [isFinishing, setIsFinishing] = useState(false);

  // Session elapsed timer
  useEffect(() => {
    const timer = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Rest countdown timer
  useEffect(() => {
    if (restSecondsRemaining === null) return;
    if (restSecondsRemaining <= 0) {
      playRestDoneChime();
      setRestSecondsRemaining(null);
      return;
    }
    const timer = setInterval(() => {
      setRestSecondsRemaining((prev) => (prev !== null && prev > 0 ? prev - 1 : null));
    }, 1000);
    return () => clearInterval(timer);
  }, [restSecondsRemaining]);

  const currentExercise = dayWorkout.exercises[activeExerciseIndex] || dayWorkout.exercises[0];
  const currentLog = exerciseLogs[activeExerciseIndex];

  const toggleSetComplete = (setIdx: number) => {
    if (!currentLog) return;
    const isNowCompleted = !currentLog.sets[setIdx].completed;

    const updatedLogs = [...exerciseLogs];
    updatedLogs[activeExerciseIndex].sets[setIdx].completed = isNowCompleted;
    setExerciseLogs(updatedLogs);

    // If marked complete, trigger rest timer
    if (isNowCompleted) {
      unlockAlarmAudio();
      setRestSecondsRemaining(currentExercise.restSeconds || 75);
    }
  };

  const updateWeight = (setIdx: number, delta: number) => {
    if (!currentLog) return;
    const updatedLogs = [...exerciseLogs];
    const currentWeight = updatedLogs[activeExerciseIndex].sets[setIdx].weight;
    updatedLogs[activeExerciseIndex].sets[setIdx].weight = Math.max(0, currentWeight + delta);
    setExerciseLogs(updatedLogs);
  };

  const updateReps = (setIdx: number, delta: number) => {
    if (!currentLog) return;
    const updatedLogs = [...exerciseLogs];
    const currentR = updatedLogs[activeExerciseIndex].sets[setIdx].reps;
    updatedLogs[activeExerciseIndex].sets[setIdx].reps = Math.max(1, currentR + delta);
    setExerciseLogs(updatedLogs);
  };

  const formatTime = (totalSec: number) => {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleFinish = async () => {
    setIsFinishing(true);
    try {
      const durationMinutes = Math.max(1, Math.round(elapsedSeconds / 60));
      let totalCompletedSets = 0;

      const lines = exerciseLogs.map((log) => {
        const completedSets = log.sets.filter((s) => s.completed);
        totalCompletedSets += completedSets.length;
        if (completedSets.length > 0) {
          const detail = completedSets
            .map((s) => `${s.weight}kg x ${s.reps}`)
            .join(', ');
          return `• ${log.exerciseName}: ${completedSets.length} sets (${detail})`;
        }
        return `• ${log.exerciseName}: ${log.targetSets} sets x ${log.targetReps}`;
      });

      const summaryText = lines.join('\n');

      await onFinishWorkout({
        durationMinutes,
        exercisesLoggedText: summaryText,
        completedSetsCount: totalCompletedSets,
      });
    } finally {
      setIsFinishing(false);
    }
  };

  const totalSetsCount = exerciseLogs.reduce((acc, log) => acc + log.sets.length, 0);
  const completedSetsCount = exerciseLogs.reduce(
    (acc, log) => acc + log.sets.filter((s) => s.completed).length,
    0
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="w-full max-w-4xl max-h-[95vh] bg-[#070e1e] border border-cyan-500/30 rounded-2xl sm:rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 sm:p-5 border-b border-cyan-500/20 bg-slate-900/80 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 border border-cyan-400 flex items-center justify-center text-cyan-300">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="text-[11px] font-mono-nums uppercase text-cyan-400 font-bold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-cyan-400 animate-pulse" />
                <span>Live Training Session</span>
              </div>
              <h2 className="text-base sm:text-lg font-black text-white truncate max-w-[280px] sm:max-w-md">
                {dayWorkout.title}
              </h2>
            </div>
          </div>

          {/* Timers & Controls */}
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 text-center font-mono-nums">
              <div className="text-[10px] text-slate-400 uppercase">Duration</div>
              <div className="text-xs sm:text-sm font-black text-cyan-300">{formatTime(elapsedSeconds)}</div>
            </div>

            <button
              onClick={onClose}
              className="w-9 h-9 rounded-full bg-slate-800/80 hover:bg-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Progress Bar & Rest Timer Pill */}
        <div className="bg-slate-950 px-4 py-2 border-b border-slate-800 flex items-center justify-between gap-4 text-xs font-mono-nums shrink-0">
          <div className="flex items-center gap-2 text-slate-400">
            <span>Overall Progress:</span>
            <span className="text-cyan-400 font-bold">{completedSetsCount} / {totalSetsCount} Sets</span>
          </div>

          {restSecondsRemaining !== null && restSecondsRemaining > 0 && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950 border border-cyan-400 text-cyan-300 font-black animate-pulse">
              <Clock className="w-3.5 h-3.5" />
              <span>Rest Timer: {restSecondsRemaining}s</span>
              <button
                type="button"
                onClick={() => setRestSecondsRemaining((prev) => (prev ? prev + 30 : 30))}
                className="text-[10px] underline ml-1 hover:text-white"
              >
                +30s
              </button>
              <button
                type="button"
                onClick={() => setRestSecondsRemaining(null)}
                className="text-[10px] underline ml-1 hover:text-white"
              >
                Skip
              </button>
            </div>
          )}
        </div>

        {/* Main Content Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Exercise Carousel Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {dayWorkout.exercises.map((ex, idx) => {
              const isActive = activeExerciseIndex === idx;
              const log = exerciseLogs[idx];
              const isAllDone = log && log.sets.every((s) => s.completed);

              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => setActiveExerciseIndex(idx)}
                  className={`px-3 py-2 rounded-xl text-xs font-mono-nums font-bold border shrink-0 transition-all cursor-pointer flex items-center gap-2 ${
                    isActive
                      ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-md'
                      : isAllDone
                      ? 'bg-cyan-950/60 border-cyan-500/40 text-cyan-300'
                      : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  <span>{idx + 1}. {ex.name}</span>
                  {isAllDone && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                </button>
              );
            })}
          </div>

          {/* Current Exercise Detail Card */}
          {currentExercise && currentLog && (
            <GlassCard className="p-4 sm:p-6 border-cyan-500/20 bg-slate-900/60 space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800">
                <div>
                  <div className="text-xs font-mono-nums text-cyan-400 uppercase tracking-wider font-bold">
                    Exercise {activeExerciseIndex + 1} of {dayWorkout.exercises.length} • {currentExercise.targetMuscle}
                  </div>
                  <h3 className="text-lg sm:text-xl font-black text-white mt-0.5">
                    {currentExercise.name}
                  </h3>
                  {currentExercise.cues && (
                    <p className="text-xs text-slate-300 italic mt-1">
                      💡 {currentExercise.cues}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-2 font-mono-nums text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950 text-slate-300 border border-slate-800">
                    Target: {currentExercise.sets} Sets x {currentExercise.reps}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-950 text-slate-300 border border-slate-800">
                    Rest: {currentExercise.restSeconds}s
                  </span>
                </div>
              </div>

              {/* Set Tracking Table */}
              <div className="space-y-2.5">
                <div className="grid grid-cols-12 gap-2 text-[11px] font-mono-nums uppercase tracking-wider text-slate-400 font-bold px-2">
                  <div className="col-span-2 text-center">Set</div>
                  <div className="col-span-5 text-center">Weight (kg / lbs)</div>
                  <div className="col-span-3 text-center">Reps</div>
                  <div className="col-span-2 text-center">Done</div>
                </div>

                {currentLog.sets.map((set, sIdx) => {
                  return (
                    <div
                      key={sIdx}
                      className={`grid grid-cols-12 gap-2 items-center p-2.5 rounded-xl border transition-all ${
                        set.completed
                          ? 'bg-cyan-950/40 border-cyan-500/50 text-white'
                          : 'bg-slate-950/70 border-slate-800 text-slate-300'
                      }`}
                    >
                      {/* Set Number */}
                      <div className="col-span-2 text-center font-mono-nums font-extrabold text-sm text-cyan-400">
                        #{set.setNumber}
                      </div>

                      {/* Weight Adjuster */}
                      <div className="col-span-5 flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateWeight(sIdx, -2.5)}
                          className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <input
                          type="number"
                          value={set.weight}
                          onChange={(e) => {
                            const val = Number(e.target.value) || 0;
                            const updated = [...exerciseLogs];
                            updated[activeExerciseIndex].sets[sIdx].weight = val;
                            setExerciseLogs(updated);
                          }}
                          className="w-14 text-center py-1 rounded-lg bg-slate-900 border border-slate-700 text-sm font-bold font-mono-nums text-white focus:outline-none focus:border-cyan-400"
                        />
                        <button
                          type="button"
                          onClick={() => updateWeight(sIdx, 2.5)}
                          className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Reps Adjuster */}
                      <div className="col-span-3 flex items-center justify-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => updateReps(sIdx, -1)}
                          className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-bold font-mono-nums text-white">
                          {set.reps}
                        </span>
                        <button
                          type="button"
                          onClick={() => updateReps(sIdx, 1)}
                          className="w-7 h-7 rounded-lg bg-slate-900 hover:bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-300 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {/* Checkmark Button */}
                      <div className="col-span-2 flex justify-center">
                        <button
                          type="button"
                          onClick={() => toggleSetComplete(sIdx)}
                          className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all cursor-pointer ${
                            set.completed
                              ? 'bg-cyan-400 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.7)]'
                              : 'bg-slate-900 border border-slate-700 text-slate-500 hover:border-cyan-400 hover:text-white'
                          }`}
                        >
                          <Check className="w-5 h-5 stroke-[3]" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </GlassCard>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-4 sm:p-5 border-t border-cyan-500/20 bg-slate-900/90 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-start">
            <Button
              onClick={() => setActiveExerciseIndex((prev) => Math.max(0, prev - 1))}
              disabled={activeExerciseIndex === 0}
              variant="outline"
              size="sm"
            >
              Previous Exercise
            </Button>
            <Button
              onClick={() => setActiveExerciseIndex((prev) => Math.min(dayWorkout.exercises.length - 1, prev + 1))}
              disabled={activeExerciseIndex === dayWorkout.exercises.length - 1}
              variant="outline"
              size="sm"
            >
              Next Exercise
            </Button>
          </div>

          <Button
            onClick={handleFinish}
            variant="primary"
            size="md"
            disabled={isFinishing}
            icon={<Flame className="w-4 h-4 text-amber-400 fill-amber-400" />}
            className="w-full sm:w-auto shadow-[0_0_20px_rgba(34,211,238,0.4)]"
          >
            {isFinishing ? 'Saving Workout & Awarding XP...' : 'Finish Workout & Award XP (+50 XP)'}
          </Button>
        </div>
      </div>
    </div>
  );
};
