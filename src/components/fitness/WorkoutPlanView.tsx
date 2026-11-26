import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { PersonalizedWorkoutPlan, DailyWorkout, PlanExercise } from '../../types/workoutPlan';
import { ReplaceExerciseModal } from './ReplaceExerciseModal';
import { ActiveWorkoutSessionModal } from './ActiveWorkoutSessionModal';
import {
  Calendar,
  Clock,
  Dumbbell,
  Play,
  Flame,
  CheckCircle2,
  RefreshCw,
  Edit2,
  Trash2,
  ShieldAlert,
  Moon,
  Sparkles,
  Award,
  HeartPulse,
  Activity,
  Layers,
  Check,
  Plus,
  Minus,
} from 'lucide-react';

interface WorkoutPlanViewProps {
  plan: PersonalizedWorkoutPlan;
  onUpdatePlan: (updatedPlan: PersonalizedWorkoutPlan) => Promise<void>;
  onRegenerate: () => void;
  onDeletePlan: () => Promise<void>;
  onLogWorkoutComplete: (summary: {
    durationMinutes: number;
    exercisesLoggedText: string;
    completedSetsCount: number;
  }) => Promise<void>;
}

export const WorkoutPlanView: React.FC<WorkoutPlanViewProps> = ({
  plan,
  onUpdatePlan,
  onRegenerate,
  onDeletePlan,
  onLogWorkoutComplete,
}) => {
  // Determine current day of week (0 = Sunday in JS, so convert to Monday = 0)
  const jsDay = new Date().getDay(); // 0 is Sunday, 1 is Monday
  const todayIndex = jsDay === 0 ? 6 : jsDay - 1; // 0=Monday, ..., 6=Sunday

  const [selectedDayIndex, setSelectedDayIndex] = useState<number>(todayIndex);
  const [activeSessionWorkout, setActiveSessionWorkout] = useState<DailyWorkout | null>(null);
  const [replacingExerciseData, setReplacingExerciseData] = useState<{
    exercise: PlanExercise;
    dayIndex: number;
  } | null>(null);

  const [isEditingInline, setIsEditingInline] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const selectedDay = plan.schedule[selectedDayIndex] || plan.schedule[0];

  const handleExerciseReplaced = async (newEx: PlanExercise) => {
    if (!replacingExerciseData) return;
    const { dayIndex, exercise } = replacingExerciseData;

    const newSchedule = plan.schedule.map((day) => {
      if (day.dayIndex !== dayIndex) return day;
      return {
        ...day,
        exercises: day.exercises.map((ex) => (ex.id === exercise.id ? newEx : ex)),
      };
    });

    const updatedPlan: PersonalizedWorkoutPlan = {
      ...plan,
      schedule: newSchedule,
      updatedAt: new Date().toISOString(),
    };

    setReplacingExerciseData(null);
    setIsSaving(true);
    try {
      await onUpdatePlan(updatedPlan);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAdjustSets = async (dayIndex: number, exId: string, delta: number) => {
    const newSchedule = plan.schedule.map((day) => {
      if (day.dayIndex !== dayIndex) return day;
      return {
        ...day,
        exercises: day.exercises.map((ex) => {
          if (ex.id !== exId) return ex;
          return { ...ex, sets: Math.max(1, Math.min(10, ex.sets + delta)) };
        }),
      };
    });

    const updatedPlan: PersonalizedWorkoutPlan = {
      ...plan,
      schedule: newSchedule,
      updatedAt: new Date().toISOString(),
    };

    await onUpdatePlan(updatedPlan);
  };

  return (
    <div className="space-y-6 sm:space-y-8 animate-in fade-in duration-300">
      {/* 1. Active Plan Overview Header */}
      <GlassCard variant="prominent" className="p-5 sm:p-7 border-cyan-500/25 bg-[#070e1e]/85">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-mono-nums font-black uppercase px-2.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40">
                Active Winter Arc Protocol
              </span>
              <span className="text-xs font-mono-nums uppercase px-2 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-700">
                {plan.goal}
              </span>
              <span className="text-xs font-mono-nums uppercase px-2 py-0.5 rounded-full bg-slate-900 text-slate-300 border border-slate-700">
                {plan.split}
              </span>
              <span className="text-xs font-mono-nums uppercase px-2 py-0.5 rounded-full bg-slate-900 text-cyan-400 border border-slate-700">
                {plan.experience} Level
              </span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {plan.planName}
            </h2>

            <div className="flex items-center gap-4 text-xs font-mono-nums text-slate-400 flex-wrap">
              <span className="flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-cyan-400" />
                <span>{plan.daysPerWeek} Training Days / Week</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-cyan-400" />
                <span>{plan.sessionDuration} Mins / Session</span>
              </span>
              <span className="flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-cyan-400" />
                <span>Location: {plan.location}</span>
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap shrink-0">
            <Button
              onClick={onRegenerate}
              variant="outline"
              size="sm"
              icon={<RefreshCw className="w-3.5 h-3.5" />}
            >
              Re-customize Plan
            </Button>
            <Button
              onClick={() => {
                if (window.confirm('Reset and delete your personalized workout plan?')) {
                  onDeletePlan();
                }
              }}
              variant="ghost"
              size="sm"
              icon={<Trash2 className="w-3.5 h-3.5 text-rose-400" />}
              className="text-rose-400 hover:text-rose-300 hover:bg-rose-950/20"
            >
              Reset
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* 2. Weekly Calendar Protocol (Interactive 7-day display) */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
              Weekly Training Schedule & Calendar
            </h3>
          </div>
          <span className="text-xs text-slate-400 font-mono-nums hidden sm:inline">
            Click any day to view exercises or recovery protocol
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5 sm:gap-3">
          {plan.schedule.map((day) => {
            const isToday = day.dayIndex === todayIndex;
            const isSelected = day.dayIndex === selectedDayIndex;

            return (
              <div
                key={day.dayIndex}
                onClick={() => setSelectedDayIndex(day.dayIndex)}
                className={`p-3.5 sm:p-4 rounded-2xl border transition-all cursor-pointer relative flex flex-col justify-between min-h-[120px] ${
                  isSelected
                    ? 'bg-slate-900 border-cyan-400 shadow-[0_0_20px_rgba(34,211,238,0.25)] ring-1 ring-cyan-400'
                    : isToday
                    ? 'bg-slate-950 border-cyan-500/50 hover:border-cyan-400'
                    : 'bg-slate-950/70 border-slate-800/80 hover:border-slate-700 hover:bg-slate-900/50'
                }`}
              >
                {/* Top Day Header */}
                <div className="flex items-center justify-between gap-1 mb-2">
                  <span className="text-xs font-mono-nums font-black uppercase text-slate-300">
                    {day.dayName.slice(0, 3)}
                  </span>

                  {isToday ? (
                    <span className="text-[10px] font-mono-nums uppercase px-1.5 py-0.2 rounded-full bg-cyan-400 text-slate-950 font-black shadow-sm">
                      Today
                    </span>
                  ) : day.isRestDay ? (
                    <span className="text-[9px] font-mono-nums uppercase px-1.5 py-0.2 rounded bg-slate-900 text-slate-500 border border-slate-800">
                      Rest
                    </span>
                  ) : (
                    <span className="text-[9px] font-mono-nums uppercase px-1.5 py-0.2 rounded bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                      Lift
                    </span>
                  )}
                </div>

                {/* Day Content */}
                <div className="my-1">
                  <div className={`text-xs font-extrabold line-clamp-2 leading-tight ${
                    day.isRestDay ? 'text-slate-400' : 'text-white'
                  }`}>
                    {day.title}
                  </div>
                </div>

                {/* Bottom Day Stat */}
                <div className="mt-2 pt-2 border-t border-slate-850 flex items-center justify-between text-[11px] font-mono-nums text-slate-400">
                  {day.isRestDay ? (
                    <span className="flex items-center gap-1 text-slate-500">
                      <Moon className="w-3 h-3" />
                      <span>Recovery</span>
                    </span>
                  ) : (
                    <span className="flex items-center gap-1 text-cyan-300">
                      <Dumbbell className="w-3 h-3" />
                      <span>{day.exercises.length} Exercises</span>
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* 3. Selected Day Detailed Workout Routine */}
      <GlassCard className="p-5 sm:p-7 border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-mono-nums uppercase text-cyan-400 font-bold">
                {selectedDay.dayName} Protocol
              </span>
              {selectedDay.dayIndex === todayIndex && (
                <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded-full bg-cyan-400 text-slate-950 font-black">
                  Scheduled for Today
                </span>
              )}
            </div>

            <h3 className="text-xl sm:text-2xl font-black text-white">
              {selectedDay.title}
            </h3>

            {!selectedDay.isRestDay && (
              <div className="flex items-center gap-3 text-xs font-mono-nums text-slate-400 mt-1 flex-wrap">
                <span>Target: {selectedDay.targetMuscles.join(', ')}</span>
                <span>•</span>
                <span>Estimated Time: ~{selectedDay.estimatedMinutes} Mins</span>
                <span>•</span>
                <span>{selectedDay.exercises.length} Exercises Planned</span>
              </div>
            )}
          </div>

          {/* Start Workout Button */}
          {!selectedDay.isRestDay && (
            <Button
              onClick={() => setActiveSessionWorkout(selectedDay)}
              variant="primary"
              size="lg"
              icon={<Play className="w-4 h-4 fill-current stroke-0" />}
              className="shadow-[0_0_20px_rgba(34,211,238,0.5)] shrink-0 w-full sm:w-auto"
            >
              Start Workout Session
            </Button>
          )}
        </div>

        {/* If Rest Day: Show Recovery Guidance Protocol */}
        {selectedDay.isRestDay ? (
          <div className="p-5 sm:p-6 rounded-2xl bg-slate-950/80 border border-slate-800/80 space-y-4">
            <div className="flex items-center gap-2.5 text-amber-400">
              <Moon className="w-5 h-5" />
              <h4 className="text-base font-extrabold text-white">
                Physical Recovery & Anabolic Regeneration Protocol
              </h4>
            </div>

            <p className="text-sm text-slate-300 leading-relaxed">
              {selectedDay.recoveryGuidance ||
                'Rest days are when muscular tissue rebuilds, glycogen reloads, and the central nervous system regenerates. Do not neglect hydration, 8 hours of deep sleep, and 1g protein per pound of target bodyweight.'}
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-left">
                <div className="text-xs font-bold text-cyan-300 font-mono-nums uppercase mb-1">
                  1. Sleep Architecture
                </div>
                <div className="text-xs text-slate-400">
                  Target 8–9 hours undisturbed sleep in a pitch dark room. Growth hormone peaks during deep non-REM stages.
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-left">
                <div className="text-xs font-bold text-cyan-300 font-mono-nums uppercase mb-1">
                  2. Active Bloodflow
                </div>
                <div className="text-xs text-slate-400">
                  Complete a 30-minute easy walk, gentle mobility flow, or foam rolling session to flush metabolic waste.
                </div>
              </div>

              <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 text-left">
                <div className="text-xs font-bold text-cyan-300 font-mono-nums uppercase mb-1">
                  3. Nutrition & Water
                </div>
                <div className="text-xs text-slate-400">
                  Drink 3+ liters of mineralized water. Keep protein high to prevent muscle breakdown during recovery.
                </div>
              </div>
            </div>
          </div>
        ) : (
          /* If Workout Day: List Exercises with Sets, Reps, Rest, Cues, and Replace Button */
          <div className="space-y-3.5">
            {selectedDay.exercises.map((ex, idx) => (
              <div
                key={ex.id}
                className="p-4 sm:p-5 rounded-2xl bg-slate-950/70 border border-slate-800/90 hover:border-slate-700 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all"
              >
                {/* Exercise Info */}
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="w-6 h-6 rounded-lg bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono-nums font-black text-xs flex items-center justify-center shrink-0">
                      {idx + 1}
                    </span>
                    <h4 className="text-base font-extrabold text-white">
                      {ex.name}
                    </h4>
                    <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded bg-slate-900 text-cyan-400 border border-cyan-500/20 font-bold">
                      {ex.targetMuscle}
                    </span>
                    <span className="text-[10px] font-mono-nums uppercase px-2 py-0.5 rounded bg-slate-900 text-slate-400 border border-slate-800">
                      {ex.category}
                    </span>
                  </div>

                  {ex.cues && (
                    <p className="text-xs text-slate-300 italic pl-8">
                      💡 {ex.cues}
                    </p>
                  )}

                  <div className="text-[11px] text-slate-400 font-mono-nums pl-8">
                    Equipment: {ex.equipmentNeeded}
                  </div>
                </div>

                {/* Prescriptions (Sets, Reps, Rest) & Adjusters */}
                <div className="flex items-center gap-3 shrink-0 flex-wrap justify-between md:justify-end border-t md:border-t-0 pt-3 md:pt-0 border-slate-900">
                  <div className="flex items-center gap-2">
                    {/* Sets with quick adjust */}
                    <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 flex items-center gap-1.5 font-mono-nums">
                      <button
                        type="button"
                        onClick={() => handleAdjustSets(selectedDay.dayIndex, ex.id, -1)}
                        className="text-slate-400 hover:text-white cursor-pointer px-1 text-xs"
                      >
                        -
                      </button>
                      <span className="text-xs font-black text-white">{ex.sets} Sets</span>
                      <button
                        type="button"
                        onClick={() => handleAdjustSets(selectedDay.dayIndex, ex.id, 1)}
                        className="text-slate-400 hover:text-white cursor-pointer px-1 text-xs"
                      >
                        +
                      </button>
                    </div>

                    <div className="px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono-nums font-black text-cyan-300">
                      {ex.reps} Reps
                    </div>

                    <div className="px-2.5 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono-nums text-slate-400">
                      {ex.restSeconds}s Rest
                    </div>
                  </div>

                  {/* Replace Exercise Button */}
                  <Button
                    onClick={() =>
                      setReplacingExerciseData({
                        exercise: ex,
                        dayIndex: selectedDay.dayIndex,
                      })
                    }
                    variant="outline"
                    size="sm"
                    icon={<RefreshCw className="w-3.5 h-3.5" />}
                    className="text-xs py-1.5"
                  >
                    Swap
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>

      {/* Active Workout Session Modal */}
      {activeSessionWorkout && (
        <ActiveWorkoutSessionModal
          dayWorkout={activeSessionWorkout}
          planName={plan.planName}
          onFinishWorkout={async (summary) => {
            await onLogWorkoutComplete(summary);
            setActiveSessionWorkout(null);
          }}
          onClose={() => setActiveSessionWorkout(null)}
        />
      )}

      {/* Replace Exercise Modal */}
      {replacingExerciseData && (
        <ReplaceExerciseModal
          currentExercise={replacingExerciseData.exercise}
          location={plan.location}
          onReplace={handleExerciseReplaced}
          onClose={() => setReplacingExerciseData(null)}
        />
      )}
    </div>
  );
};
