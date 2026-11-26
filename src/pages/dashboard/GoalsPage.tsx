import React, { useState } from 'react';
import { useArcData } from '../../context/ArcDataContext';
import { GoalCard } from '../../components/goals/GoalCard';
import { GoalSkeleton, EmptyState } from '../../components/common/Skeletons';
import { GoalCategory } from '../../types/arc';
import { getDeadlineStatus } from '../../utils/dateUtils';
import { Target, Plus } from 'lucide-react';

const STATUS_FILTERS = ['All', 'Active', 'Completed', 'Overdue'] as const;
const CATEGORY_FILTERS: ('All' | GoalCategory)[] = [
  'All',
  'Career',
  'Academics',
  'Fitness',
  'Personal',
];

export const GoalsPage: React.FC = () => {
  const { goals, isLoadingGoals, openAddGoal } = useArcData();

  const [statusFilter, setStatusFilter] = useState<'All' | 'Active' | 'Completed' | 'Overdue'>('All');
  const [categoryFilter, setCategoryFilter] = useState<'All' | GoalCategory>('All');

  const filteredGoals = goals.filter((g) => {
    // Category filter
    if (categoryFilter !== 'All' && g.category !== categoryFilter) return false;

    // Status filter
    const deadlineInfo = getDeadlineStatus(g.deadline);
    const isCompleted = g.status === 'Completed' || (g.targetNumber && g.currentProgress >= g.targetNumber);

    if (statusFilter === 'Active') {
      return !isCompleted;
    }
    if (statusFilter === 'Completed') {
      return isCompleted;
    }
    if (statusFilter === 'Overdue') {
      return !isCompleted && deadlineInfo.status === 'overdue';
    }
    return true;
  });

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider">
            Quarterly Objectives
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Ironclad Goals
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Major seasonal milestones in career, academics, fitness, and discipline.
          </p>
        </div>

        <button
          onClick={openAddGoal}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-pointer active:scale-95 self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>ADD GOAL</span>
        </button>
      </div>

      {/* Touch-Friendly Dual Filter Bars */}
      <div className="space-y-2">
        {/* Status Filters */}
        <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 border border-slate-800 rounded-xl w-max sm:w-auto">
            {STATUS_FILTERS.map((filter) => (
              <button
                key={filter}
                onClick={() => setStatusFilter(filter)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  statusFilter === filter
                    ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.35)] font-bold'
                    : 'text-slate-400 hover:text-white hover:bg-slate-900'
                }`}
              >
                {filter}
              </button>
            ))}
          </div>
        </div>

        {/* Category Filters */}
        <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
          <div className="flex items-center gap-1.5 p-1 bg-slate-950/40 border border-slate-800/60 rounded-xl w-max sm:w-auto">
            {CATEGORY_FILTERS.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[36px] px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-slate-800 text-cyan-300 font-bold border border-cyan-500/30'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {cat === 'All' ? 'All Categories' : cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Goals Content Grid */}
      {isLoadingGoals ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <GoalSkeleton />
          <GoalSkeleton />
          <GoalSkeleton />
        </div>
      ) : filteredGoals.length === 0 ? (
        <EmptyState
          title="No Goals Found"
          quote="Give yourself something worth chasing."
          actionText="CREATE GOAL"
          onAction={openAddGoal}
          icon={<Target className="w-7 h-7 text-cyan-400" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredGoals.map((goal) => (
            <GoalCard key={goal.id} goal={goal} />
          ))}
        </div>
      )}

      {/* Mobile Floating Action Button (FAB) */}
      <div className="md:hidden fixed right-5 bottom-20 z-30">
        <button
          onClick={openAddGoal}
          className="w-14 h-14 rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.6)] flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Add goal"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
