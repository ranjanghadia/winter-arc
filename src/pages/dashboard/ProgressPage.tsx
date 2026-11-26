import React from 'react';
import { OverallPerformanceCard } from '../../components/progress/OverallPerformanceCard';
import { LevelCard } from '../../components/progress/LevelCard';
import { DailyScoreCard } from '../../components/progress/DailyScoreCard';
import { WeeklyAnalytics } from '../../components/progress/WeeklyAnalytics';
import { MonthlyAnalytics } from '../../components/progress/MonthlyAnalytics';
import { ProductivityHeatmap } from '../../components/progress/ProductivityHeatmap';
import { AchievementsList } from '../../components/progress/AchievementsList';
import { XpHistoryFeed } from '../../components/progress/XpHistoryFeed';
import { TrendingUp, Sparkles, Trophy, Calendar as CalendarIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export const ProgressPage: React.FC = () => {
  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-1.5 mb-1">
            <TrendingUp className="w-3.5 h-3.5" />
            <span>Quantitative Metamorphosis & Arc Analytics</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Arc Performance & Diagnostics
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Real-time analytics, XP progression, unbroken streaks, and quantitative accountability.
          </p>
        </div>

        <Link
          to="/calendar"
          className="min-h-[44px] px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-400 text-xs font-bold text-cyan-300 flex items-center justify-center gap-2 transition-all cursor-pointer self-start sm:self-auto shrink-0"
        >
          <CalendarIcon className="w-4 h-4 text-cyan-400" />
          <span>Full 90-Day Calendar</span>
        </Link>
      </div>

      {/* 2. Hero Overall Performance Card with Animated Circular Ring */}
      <OverallPerformanceCard />

      {/* 3. Level & Spartan Rank Card */}
      <LevelCard />

      {/* 4. Today's Execution Score Card (82 / 100) */}
      <DailyScoreCard />

      {/* 5. Weekly Performance Analytics (Mon - Sun bar charts) */}
      <WeeklyAnalytics />

      {/* 6. Productivity Heatmap (90-Day GitHub-style Matrix) */}
      <ProductivityHeatmap />

      {/* 7. Monthly Aggregates */}
      <MonthlyAnalytics />

      {/* 8. Achievements Crucible */}
      <AchievementsList />

      {/* 9. XP History Ledger Feed */}
      <XpHistoryFeed />
    </div>
  );
};
