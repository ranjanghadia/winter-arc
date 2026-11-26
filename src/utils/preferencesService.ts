export interface UserPreferences {
  dailyHabitsTarget: number;
  dailyStudyHoursTarget: number;
  dailyCodingTarget: number;
  dailyWorkoutMinutesTarget: number;
  weekStartsOn: 'Monday' | 'Sunday';
}

export const DEFAULT_USER_PREFERENCES: UserPreferences = {
  dailyHabitsTarget: 8,
  dailyStudyHoursTarget: 4,
  dailyCodingTarget: 3,
  dailyWorkoutMinutesTarget: 45,
  weekStartsOn: 'Monday',
};

const PREFS_STORAGE_KEY = 'winter_arc_user_preferences';

export function getUserPreferences(): UserPreferences {
  if (typeof window === 'undefined') return DEFAULT_USER_PREFERENCES;
  try {
    const raw = localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_USER_PREFERENCES;
    return { ...DEFAULT_USER_PREFERENCES, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_USER_PREFERENCES;
  }
}

export function saveUserPreferences(prefs: UserPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch (err) {
    console.error('Failed to save user preferences:', err);
  }
}
