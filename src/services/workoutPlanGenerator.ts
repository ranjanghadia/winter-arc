import {
  TrainingGoalId,
  WorkoutSplitId,
  ExperienceLevel,
  TrainingLocation,
  WorkoutPlanPreferences,
  PersonalizedWorkoutPlan,
  DailyWorkout,
  PlanExercise,
  TrainingGoalInfo,
  WorkoutSplitInfo,
} from '../types/workoutPlan';
import { EXERCISE_DATABASE, DatabaseExercise } from '../data/exerciseDatabase';

export const TRAINING_GOALS: TrainingGoalInfo[] = [
  {
    id: 'muscle_building',
    name: 'Muscle Building',
    tagline: 'Hypertrophy & Muscular Density',
    description: 'Maximize myofibrillar hypertrophy through mechanical tension, progressive overload, and high muscle volume.',
    focus: 'Hypertrophy (8–12 Reps, moderate rest, intense muscular mind-muscle connection)',
    repRange: '8–12 reps',
    restPeriod: '75–90s',
    iconName: 'Dumbbell',
  },
  {
    id: 'aesthetic_physique',
    name: 'Aesthetic Physique',
    tagline: 'V-Taper & Golden Ratio',
    description: 'Sculpt wide lats, lateral delts, tapered waist, and proportional muscular balance for a striking silhouette.',
    focus: 'Shoulder width, upper chest, lat sweep, and lean muscular definition',
    repRange: '10–15 reps',
    restPeriod: '60–75s',
    iconName: 'Sparkles',
  },
  {
    id: 'strength_training',
    name: 'Strength Training',
    tagline: 'Heavy Iron & Raw Neural Power',
    description: 'Elevate 1RM maximums across squat, bench, deadlift, and overhead press through high-threshold motor unit recruitment.',
    focus: 'CNS power, low reps, long rest, heavy compound barbell lifts',
    repRange: '3–6 reps',
    restPeriod: '120–180s',
    iconName: 'Shield',
  },
  {
    id: 'fat_loss',
    name: 'Fat Loss',
    tagline: 'Metabolic Conditioning & Lean Shred',
    description: 'High work capacity circuits, intense supersets, and metabolic resistance to preserve lean muscle while stripping body fat.',
    focus: 'Metabolic density, compound movements, elevated heart rate, caloric burn',
    repRange: '12–18 reps',
    restPeriod: '45–60s',
    iconName: 'Flame',
  },
  {
    id: 'general_fitness',
    name: 'General Fitness',
    tagline: 'Vitality, Mobility & Longevity',
    description: 'Balanced full-body longevity training optimizing cardiovascular health, joint mobility, core integrity, and daily energy.',
    focus: 'Functional movement patterns, injury resilience, stamina, and posture',
    repRange: '10–12 reps',
    restPeriod: '60s',
    iconName: 'Heart',
  },
  {
    id: 'athletic_performance',
    name: 'Athletic Performance',
    tagline: 'Explosiveness, Agility & Speed',
    description: 'Unilateral strength, rotational power, sprint mechanics, and plyometric force production for ruthless sports dominance.',
    focus: 'Triple extension, unilateral leg drive, core rotation, explosive power',
    repRange: '5–8 reps',
    restPeriod: '90–120s',
    iconName: 'Zap',
  },
];

