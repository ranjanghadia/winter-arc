export interface NoteFolder {
  id: string;
  userId: string;
  name: string;
  color?: string;
  createdAt: string;
  updatedAt: string;
}

export interface NoteItem {
  id: string;
  userId: string;
  title: string;
  content: string;
  folderId?: string | null;
  isPinned: boolean;
  createdAt: string;
  updatedAt: string;
}

export type PromiseStatus = 'not_started' | 'in_progress' | 'kept' | 'broken';

export interface MyPromise {
  id: string;
  userId: string;
  title: string;
  description: string;
  reason?: string;
  status: PromiseStatus;
  targetDate?: string;
  reminder?: string;
  reflection?: string;
  createdAt: string;
  updatedAt: string;
}

export type DreamCategory =
  | 'Career'
  | 'Education'
  | 'Fitness'
  | 'Travel'
  | 'Finance'
  | 'Relationships'
  | 'Personal Growth';

export type DreamPriority = 'Low' | 'Medium' | 'High';
export type DreamStatus = 'dreaming' | 'working' | 'achieved' | 'paused';

export interface DreamMilestone {
  id: string;
  text: string;
  completed: boolean;
}

export interface FutureDream {
  id: string;
  userId: string;
  title: string;
  description: string;
  category: DreamCategory;
  priority: DreamPriority;
  status: DreamStatus;
  targetDate?: string;
  coverImage?: string;
  icon?: string;
  progress: number; // 0 - 100
  milestones: DreamMilestone[];
  createdAt: string;
  updatedAt: string;
}
