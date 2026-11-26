export interface StudySession {
  id: string;
  userId: string;
  subjectId?: string;
  subjectName: string;
  topic?: string;
  duration: number; // in minutes
  date: string; // YYYY-MM-DD
  notes?: string;
  goalId?: string;
  createdAt: string;
}

export interface Subject {
  id: string;
  userId: string;
  name: string;
  category?: string;
  totalMinutes: number;
  sessionCount: number;
  lastStudied?: string;
  createdAt: string;
}

export type CodingDifficulty = 'Easy' | 'Medium' | 'Hard';
export type CodingPlatform = 'LeetCode' | 'CodeChef' | 'Codeforces' | 'HackerRank' | 'GeeksforGeeks' | 'Other';

export interface CodingProblem {
  id: string;
  userId: string;
  name: string;
  platform: CodingPlatform;
  difficulty: CodingDifficulty;
  topic: string;
  url?: string;
  dateSolved: string; // YYYY-MM-DD
  notes?: string;
  timeTaken?: number; // in minutes
  goalId?: string;
  createdAt: string;
}

export type WorkoutType = 'Strength' | 'Running' | 'Walking' | 'Cycling' | 'Sports' | 'Other';

export interface Workout {
  id: string;
  userId: string;
  type: WorkoutType;
  duration: number; // in minutes
  exercises?: string;
  notes?: string;
  date: string; // YYYY-MM-DD
  createdAt: string;
}

export type JournalMood = '😞' | '😐' | '🙂' | '😄' | '🔥';

export interface JournalEntry {
  id: string;
  userId: string;
  date: string; // YYYY-MM-DD
  mood: JournalMood;
  today?: string;
  accomplishments?: string;
  problems?: string;
  tomorrow?: string;
  createdAt: string;
  updatedAt: string;
}