export const WORKOUT_SPLITS: WorkoutSplitInfo[] = [
  {
    id: 'full_body',
    name: 'Full Body',
    tagline: 'Maximum Frequency & Recovery',
    description: 'Hit every major muscle group 3–4 times per week. Ideal for rapid strength adaptation and flexible scheduling.',
    idealDays: [3, 4],
    idealLocation: 'Both',
    idealExperience: ['Beginner', 'Intermediate'],
    iconName: 'Maximize2',
  },
  {
    id: 'ppl',
    name: 'Push / Pull / Legs',
    tagline: 'The Gold Standard Arc Split',
    description: 'Segregates anterior pushes (chest/delts/triceps), posterior pulls (back/biceps), and lower body iron.',
    idealDays: [3, 4, 5, 6],
    idealLocation: 'Gym',
    idealExperience: ['Intermediate', 'Advanced'],
    iconName: 'Layers',
  },
  {
    id: 'upper_lower',
    name: 'Upper / Lower',
    tagline: 'Balanced Volume & Power',
    description: 'Rotates dedicated upper body compound days with lower body leg battles. High balance for heavy strength gains.',
    idealDays: [4],
    idealLocation: 'Both',
    idealExperience: ['Beginner', 'Intermediate', 'Advanced'],
    iconName: 'GitCommit',
  },
  {
    id: 'bro_split',
    name: 'Bro Split',
    tagline: 'Single Muscle Annihilation',
    description: 'One primary muscle group per session (Chest, Back, Shoulders, Arms, Legs). Maximum pump and deep localized fatigue.',
    idealDays: [5],
    idealLocation: 'Gym',
    idealExperience: ['Intermediate', 'Advanced'],
    iconName: 'Crown',
  },
  {
    id: 'home_workout',
    name: 'Home Workout',
    tagline: 'Calisthenics & Minimal Gear',
    description: 'Engineered specifically for living room, pull-up bar, resistance bands, and bodyweight leverage mastery.',
    idealDays: [3, 4, 5, 6],
    idealLocation: 'Home',
    idealExperience: ['Beginner', 'Intermediate', 'Advanced'],
    iconName: 'Home',
  },
  {
    id: 'gym_workout',
    name: 'Gym Workout',
    tagline: 'Full Commercial Iron Arsenal',
    description: 'Leverages barbells, cable stations, heavy dumbbells, squat racks, and specialized isolation machines.',
    idealDays: [4, 5, 6],
    idealLocation: 'Gym',
    idealExperience: ['Beginner', 'Intermediate', 'Advanced'],
    iconName: 'Building2',
  },
];

