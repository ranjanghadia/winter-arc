/**
 * Central Configuration for Winter Arc
 * All start/end dates, metadata, and pillar definitions are maintained here.
 */

export interface ArcConfig {
  year: number;
  appName: string;
  tagline: string;
  subtitle: string;
  startDate: string; // ISO format or valid date string
  endDate: string;   // ISO format or valid date string
  totalDays: number;
  pillars: {
    id: string;
    title: string;
    kicker: string;
    description: string;
    icon: string;
    highlight: string;
    metrics: string[];
  }[];
}

export interface ArcSeasonPreset {
  id: string;
  label: string;
  startDate: string; // YYYY-MM-DD
  endDate: string;   // YYYY-MM-DD
  badge: string;
}

export const ARC_SEASON_PRESETS: ArcSeasonPreset[] = [
  {
    id: 'winter-2026',
    label: 'Winter Arc 2026',
    startDate: '2026-10-01',
    endDate: '2026-12-30',
    badge: 'Oct – Dec 2026',
  },
  {
    id: 'newyear-2027',
    label: 'New Year Crucible 2027',
    startDate: '2027-01-01',
    endDate: '2027-03-31',
    badge: 'Jan – Mar 2027',
  },
  {
    id: 'spring-2027',
    label: 'Spring Discipline 2027',
    startDate: '2027-04-01',
    endDate: '2027-06-29',
    badge: 'Apr – Jun 2027',
  },
];

export const ARC_CONFIG: ArcConfig = {
  year: 2026,
  appName: 'WINTER ARC',
  tagline: 'Discipline now. Become unstoppable later.',
  subtitle: '90 days. No excuses. Build the version of yourself you always wanted.',
  // Configurable start and end dates
  startDate: '2026-10-01T00:00:00',
  endDate: '2026-12-30T23:59:59',
  totalDays: 90,
  pillars: [
    {
      id: 'goals',
      title: 'Ironclad Goals',
      kicker: 'Precision Focus',
      description: 'Zero ambiguity. Lock in 3 non-negotiable quarterly outcomes across physical, technical, and mental domains.',
      icon: 'Target',
      highlight: '3 Non-Negotiables',
      metrics: ['Milestone clarity', 'Daily objective lock', 'Quarterly finish line']
    },
    {
      id: 'habits',
      title: 'Atomic Habits',
      kicker: 'Daily Standard',
      description: 'Eliminate zero-days. Cold morning routines, disciplined digital hygiene, and unbroken daily micro-victories.',
      icon: 'Flame',
      highlight: 'Zero Zero-Days',
      metrics: ['Digital detox protocol', 'Wake-up consistency', 'Unbroken chain streak']
    },
    {
      id: 'progress',
      title: 'Progress Logging',
      kicker: 'Radical Honesty',
      description: 'Track the quantitative transformation. Day 1 vs Day 90 metric auditing with daily proof capture.',
      icon: 'TrendingUp',
      highlight: '90-Day Audit',
      metrics: ['Biometric delta', 'Daily output audit', 'Visual evolution capture']
    },
    {
      id: 'coding',
      title: 'Deep Work Coding',
      kicker: 'Technical Mastery',
      description: 'Escape tutorial purgatory. Commit 2+ hours of deep, uninterrupted code production and ship architecture every single week.',
      icon: 'Code2',
      highlight: 'Ship Production Apps',
      metrics: ['Zero tutorial hell', 'Production shipping', 'Algorithmic stamina']
    },
    {
      id: 'fitness',
      title: 'Physical Conditioning',
      kicker: 'Bodily Dominance',
      description: 'Heavy compound lifts, cold outdoor endurance, immaculate recovery, and dialed-in nutritional surplus or cut.',
      icon: 'Dumbbell',
      highlight: 'Hypertrophy & Endurance',
      metrics: ['Progressive overload', 'Sub-zero roadwork', 'Strict caloric discipline']
    },
    {
      id: 'study',
      title: 'High-Signal Study',
      kicker: 'Intellectual Rigor',
      description: 'Curated technical papers, philosophy, engineering fundamentals, and focused deliberate reading. No mindless algorithmic scrolling.',
      icon: 'BookOpen',
      highlight: 'Deliberate Intellect',
      metrics: ['Technical literature', 'Zero doomscrolling', 'Synthesized knowledge base']
    }
  ]
};
