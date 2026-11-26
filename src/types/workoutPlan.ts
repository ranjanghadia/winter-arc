export type TrainingGoalId =
  | 'muscle_building'
  | 'aesthetic_physique'
  | 'strength_training'
  | 'fat_loss'
  | 'general_fitness'
  | 'athletic_performance';

export type WorkoutSplitId =
  | 'full_body'
  | 'ppl'
  | 'upper_lower'
  | 'bro_split'
  | 'home_workout'
  | 'gym_workout';

export type ExperienceLevel = 'Beginner' | 'Intermediate' | 'Advanced';
export type TrainingLocation = 'Home' | 'Gym';

export interface TrainingGoalInfo {
  id: TrainingGoalId;
  name: string;
  tagline: string;
  description: string;
  focus: string;
  repRange: string;
  restPeriod: string;
  iconName: string;
}

export interface WorkoutSplitInfo {
  id: WorkoutSplitId;
  name: string;
  tagline: string;
  description: string;
  idealDays: number[];
  idealLocation: TrainingLocation | 'Both';
  idealExperience: ExperienceLevel[];
  iconName: string;
}

export interface PlanExercise {
  id: string;
  name: string;
  targetMuscle: string;
  category: 'Compound' | 'Isolation' | 'Bodyweight' | 'Core';
  sets: number;
  reps: string;
  restSeconds: number;
  equipmentNeeded: string;
  cues?: string;
  alternatives?: string[];
}

export interface DailyWorkout {
  dayIndex: number; // 0 = Monday, 6 = Sunday
  dayName: string; // "Monday", "Tuesday", etc.
  title: string; // e.g. "Push: Chest, Delts & Triceps" or "Active Recovery & Mobility"
  isRestDay: boolean;
  targetMuscles: string[];
  estimatedMinutes: number;
  exercises: PlanExercise[];
  recoveryGuidance?: string;
}

export interface WorkoutPlanPreferences {
  goal: TrainingGoalId;
  split: WorkoutSplitId;
  experience: ExperienceLevel;
  location: TrainingLocation;
  equipment: string[];
  daysPerWeek: number;
  sessionDuration: number; // in minutes (30, 45, 60, 75, 90)
  targetMuscles: string[];
  exercisePreferences?: string;
}

export interface PersonalizedWorkoutPlan {
  id: string;
  userId: string;
  planName: string;
  goal: string;
  goalId: TrainingGoalId;
  split: string;
  splitId: WorkoutSplitId;
  experience: ExperienceLevel;
  location: TrainingLocation;
  equipment: string[];
  daysPerWeek: number;
  sessionDuration: number;
  targetMuscles: string[];
  exercisePreferences?: string;
  schedule: DailyWorkout[];
  createdAt: string;
  updatedAt: string;
}

export interface ExerciseSetLog {
  setNumber: number;
  weight: number;
  reps: number;
  completed: boolean;
}

export interface SessionExerciseLog {
  exerciseId: string;
  exerciseName: string;
  targetSets: number;
  targetReps: string;
  targetRestSeconds: number;
  sets: ExerciseSetLog[];
}