export function getSplitRecommendation(
  splitId: WorkoutSplitId,
  prefs: {
    experience?: ExperienceLevel;
    location?: TrainingLocation;
    equipment?: string[];
    daysPerWeek?: number;
  }
): { isRecommended: boolean; reason: string } {
  const { experience = 'Intermediate', location = 'Gym', daysPerWeek = 4 } = prefs;

  if (location === 'Home') {
    if (splitId === 'home_workout') {
      return { isRecommended: true, reason: 'Tailored for home training with minimal gear' };
    }
    if (splitId === 'full_body' && daysPerWeek <= 3) {
      return { isRecommended: true, reason: 'High efficiency for 3 home sessions' };
    }
  }

  if (splitId === 'full_body') {
    if (daysPerWeek <= 3 || experience === 'Beginner') {
      return { isRecommended: true, reason: 'Optimal recovery & progression for your schedule' };
    }
  }

  if (splitId === 'upper_lower') {
    if (daysPerWeek === 4) {
      return { isRecommended: true, reason: 'Perfect 4-day cadence with upper/lower frequency' };
    }
  }

  if (splitId === 'ppl') {
    if (daysPerWeek >= 5 || (daysPerWeek === 6 && experience !== 'Beginner')) {
      return { isRecommended: true, reason: 'Gold standard for 5-6 day progressive hypertrophy' };
    }
  }

  if (splitId === 'bro_split') {
    if (daysPerWeek === 5 && location === 'Gym') {
      return { isRecommended: true, reason: 'Focused 5-day single-muscle isolation in gym' };
    }
  }

  if (splitId === 'gym_workout') {
    if (location === 'Gym' && (daysPerWeek >= 4 || experience === 'Advanced')) {
      return { isRecommended: true, reason: 'Full access to cables, barbells & machines' };
    }
  }

  return { isRecommended: false, reason: '' };
}

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export function generatePersonalizedPlan(
  prefs: WorkoutPlanPreferences,
  userId: string
): PersonalizedWorkoutPlan {
  const goalObj = TRAINING_GOALS.find((g) => g.id === prefs.goal) || TRAINING_GOALS[0];
  const splitObj = WORKOUT_SPLITS.find((s) => s.id === prefs.split) || WORKOUT_SPLITS[0];

  const now = new Date().toISOString();
  const schedule: DailyWorkout[] = [];

  // Determine sets and reps based on goal
  let repStr = '8–12';
  let restSec = 75;
  let baseSets = 3;

  if (prefs.goal === 'strength_training') {
    repStr = '3–6';
    restSec = 150;
    baseSets = 4;
  } else if (prefs.goal === 'muscle_building') {
    repStr = '8–10';
    restSec = 90;
    baseSets = prefs.experience === 'Advanced' ? 4 : 3;
  } else if (prefs.goal === 'aesthetic_physique') {
    repStr = '10–14';
    restSec = 60;
    baseSets = 3;
  } else if (prefs.goal === 'fat_loss') {
    repStr = '12–15';
    restSec = 45;
    baseSets = 3;
  } else if (prefs.goal === 'athletic_performance') {
    repStr = '5–8';
    restSec = 100;
    baseSets = 4;
  }

  // Session duration adjustments:
  // 30 min -> 3-4 exercises
  // 45 min -> 4-5 exercises
  // 60 min -> 5-6 exercises
  // 75 min -> 6-7 exercises
  // 90 min -> 7-8 exercises
  const maxExercises =
    prefs.sessionDuration <= 30
      ? 3
      : prefs.sessionDuration <= 45
      ? 4
      : prefs.sessionDuration <= 60
      ? 5
      : prefs.sessionDuration <= 75
      ? 6
      : 7;

  // Build weekly schedule pattern based on split & daysPerWeek
  const dayPatterns = buildSplitDayPatterns(prefs.split, prefs.daysPerWeek, prefs.location);

  for (let d = 0; d < 7; d++) {
    const pattern = dayPatterns[d];

    if (!pattern || pattern.isRest) {
      schedule.push({
        dayIndex: d,
        dayName: DAY_NAMES[d],
        title: 'Rest & Deep Physical Recovery',
        isRestDay: true,
        targetMuscles: [],
        estimatedMinutes: 0,
        exercises: [],
        recoveryGuidance: getRecoveryGuidance(d, prefs.goal),
      });
    } else {
      const generatedExercises = pickExercisesForDay(
        pattern.muscles,
        prefs.location,
        prefs.equipment,
        maxExercises,
        baseSets,
        repStr,
        restSec
      );

      schedule.push({
        dayIndex: d,
        dayName: DAY_NAMES[d],
        title: pattern.title,
        isRestDay: false,
        targetMuscles: pattern.muscles,
        estimatedMinutes: prefs.sessionDuration,
        exercises: generatedExercises,
        recoveryGuidance: 'Perform 5-10m foam rolling, contrast shower, and consume 35g post-workout protein.',
      });
    }
  }

  return {
    id: 'active',
    userId,
    planName: `Winter Arc ${goalObj.name} Protocol`,
    goal: goalObj.name,
    goalId: prefs.goal,
    split: splitObj.name,
    splitId: prefs.split,
    experience: prefs.experience,
    location: prefs.location,
    equipment: prefs.equipment,
    daysPerWeek: prefs.daysPerWeek,
    sessionDuration: prefs.sessionDuration,
    targetMuscles: prefs.targetMuscles,
    exercisePreferences: prefs.exercisePreferences,
    schedule,
    createdAt: now,
    updatedAt: now,
  };
}

interface SplitPatternItem {
  isRest: boolean;
  title: string;
  muscles: string[];
}

