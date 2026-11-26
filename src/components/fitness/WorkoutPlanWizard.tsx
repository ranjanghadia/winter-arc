import React, { useState } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import {
  TrainingGoalId,
  WorkoutSplitId,
  ExperienceLevel,
  TrainingLocation,
  WorkoutPlanPreferences,
  PersonalizedWorkoutPlan,
} from '../../types/workoutPlan';
import {
  TRAINING_GOALS,
  WORKOUT_SPLITS,
  getSplitRecommendation,
  generatePersonalizedPlan,
} from '../../services/workoutPlanGenerator';
import {
  Dumbbell,
  Sparkles,
  Shield,
  Flame,
  Heart,
  Zap,
  Maximize2,
  Layers,
  GitCommit,
  Crown,
  Home,
  Building2,
  Check,
  ChevronRight,
  ChevronLeft,
  Calendar,
  Clock,
  Target,
  CheckCircle2,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react';

interface WorkoutPlanWizardProps {
  userId: string;
  initialPlan?: PersonalizedWorkoutPlan | null;
  onPlanGenerated: (plan: PersonalizedWorkoutPlan) => void;
  onCancel?: () => void;
}

const EQUIPMENT_OPTIONS = [
  'Full Commercial Gym',
  'Barbell & Squat Rack',
  'Dumbbells',
  'Pull-up Bar',
  'Cable Machine',
  'Resistance Bands',
  'Adjustable Bench',
  'Bodyweight Only',
];

const TARGET_MUSCLE_OPTIONS = [
  'Chest',
  'Back & Lats',
  'Shoulders & Delts',
  'Biceps',
  'Triceps',
  'Quads',
  'Hamstrings & Glutes',
  'Calves',
  'Core & Abs',
];

export const WorkoutPlanWizard: React.FC<WorkoutPlanWizardProps> = ({
  userId,
  initialPlan,
  onPlanGenerated,
  onCancel,
}) => {
  const [currentStep, setCurrentStep] = useState<1 | 2 | 3>(1);

  // Step 1: Goal
  const [selectedGoal, setSelectedGoal] = useState<TrainingGoalId>(
    initialPlan?.goalId || 'muscle_building'
  );

  // Step 2: Split
  const [selectedSplit, setSelectedSplit] = useState<WorkoutSplitId>(
    initialPlan?.splitId || 'ppl'
  );

  // Step 3: Preferences
  const [experience, setExperience] = useState<ExperienceLevel>(
    initialPlan?.experience || 'Intermediate'
  );
  const [location, setLocation] = useState<TrainingLocation>(
    initialPlan?.location || 'Gym'
  );
  const [equipment, setEquipment] = useState<string[]>(
    initialPlan?.equipment || ['Full Commercial Gym', 'Barbell & Squat Rack', 'Dumbbells']
  );
  const [daysPerWeek, setDaysPerWeek] = useState<number>(
    initialPlan?.daysPerWeek || 5
  );
  const [sessionDuration, setSessionDuration] = useState<number>(
    initialPlan?.sessionDuration || 60
  );
  const [targetMuscles, setTargetMuscles] = useState<string[]>(
    initialPlan?.targetMuscles || ['Chest', 'Back & Lats', 'Shoulders & Delts', 'Quads', 'Core & Abs']
  );
  const [exercisePreferences, setExercisePreferences] = useState<string>(
    initialPlan?.exercisePreferences || ''
  );

  const [isGenerating, setIsGenerating] = useState(false);

  const toggleEquipment = (eq: string) => {
    if (equipment.includes(eq)) {
      setEquipment(equipment.filter((item) => item !== eq));
    } else {
      setEquipment([...equipment, eq]);
    }
  };

  const toggleMuscle = (muscle: string) => {
    if (targetMuscles.includes(muscle)) {
      setTargetMuscles(targetMuscles.filter((m) => m !== muscle));
    } else {
      setTargetMuscles([...targetMuscles, muscle]);
    }
  };

  const handleFinish = async () => {
    setIsGenerating(true);
    try {
      const preferences: WorkoutPlanPreferences = {
        goal: selectedGoal,
        split: selectedSplit,
        experience,
        location,
        equipment: equipment.length > 0 ? equipment : ['Bodyweight Only'],
        daysPerWeek,
        sessionDuration,
        targetMuscles: targetMuscles.length > 0 ? targetMuscles : ['Chest', 'Back & Lats'],
        exercisePreferences,
      };

      const generatedPlan = generatePersonalizedPlan(preferences, userId);
      onPlanGenerated(generatedPlan);
    } finally {
      setIsGenerating(false);
    }
  };

  const renderGoalIcon = (iconName: string) => {
    switch (iconName) {
      case 'Dumbbell': return <Dumbbell className="w-5 h-5 text-cyan-400" />;
      case 'Sparkles': return <Sparkles className="w-5 h-5 text-amber-400" />;
      case 'Shield': return <Shield className="w-5 h-5 text-blue-400" />;
      case 'Flame': return <Flame className="w-5 h-5 text-rose-400" />;
      case 'Heart': return <Heart className="w-5 h-5 text-emerald-400" />;
      case 'Zap': return <Zap className="w-5 h-5 text-yellow-400" />;
      default: return <Dumbbell className="w-5 h-5 text-cyan-400" />;
    }
  };

  const renderSplitIcon = (iconName: string) => {
    switch (iconName) {
      case 'Maximize2': return <Maximize2 className="w-5 h-5 text-cyan-400" />;
      case 'Layers': return <Layers className="w-5 h-5 text-cyan-400" />;
      case 'GitCommit': return <GitCommit className="w-5 h-5 text-cyan-400" />;
      case 'Crown': return <Crown className="w-5 h-5 text-amber-400" />;
      case 'Home': return <Home className="w-5 h-5 text-emerald-400" />;
      case 'Building2': return <Building2 className="w-5 h-5 text-blue-400" />;
      default: return <Layers className="w-5 h-5 text-cyan-400" />;
    }
  };

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      {/* Top Wizard Tracker */}
      <GlassCard className="p-4 sm:p-6 border-cyan-500/20 bg-[#070e1e]/90">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-2 mb-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Personalized Routine Protocol • Step {currentStep} of 3</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              {currentStep === 1 && 'Step 1: Choose Your Training Goal'}
              {currentStep === 2 && 'Step 2: Select a Workout Split'}
              {currentStep === 3 && 'Step 3: Personalize Your Workout Plan'}
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
              {currentStep === 1 && 'Select the physiological objective for your Winter Arc transformation.'}
              {currentStep === 2 && 'Choose how your training days and muscle groups are organized weekly.'}
              {currentStep === 3 && 'Tailor your experience level, gear, weekly days, and duration.'}
            </p>
          </div>

          {/* Stepper Indicator */}
          <div className="flex items-center gap-2">
            {[1, 2, 3].map((step) => (
              <button
                key={step}
                type="button"
                onClick={() => setCurrentStep(step as 1 | 2 | 3)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono-nums font-bold flex items-center gap-1.5 transition-all ${
                  currentStep === step
                    ? 'bg-cyan-500 text-slate-950 shadow-[0_0_15px_rgba(34,211,238,0.4)]'
                    : currentStep > step
                    ? 'bg-slate-900 border border-cyan-500/30 text-cyan-400'
                    : 'bg-slate-950 border border-slate-800 text-slate-500'
                }`}
              >
                <span>Step {step}</span>
                {currentStep > step && <Check className="w-3 h-3 stroke-[3]" />}
              </button>
            ))}
          </div>
        </div>
      </GlassCard>

      {/* STEP 1: TRAINING GOALS */}
      {currentStep === 1 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {TRAINING_GOALS.map((goal) => {
              const isSelected = selectedGoal === goal.id;
              return (
                <div
                  key={goal.id}
                  onClick={() => setSelectedGoal(goal.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                    isSelected
                      ? 'bg-slate-900/95 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.25)] ring-1 ring-cyan-400'
                      : 'bg-slate-950/70 border-slate-800/90 hover:border-cyan-500/40 hover:bg-slate-900/50'
                  }`}
                >
                  {/* Selection Checkmark */}
                  {isSelected && (
                    <div className="absolute top-4 right-4 w-6 h-6 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow-[0_0_10px_rgba(34,211,238,0.8)]">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                  )}

                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                        {renderGoalIcon(goal.iconName)}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-white group-hover:text-cyan-200 transition-colors">
                          {goal.name}
                        </h3>
                        <p className="text-xs text-cyan-400 font-mono-nums">
                          {goal.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                      {goal.description}
                    </p>
                  </div>

                  {/* Goal Attributes */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono-nums text-slate-400">
                    <span className="flex items-center gap-1">
                      <Target className="w-3 h-3 text-cyan-400" />
                      <span>{goal.repRange}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3 text-slate-400" />
                      <span>Rest: {goal.restPeriod}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4">
            {onCancel ? (
              <Button onClick={onCancel} variant="ghost" size="md">
                Cancel
              </Button>
            ) : <div />}

            <Button
              onClick={() => setCurrentStep(2)}
              variant="primary"
              size="lg"
              icon={<ChevronRight className="w-4 h-4" />}
            >
              Continue to Step 2: Workout Split
            </Button>
          </div>
        </div>
      )}

      {/* STEP 2: WORKOUT SPLITS */}
      {currentStep === 2 && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {WORKOUT_SPLITS.map((split) => {
              const isSelected = selectedSplit === split.id;
              const recommendation = getSplitRecommendation(split.id, {
                experience,
                location,
                equipment,
                daysPerWeek,
              });

              return (
                <div
                  key={split.id}
                  onClick={() => setSelectedSplit(split.id)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer relative group flex flex-col justify-between ${
                    isSelected
                      ? 'bg-slate-900/95 border-cyan-400 shadow-[0_0_25px_rgba(34,211,238,0.25)] ring-1 ring-cyan-400'
                      : 'bg-slate-950/70 border-slate-800/90 hover:border-cyan-500/40 hover:bg-slate-900/50'
                  }`}
                >
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 mb-2">
                    {recommendation.isRecommended ? (
                      <span className="text-[10px] font-mono-nums font-black uppercase tracking-wider px-2 py-0.5 rounded-md bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 flex items-center gap-1 shadow-sm">
                        <Sparkles className="w-3 h-3 text-cyan-300" />
                        <span>Recommended</span>
                      </span>
                    ) : (
                      <span className="text-[10px] font-mono-nums uppercase tracking-wider text-slate-500">
                        {split.idealLocation} Focus
                      </span>
                    )}

                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-cyan-400 text-slate-950 flex items-center justify-center shadow-[0_0_10px_rgba(34,211,238,0.8)] shrink-0">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-700/80 flex items-center justify-center shrink-0">
                        {renderSplitIcon(split.iconName)}
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-white group-hover:text-cyan-200 transition-colors">
                          {split.name}
                        </h3>
                        <p className="text-xs text-cyan-400 font-mono-nums">
                          {split.tagline}
                        </p>
                      </div>
                    </div>

                    <p className="text-xs text-slate-300 leading-relaxed mt-2.5">
                      {split.description}
                    </p>

                    {recommendation.reason && (
                      <div className="mt-2 text-[11px] font-mono-nums text-cyan-300 bg-cyan-950/40 px-2 py-1 rounded border border-cyan-500/20">
                        ⚡ {recommendation.reason}
                      </div>
                    )}
                  </div>

                  {/* Split Schedule Attributes */}
                  <div className="mt-4 pt-3 border-t border-slate-800/80 flex items-center justify-between text-[11px] font-mono-nums text-slate-400">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-cyan-400" />
                      <span>{split.idealDays.join(' or ')} days / wk</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Crown className="w-3 h-3 text-amber-400" />
                      <span>{split.idealExperience.join(', ')}</span>
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="flex items-center justify-between pt-4">
            <Button
              onClick={() => setCurrentStep(1)}
              variant="outline"
              size="md"
              icon={<ChevronLeft className="w-4 h-4" />}
            >
              Back to Goals
            </Button>

            <Button
              onClick={() => setCurrentStep(3)}
              variant="primary"
              size="lg"
              icon={<ChevronRight className="w-4 h-4" />}
            >
              Continue to Step 3: Personalize Plan
            </Button>
          </div>
        </div>
      )}

      {/* STEP 3: PERSONALIZE WORKOUT PLAN */}
      {currentStep === 3 && (
        <div className="space-y-6">
          <GlassCard className="p-6 sm:p-8 border-slate-800 space-y-6">
            {/* 1. Experience Level */}
            <div>
              <label className="block text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold mb-2.5">
                1. Experience Level
              </label>
              <div className="grid grid-cols-3 gap-3">
                {(['Beginner', 'Intermediate', 'Advanced'] as ExperienceLevel[]).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setExperience(lvl)}
                    className={`p-3.5 rounded-xl border text-center transition-all cursor-pointer ${
                      experience === lvl
                        ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)] font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    <div className="text-sm font-extrabold">{lvl}</div>
                    <div className="text-[11px] text-slate-400 mt-0.5">
                      {lvl === 'Beginner' && '< 1 year training'}
                      {lvl === 'Intermediate' && '1–3 years iron experience'}
                      {lvl === 'Advanced' && '3+ years dedicated lifting'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Training Location */}
            <div>
              <label className="block text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold mb-2.5">
                2. Training Location
              </label>
              <div className="grid grid-cols-2 gap-3">
                {(['Gym', 'Home'] as TrainingLocation[]).map((loc) => (
                  <button
                    key={loc}
                    type="button"
                    onClick={() => setLocation(loc)}
                    className={`p-4 rounded-xl border text-center transition-all cursor-pointer flex items-center justify-center gap-3 ${
                      location === loc
                        ? 'bg-cyan-500/20 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)] font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                  >
                    {loc === 'Gym' ? <Building2 className="w-5 h-5 text-cyan-400" /> : <Home className="w-5 h-5 text-emerald-400" />}
                    <div className="text-left">
                      <div className="text-sm font-extrabold">{loc === 'Gym' ? 'Commercial / Private Gym' : 'Home Training'}</div>
                      <div className="text-[11px] text-slate-400">
                        {loc === 'Gym' ? 'Access to full equipment' : 'Minimal / home setup'}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Available Equipment */}
            <div>
              <label className="block text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold mb-2">
                3. Available Equipment (Select all that apply)
              </label>
              <div className="flex flex-wrap gap-2">
                {EQUIPMENT_OPTIONS.map((eq) => {
                  const isChecked = equipment.includes(eq);
                  return (
                    <button
                      key={eq}
                      type="button"
                      onClick={() => toggleEquipment(eq)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono-nums font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      <span>{eq}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4. Training Days Per Week & Duration */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              <div>
                <label className="block text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold mb-2.5">
                  4. Training Days Per Week ({daysPerWeek} Days)
                </label>
                <div className="grid grid-cols-6 gap-2">
                  {[2, 3, 4, 5, 6, 7].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setDaysPerWeek(num)}
                      className={`py-2.5 rounded-xl border text-center transition-all cursor-pointer font-mono-nums font-extrabold ${
                        daysPerWeek === num
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {num}d
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {daysPerWeek <= 3 && 'High recovery frequency with full rest buffers.'}
                  {daysPerWeek === 4 && 'Classic 4-day Upper/Lower or Push/Pull rhythm.'}
                  {daysPerWeek === 5 && 'High volume bodybuilding split with 2 full rest days.'}
                  {daysPerWeek >= 6 && 'Elite frequency: 6 intense days with 1 Sabbath recovery day.'}
                </p>
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold mb-2.5">
                  5. Session Duration ({sessionDuration} Minutes)
                </label>
                <div className="grid grid-cols-5 gap-2">
                  {[30, 45, 60, 75, 90].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => setSessionDuration(mins)}
                      className={`py-2.5 rounded-xl border text-center transition-all cursor-pointer font-mono-nums font-extrabold ${
                        sessionDuration === mins
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.4)]'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                </div>
                <p className="text-[11px] text-slate-400 mt-1.5">
                  {sessionDuration <= 45 ? 'Fast high-density compound training' : 'Complete warm-up, heavy compounds, and isolation finishers'}
                </p>
              </div>
            </div>

            {/* 6. Target Muscle Groups Priority */}
            <div>
              <label className="block text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold mb-2">
                6. Target Muscle Groups Focus
              </label>
              <div className="flex flex-wrap gap-2">
                {TARGET_MUSCLE_OPTIONS.map((muscle) => {
                  const isChecked = targetMuscles.includes(muscle);
                  return (
                    <button
                      key={muscle}
                      type="button"
                      onClick={() => toggleMuscle(muscle)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-mono-nums font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                        isChecked
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 font-bold shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {isChecked && <Check className="w-3 h-3 stroke-[3]" />}
                      <span>{muscle}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 7. Exercise Preferences or Notes */}
            <div>
              <label className="block text-xs font-mono-nums uppercase tracking-wider text-slate-300 font-bold mb-1.5">
                7. Exercise Preferences & Limitations (Optional)
              </label>
              <input
                type="text"
                value={exercisePreferences}
                onChange={(e) => setExercisePreferences(e.target.value)}
                placeholder="e.g., Favor dumbells over barbells, avoid heavy deadlifts, prioritize pull-ups and lateral delts..."
                className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 transition-colors"
              />
            </div>
          </GlassCard>

          {/* Action Footer */}
          <div className="flex items-center justify-between pt-4">
            <Button
              onClick={() => setCurrentStep(2)}
              variant="outline"
              size="md"
              icon={<ChevronLeft className="w-4 h-4" />}
            >
              Back to Split Selection
            </Button>

            <Button
              onClick={handleFinish}
              variant="primary"
              size="lg"
              disabled={isGenerating}
              icon={<CheckCircle2 className="w-5 h-5 stroke-[2.5]" />}
              className="shadow-[0_0_20px_rgba(34,211,238,0.5)]"
            >
              {isGenerating ? 'Generating Arc Plan...' : 'Generate Personalized Workout Plan'}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};
