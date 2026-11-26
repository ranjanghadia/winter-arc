import React, { useState, useEffect } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { deleteWorkout, createWorkout } from '../../firebase/fitnessService';
import {
  saveUserWorkoutPlan,
  deleteUserWorkoutPlan,
  subscribeUserWorkoutPlan,
} from '../../firebase/workoutPlanService';
import { PersonalizedWorkoutPlan } from '../../types/workoutPlan';
import { WorkoutPlanWizard } from '../../components/fitness/WorkoutPlanWizard';
import { WorkoutPlanView } from '../../components/fitness/WorkoutPlanView';
import { getTodayDateString } from '../../utils/dateUtils';
import {
  Dumbbell,
  Flame,
  Plus,
  Trash2,
  Edit2,
  Calendar,
  Clock,
  TrendingUp,
  Activity,
  Heart,
  Sparkles,
  SlidersHorizontal,
  FileText,
  RotateCcw,
  CheckCircle2,
  ArrowRight,
  Shield,
  Layers,
} from 'lucide-react';

export const FitnessPage: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    workouts,
    isLoadingFitness,
    todayWorkoutMinutes,
    openAddWorkout,
    openEditWorkout,
    showToast,
    awardUserXp,
  } = useArcData();

  const [activeTab, setActiveTab] = useState<'plan' | 'logs'>('plan');
  const [activePlan, setActivePlan] = useState<PersonalizedWorkoutPlan | null>(null);
  const [isLoadingPlan, setIsLoadingPlan] = useState<boolean>(true);
  const [isWizardOpen, setIsWizardOpen] = useState<boolean>(false);
  const [selectedTypeFilter, setSelectedTypeFilter] = useState<string>('All');

  // Subscribe to user's personalized workout plan from Firebase
  useEffect(() => {
    if (!firebaseUser) {
      setIsLoadingPlan(false);
      return;
    }

    const unsubscribe = subscribeUserWorkoutPlan(
      firebaseUser.uid,
      (plan) => {
        setActivePlan(plan);
        setIsLoadingPlan(false);
      },
      (err) => {
        console.error('Error fetching workout plan', err);
        setIsLoadingPlan(false);
      }
    );

    return () => unsubscribe();
  }, [firebaseUser]);

  // Handler when plan is generated from 3-step wizard
  const handlePlanGenerated = async (newPlan: PersonalizedWorkoutPlan) => {
    if (!firebaseUser) return;
    try {
      await saveUserWorkoutPlan(firebaseUser.uid, newPlan);
      setActivePlan(newPlan);
      setIsWizardOpen(false);
      showToast('Personalized Winter Arc Workout Plan saved!', 'success');
    } catch {
      showToast('Failed to save workout plan', 'error');
    }
  };

  // Handler when user edits plan (swaps exercise, adjusts sets, etc.)
  const handleUpdatePlan = async (updatedPlan: PersonalizedWorkoutPlan) => {
    if (!firebaseUser) return;
    try {
      await saveUserWorkoutPlan(firebaseUser.uid, updatedPlan);
      setActivePlan(updatedPlan);
      showToast('Workout plan updated and synced', 'success');
    } catch {
      showToast('Failed to update workout plan', 'error');
    }
  };

  // Handler when user resets plan
  const handleDeletePlan = async () => {
    if (!firebaseUser) return;
    try {
      await deleteUserWorkoutPlan(firebaseUser.uid);
      setActivePlan(null);
      setIsWizardOpen(false);
      showToast('Workout plan reset', 'info');
    } catch {
      showToast('Failed to reset workout plan', 'error');
    }
  };

  // Handler when user finishes live workout session
  const handleLogWorkoutComplete = async (summary: {
    durationMinutes: number;
    exercisesLoggedText: string;
    completedSetsCount: number;
  }) => {
    if (!firebaseUser) return;
    try {
      const todayStr = getTodayDateString();
      const newWo = await createWorkout(firebaseUser.uid, {
        type: 'Strength',
        duration: summary.durationMinutes,
        exercises: summary.exercisesLoggedText,
        notes: `Completed personalized session (${summary.completedSetsCount} sets logged)`,
        date: todayStr,
      });

      await awardUserXp(
        'workout',
        newWo.id,
        `Completed Personalized Arc Session (${summary.durationMinutes}m)`,
        50,
        todayStr
      );

      showToast(`Training session archived! +50 XP awarded`, 'success');
    } catch {
      showToast('Failed to archive session record', 'error');
    }
  };

  const handleDelete = async (id: string, type: string) => {
    if (!firebaseUser) return;
    if (window.confirm(`Delete ${type} workout entry?`)) {
      try {
        await deleteWorkout(firebaseUser.uid, id);
        showToast('Workout entry deleted', 'info');
      } catch {
        showToast('Failed to delete workout', 'error');
      }
    }
  };

  const filteredWorkouts = selectedTypeFilter === 'All'
    ? workouts
    : workouts.filter((w) => w.type === selectedTypeFilter);

  const totalWorkoutMinutes = workouts.reduce((acc, w) => acc + (w.duration || 0), 0);
  const totalWorkoutHours = (totalWorkoutMinutes / 60).toFixed(1);

  const strengthCount = workouts.filter((w) => w.type === 'Strength').length;
  const runningCount = workouts.filter((w) => w.type === 'Running').length;
  const cardioCount = workouts.filter((w) => w.type === 'Walking' || w.type === 'Cycling').length;

  return (
    <div className="space-y-6 sm:space-y-8 pb-12 animate-in fade-in duration-200">
      {/* 1. Header & Primary Navigation Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-1.5 mb-1">
            <Dumbbell className="w-3.5 h-3.5" />
            <span>Bodily Dominance & Physical Iron</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Fitness & Training Protocol
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Personalized weekly routines, live workout logging, and progressive overload.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex items-center gap-2 p-1 rounded-2xl bg-slate-900/90 border border-slate-800 shrink-0">
          <button
            type="button"
            onClick={() => setActiveTab('plan')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-mono-nums font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'plan'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Personalized Workout Plan</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('logs')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-mono-nums font-bold flex items-center gap-2 transition-all cursor-pointer ${
              activeTab === 'logs'
                ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <FileText className="w-3.5 h-3.5" />
            <span>Training Logs ({workouts.length})</span>
          </button>
        </div>
      </div>

      {/* TAB 1: PERSONALIZED WORKOUT PLAN */}
      {activeTab === 'plan' && (
        <div className="space-y-6">
          {isLoadingPlan ? (
            <GlassCard className="p-12 text-center text-slate-400 text-xs font-mono-nums">
              Loading your personalized Arc workout plan...
            </GlassCard>
          ) : isWizardOpen ? (
            <WorkoutPlanWizard
              userId={firebaseUser?.uid || 'guest'}
              initialPlan={activePlan}
              onPlanGenerated={handlePlanGenerated}
              onCancel={activePlan ? () => setIsWizardOpen(false) : undefined}
            />
          ) : activePlan ? (
            <WorkoutPlanView
              plan={activePlan}
              onUpdatePlan={handleUpdatePlan}
              onRegenerate={() => setIsWizardOpen(true)}
              onDeletePlan={handleDeletePlan}
              onLogWorkoutComplete={handleLogWorkoutComplete}
            />
          ) : (
            /* Empty State: Prompt User to build plan via 3 Steps */
            <GlassCard variant="prominent" className="p-6 sm:p-10 border-cyan-500/30 bg-[#070e1e]/90 text-center space-y-6">
              <div className="w-16 h-16 rounded-3xl bg-cyan-500/15 border border-cyan-400/50 flex items-center justify-center text-cyan-300 mx-auto shadow-[0_0_30px_rgba(34,211,238,0.3)]">
                <Dumbbell className="w-8 h-8" />
              </div>

              <div className="max-w-xl mx-auto space-y-2">
                <span className="text-xs font-mono-nums uppercase text-cyan-400 font-bold tracking-widest">
                  Custom Arc Blueprint
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-white">
                  Forge Your Personalized Workout Plan
                </h2>
                <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Generate an individualized weekly training protocol in 3 simple steps: choose your training goal, select your workout split, and personalize your experience, gear, and schedule.
                </p>
              </div>

              {/* 3 Step Preview Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-4xl mx-auto text-left pt-2">
                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-mono-nums text-cyan-400 font-black uppercase">
                    Step 1: Training Goal
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    Target Physiology
                  </div>
                  <div className="text-xs text-slate-400">
                    Muscle Building, Aesthetic Physique, Strength, Fat Loss, General Fitness, or Athletic Performance.
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-mono-nums text-cyan-400 font-black uppercase">
                    Step 2: Workout Split
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    Smart Recommendations
                  </div>
                  <div className="text-xs text-slate-400">
                    Full Body, Push/Pull/Legs, Upper/Lower, Bro Split, Home Workout, or Gym Workout.
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
                  <div className="text-xs font-mono-nums text-cyan-400 font-black uppercase">
                    Step 3: Personalization
                  </div>
                  <div className="text-sm font-extrabold text-white">
                    Weekly Calendar Protocol
                  </div>
                  <div className="text-xs text-slate-400">
                    Sets, reps, rest, exercise swap options, interactive tracker, and recovery guidance.
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <Button
                  onClick={() => setIsWizardOpen(true)}
                  variant="primary"
                  size="lg"
                  icon={<ArrowRight className="w-4 h-4" />}
                  className="shadow-[0_0_25px_rgba(34,211,238,0.5)] min-h-[48px] px-8 text-sm"
                >
                  Start Workout Plan Generator
                </Button>
              </div>
            </GlassCard>
          )}
        </div>
      )}

      {/* TAB 2: TRAINING LOGS & ARCHIVES (Preserved existing feature) */}
      {activeTab === 'logs' && (
        <div className="space-y-6 sm:space-y-8">
          {/* Action Header for Logging */}
          <div className="flex justify-end">
            <Button
              onClick={() => openAddWorkout('Strength')}
              variant="primary"
              size="md"
              icon={<Plus className="w-4 h-4 stroke-[3]" />}
              className="min-h-[44px] shrink-0 w-full sm:w-auto"
            >
              Log Workout Session
            </Button>
          </div>

          {/* Today's Physical Conditioning Banner */}
          <GlassCard variant="prominent" className="p-5 sm:p-7 border-cyan-500/25 bg-[#070e1e]/80">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 items-center">
              {/* Today's Training */}
              <div className="space-y-1 md:border-r md:border-slate-800 pr-4">
                <div className="flex items-center gap-2">
                  <Flame className="w-4 h-4 text-amber-400" />
                  <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
                    Today's Training
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold font-mono-nums text-white">
                  {todayWorkoutMinutes} <span className="text-sm font-normal text-slate-400">mins</span>
                </div>
                <div className="text-xs font-mono-nums text-cyan-300">
                  {todayWorkoutMinutes > 0 ? '🔥 Physical iron forged today' : 'No workout logged yet today'}
                </div>
              </div>

              {/* All-time volume */}
              <div className="space-y-1 md:border-r md:border-slate-800 pr-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-cyan-400" />
                  <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
                    Total Arc Volume
                  </span>
                </div>
                <div className="text-3xl sm:text-4xl font-extrabold font-mono-nums text-white">
                  {totalWorkoutHours} <span className="text-sm font-normal text-slate-400">hours</span>
                </div>
                <div className="text-xs text-slate-400 font-mono-nums">
                  Across {workouts.length} total sessions
                </div>
              </div>

              {/* Quick Presets */}
              <div className="md:col-span-2 space-y-2">
                <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
                  Rapid Training Log
                </span>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => openAddWorkout('Strength')}
                    className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400 text-center transition-all group cursor-pointer"
                  >
                    <div className="text-xs text-cyan-300 font-bold font-mono-nums uppercase group-hover:text-white">
                      + Strength
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-nums mt-0.5">
                      {strengthCount} logged
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openAddWorkout('Running')}
                    className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400 text-center transition-all group cursor-pointer"
                  >
                    <div className="text-xs text-cyan-300 font-bold font-mono-nums uppercase group-hover:text-white">
                      + Roadwork
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-nums mt-0.5">
                      {runningCount} runs
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openAddWorkout('Walking')}
                    className="p-3 rounded-xl bg-slate-900/80 border border-slate-700 hover:border-cyan-400 text-center transition-all group cursor-pointer"
                  >
                    <div className="text-xs text-cyan-300 font-bold font-mono-nums uppercase group-hover:text-white">
                      + Cardio
                    </div>
                    <div className="text-[11px] text-slate-400 font-mono-nums mt-0.5">
                      {cardioCount} sessions
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Workout History & Filter */}
          <GlassCard className="p-5 sm:p-7 border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
                  Training Session Archives ({filteredWorkouts.length})
                </h3>
              </div>

              {/* Filter Pills */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
                {['All', 'Strength', 'Running', 'Walking', 'Cycling', 'Sports'].map((ft) => (
                  <button
                    key={ft}
                    type="button"
                    onClick={() => setSelectedTypeFilter(ft)}
                    className={`min-h-[44px] px-3 py-1 rounded-xl text-xs font-mono-nums font-bold border transition-all cursor-pointer ${
                      selectedTypeFilter === ft
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                    }`}
                  >
                    {ft}
                  </button>
                ))}
              </div>
            </div>

            {isLoadingFitness ? (
              <div className="py-12 text-center text-xs text-slate-400">Loading workout logs...</div>
            ) : filteredWorkouts.length === 0 ? (
              <div className="py-12 text-center text-xs text-slate-400 space-y-2">
                <p>No training sessions recorded for this filter yet.</p>
                <button
                  onClick={() => openAddWorkout('Strength')}
                  className="text-cyan-400 hover:underline font-bold cursor-pointer"
                >
                  + Log your first workout session now
                </button>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {filteredWorkouts.map((workout) => (
                  <div
                    key={workout.id}
                    className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
                  >
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono-nums px-2.5 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-bold border border-cyan-500/30">
                          {workout.type}
                        </span>
                        <span className="text-sm font-bold font-mono-nums text-white">
                          {workout.duration} Minutes
                        </span>
                        <span className="text-[11px] text-slate-400 font-mono-nums flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>{workout.date}</span>
                        </span>
                      </div>

                      {workout.exercises && (
                        <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-850 font-mono text-xs text-slate-300 whitespace-pre-line leading-relaxed">
                          {workout.exercises}
                        </div>
                      )}

                      {workout.notes && (
                        <p className="text-xs text-slate-400 italic">
                          "{workout.notes}"
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-1 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-900">
                      <button
                        onClick={() => openEditWorkout(workout)}
                        className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-white hover:bg-slate-900 flex items-center justify-center transition-colors cursor-pointer"
                        title="Edit workout"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDelete(workout.id, workout.type)}
                        className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 flex items-center justify-center transition-colors cursor-pointer"
                        title="Delete workout"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </GlassCard>
        </div>
      )}
    </div>
  );
};