function buildSplitDayPatterns(
  split: WorkoutSplitId,
  daysPerWeek: number,
  location: TrainingLocation
): SplitPatternItem[] {
  // Push Pull Legs
  if (split === 'ppl') {
    if (daysPerWeek === 3) {
      return [
        { isRest: false, title: 'Push Day: Chest, Shoulders & Triceps', muscles: ['Chest', 'Shoulders', 'Triceps'] },
        { isRest: true, title: 'Rest & Active Recovery', muscles: [] },
        { isRest: false, title: 'Pull Day: Back, Lats & Biceps', muscles: ['Back', 'Biceps'] },
        { isRest: true, title: 'Rest & Active Recovery', muscles: [] },
        { isRest: false, title: 'Legs & Core Day: Quads, Posterior & Abs', muscles: ['Quads', 'Hamstrings & Glutes', 'Core / Abs'] },
        { isRest: true, title: 'Rest & Active Recovery', muscles: [] },
        { isRest: true, title: 'Rest & Active Recovery', muscles: [] },
      ];
    }
    if (daysPerWeek === 4) {
      return [
        { isRest: false, title: 'Push Day: Chest, Shoulders & Triceps', muscles: ['Chest', 'Shoulders', 'Triceps'] },
        { isRest: false, title: 'Pull Day: Back & Biceps', muscles: ['Back', 'Biceps'] },
        { isRest: true, title: 'Rest Day', muscles: [] },
        { isRest: false, title: 'Legs & Calves: Lower Iron', muscles: ['Quads', 'Hamstrings & Glutes', 'Calves'] },
        { isRest: false, title: 'Shoulders & Core Overload', muscles: ['Shoulders', 'Core / Abs'] },
        { isRest: true, title: 'Rest Day', muscles: [] },
        { isRest: true, title: 'Rest Day', muscles: [] },
      ];
    }
    if (daysPerWeek === 5) {
      return [
        { isRest: false, title: 'Push A: Chest & Triceps Dominance', muscles: ['Chest', 'Shoulders', 'Triceps'] },
        { isRest: false, title: 'Pull A: Upper Back & Lat Focus', muscles: ['Back', 'Biceps'] },
        { isRest: false, title: 'Legs A: Squat & Quad Overload', muscles: ['Quads', 'Hamstrings & Glutes', 'Calves'] },
        { isRest: true, title: 'Rest Day', muscles: [] },
        { isRest: false, title: 'Upper Body Hypertrophy Blitz', muscles: ['Chest', 'Back', 'Shoulders'] },
        { isRest: false, title: 'Lower Body & Core Detonation', muscles: ['Quads', 'Hamstrings & Glutes', 'Core / Abs'] },
        { isRest: true, title: 'Rest Day', muscles: [] },
      ];
    }
    // 6 days PPL
    return [
      { isRest: false, title: 'Push 1: Heavy Anterior Compounds', muscles: ['Chest', 'Shoulders', 'Triceps'] },
      { isRest: false, title: 'Pull 1: Heavy Posterior Pulls', muscles: ['Back', 'Biceps'] },
      { isRest: false, title: 'Legs 1: Quad Dominant Heavy Iron', muscles: ['Quads', 'Calves', 'Core / Abs'] },
      { isRest: false, title: 'Push 2: Hypertrophy & Deltoid Width', muscles: ['Chest', 'Shoulders', 'Triceps'] },
      { isRest: false, title: 'Pull 2: Lat Width & Bicep Peak', muscles: ['Back', 'Biceps'] },
      { isRest: false, title: 'Legs 2: Posterior Chain & Hamstrings', muscles: ['Hamstrings & Glutes', 'Quads', 'Core / Abs'] },
      { isRest: true, title: 'Full Arc Sabbath (Recovery & Cold Wash)', muscles: [] },
    ];
  }

  // Upper / Lower
  if (split === 'upper_lower') {
    return [
      { isRest: false, title: 'Upper Body A: Heavy Compound Press & Rows', muscles: ['Chest', 'Back', 'Shoulders', 'Triceps', 'Biceps'] },
      { isRest: false, title: 'Lower Body A: Squat & Quad Iron Focus', muscles: ['Quads', 'Hamstrings & Glutes', 'Calves', 'Core / Abs'] },
      { isRest: true, title: 'Rest & Mobility Conditioning', muscles: [] },
      { isRest: false, title: 'Upper Body B: Delts, Lats & Arm Pump', muscles: ['Back', 'Chest', 'Shoulders', 'Biceps', 'Triceps'] },
      { isRest: false, title: 'Lower Body B: Deadlift & Posterior Chain', muscles: ['Hamstrings & Glutes', 'Quads', 'Core / Abs'] },
      { isRest: daysPerWeek >= 6 ? false : true, title: daysPerWeek >= 6 ? 'Optional Weak Point Hypertrophy' : 'Rest Day', muscles: ['Shoulders', 'Core / Abs'] },
      { isRest: true, title: 'Rest Day', muscles: [] },
    ];
  }

  // Bro Split
  if (split === 'bro_split') {
    return [
      { isRest: false, title: 'Chest Annihilation & Pressing Iron', muscles: ['Chest', 'Core / Abs'] },
      { isRest: false, title: 'Back Thickness & Lat Density', muscles: ['Back'] },
      { isRest: false, title: 'Shoulders & Lateral Deltoid Width', muscles: ['Shoulders', 'Core / Abs'] },
      { isRest: false, title: 'Arm Warfare: Biceps & Triceps Super-Sets', muscles: ['Biceps', 'Triceps'] },
      { isRest: false, title: 'Leg Day Carnage: Quads, Hams & Calves', muscles: ['Quads', 'Hamstrings & Glutes', 'Calves'] },
      { isRest: true, title: 'Rest & Deep Tissue Rebuilding', muscles: [] },
      { isRest: true, title: 'Rest & Recovery Protocol', muscles: [] },
    ];
  }

  // Home Workout / Calisthenics
  if (split === 'home_workout') {
    if (daysPerWeek <= 3) {
      return [
        { isRest: false, title: 'Full Body Home Blitz A (Push-up & Squats)', muscles: ['Chest', 'Quads', 'Back', 'Core / Abs'] },
        { isRest: true, title: 'Active Recovery & Stretching', muscles: [] },
        { isRest: false, title: 'Full Body Home Blitz B (Pike & Lunges)', muscles: ['Shoulders', 'Hamstrings & Glutes', 'Back', 'Triceps'] },
        { isRest: true, title: 'Active Recovery & Walk', muscles: [] },
        { isRest: false, title: 'Full Body Home Blitz C (Core & Arm Density)', muscles: ['Chest', 'Biceps', 'Quads', 'Core / Abs'] },
        { isRest: true, title: 'Rest Day', muscles: [] },
        { isRest: true, title: 'Rest Day', muscles: [] },
      ];
    }
    return [
      { isRest: false, title: 'Home Push & Chest Overload', muscles: ['Chest', 'Shoulders', 'Triceps'] },
      { isRest: false, title: 'Home Pull & Back Leverage', muscles: ['Back', 'Biceps', 'Core / Abs'] },
      { isRest: false, title: 'Home Leg Calisthenics & Explosiveness', muscles: ['Quads', 'Hamstrings & Glutes', 'Calves'] },
      { isRest: true, title: 'Rest Day', muscles: [] },
      { isRest: false, title: 'Upper Body Home Calisthenics', muscles: ['Chest', 'Back', 'Shoulders'] },
      { isRest: false, title: 'Lower Body & Core Burn', muscles: ['Quads', 'Hamstrings & Glutes', 'Core / Abs'] },
      { isRest: true, title: 'Rest Day', muscles: [] },
    ];
  }

  // Full Body
  if (split === 'full_body') {
    return [
      { isRest: false, title: 'Full Body Iron Session A (Squat & Press)', muscles: ['Quads', 'Chest', 'Back', 'Core / Abs'] },
      { isRest: true, title: 'Rest & Cardiovascular Regeneration', muscles: [] },
      { isRest: false, title: 'Full Body Iron Session B (Deadlift & Overhead)', muscles: ['Hamstrings & Glutes', 'Shoulders', 'Back', 'Arms'] },
      { isRest: true, title: 'Rest & Joint Recovery', muscles: [] },
      { isRest: false, title: 'Full Body Iron Session C (Volume Hypertrophy)', muscles: ['Chest', 'Back', 'Quads', 'Core / Abs'] },
      { isRest: daysPerWeek >= 4 ? false : true, title: daysPerWeek >= 4 ? 'Full Body Conditioning & Arms' : 'Rest Day', muscles: ['Shoulders', 'Biceps', 'Triceps'] },
      { isRest: true, title: 'Rest Day', muscles: [] },
    ];
  }

  // Gym Workout (Default commercial setup)
  return [
    { isRest: false, title: 'Chest & Delts Heavy Foundry', muscles: ['Chest', 'Shoulders', 'Triceps'] },
    { isRest: false, title: 'Back Width & Lat Machine Overload', muscles: ['Back', 'Biceps'] },
    { isRest: false, title: 'Quad & Hamstring Squat Sled', muscles: ['Quads', 'Hamstrings & Glutes', 'Calves'] },
    { isRest: true, title: 'Rest Day', muscles: [] },
    { isRest: false, title: 'Upper Body Cable & Barbell Blitz', muscles: ['Chest', 'Back', 'Shoulders'] },
    { isRest: false, title: 'Arm Specialization & Ab Shred', muscles: ['Biceps', 'Triceps', 'Core / Abs'] },
    { isRest: true, title: 'Rest Day', muscles: [] },
  ];
}

function pickExercisesForDay(
  muscles: string[],
  location: TrainingLocation,
  equipment: string[],
  maxCount: number,
  sets: number,
  reps: string,
  rest: number
): PlanExercise[] {
  const selected: PlanExercise[] = [];
  const usedNames = new Set<string>();

  // Filter candidates matching location
  const candidates = EXERCISE_DATABASE.filter((e) =>
    e.suitableLocation.includes(location)
  );

  for (const muscle of muscles) {
    if (selected.length >= maxCount) break;

    const muscleMatches = candidates.filter((c) =>
      c.muscle.toLowerCase().includes(muscle.toLowerCase()) ||
      muscle.toLowerCase().includes(c.muscle.toLowerCase())
    );

    for (const match of muscleMatches) {
      if (selected.length >= maxCount) break;
      if (usedNames.has(match.name)) continue;

      usedNames.add(match.name);
      selected.push({
        id: 'ex_' + Math.random().toString(36).substring(2, 9),
        name: match.name,
        targetMuscle: match.muscle,
        category: match.category,
        sets: match.category === 'Compound' ? sets : Math.max(3, sets - 1),
        reps: match.category === 'Compound' ? reps : '10–15',
        restSeconds: match.category === 'Compound' ? rest : Math.max(45, rest - 30),
        equipmentNeeded: match.equipment.join(', '),
        cues: match.cues,
        alternatives: match.alternatives,
      });
      break; // one per muscle first pass
    }
  }

  // Fill up if we need more exercises
  if (selected.length < maxCount) {
    for (const muscle of muscles) {
      if (selected.length >= maxCount) break;
      const additional = candidates.filter(
        (c) =>
          (c.muscle.toLowerCase().includes(muscle.toLowerCase()) ||
            muscle.toLowerCase().includes(c.muscle.toLowerCase())) &&
          !usedNames.has(c.name)
      );
      for (const item of additional) {
        if (selected.length >= maxCount) break;
        usedNames.add(item.name);
        selected.push({
          id: 'ex_' + Math.random().toString(36).substring(2, 9),
          name: item.name,
          targetMuscle: item.muscle,
          category: item.category,
          sets: 3,
          reps: '10–12',
          restSeconds: rest,
          equipmentNeeded: item.equipment.join(', '),
          cues: item.cues,
          alternatives: item.alternatives,
        });
      }
    }
  }

  return selected;
}

function getRecoveryGuidance(dayIndex: number, goal: TrainingGoalId): string {
  const protocols = [
    'Contrast Shower & Cold Exposure: 3 min warm water followed by 60 sec freezing cold to stimulate systemic lymphatic flushing and CNS recovery.',
    'Deep Tissue Foam Rolling & Hip Mobility: Spend 15 minutes releasing hip flexors, thoracic spine, and hamstrings to unlock full range of motion.',
    'Hydration & Electrolyte Reload: Consume 3.5+ liters of mineralized water with pink Himalayan salt. Target 1g protein per pound of target bodyweight.',
    'Sleep Architecture: Prioritize 8 to 9 hours of restorative non-REM sleep in a cool, dark room (65°F / 18°C) to maximize growth hormone pulses.',
    'Active Low-Intensity Flush: Complete an easy 30–45 minute brisk walk or zone 2 roadwork in fresh air to clear metabolic byproducts without joint fatigue.',
  ];
  return protocols[dayIndex % protocols.length];
}
