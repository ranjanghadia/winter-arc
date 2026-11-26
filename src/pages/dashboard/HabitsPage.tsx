import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { HabitCard } from '../../components/habits/HabitCard';
import { HabitSkeleton, EmptyState } from '../../components/common/Skeletons';
import { createHabit } from '../../firebase/habitService';
import { HabitCategory } from '../../types/arc';
import {
  Flame,
  Plus,
  Sparkles,
  Zap,
} from 'lucide-react';

const SUGGESTED_HABITS: {
  name: string;
  category: HabitCategory;
  icon: string;
}[] = [
  { name: '05:30 Wake Up Early', category: 'Health', icon: 'Sun' },
  { name: '45-Min Heavy Compound Workout', category: 'Fitness', icon: 'Dumbbell' },
  { name: '2 Hours Deep Coding', category: 'Coding', icon: 'Code2' },
  { name: 'Daily DSA Practice (2 Problems)', category: 'Coding', icon: 'Brain' },
  { name: 'Read 25 Pages Non-Fiction', category: 'Study', icon: 'BookOpen' },
  { name: 'Drink 1 Gallon Water', category: 'Health', icon: 'Droplet' },
  { name: 'Device Blackout by 21:30', category: 'Personal', icon: 'Moon' },
  { name: 'Zero Social Media Feeds', category: 'Personal', icon: 'Shield' },
];

const FILTER_CATEGORIES = ['All', 'Health', 'Study', 'Coding', 'Fitness', 'Personal'];

export const HabitsPage: React.FC = () => {
  const { firebaseUser } = useAuth();
  const { habits, isLoadingHabits, openAddHabit, showToast } = useArcData();
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [isAddingSuggested, setIsAddingSuggested] = useState<string | null>(null);

  // Filter habits
  const filteredHabits = habits.filter((h) => {
    if (selectedCategory === 'All') return true;
    return h.category.toLowerCase() === selectedCategory.toLowerCase();
  });

  const handleQuickAddSuggested = async (suggested: (typeof SUGGESTED_HABITS)[0]) => {
    if (!firebaseUser) return;
    // Check if habit with same name already exists
    if (habits.some((h) => h.name.toLowerCase() === suggested.name.toLowerCase())) {
      showToast(`"${suggested.name}" is already in your habits`, 'info');
      return;
    }

    setIsAddingSuggested(suggested.name);
    try {
      await createHabit(firebaseUser.uid, {
        name: suggested.name,
        category: suggested.category,
        icon: suggested.icon,
        frequency: 'Every day',
      });
      showToast(`Added "${suggested.name}" to your Arc`, 'success');
    } catch {
      showToast('Failed to add suggested habit', 'error');
    } finally {
      setIsAddingSuggested(null);
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider">
            Daily Execution Standard
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Atomic Habits
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Build discipline through unbroken daily execution.
          </p>
        </div>

        <button
          onClick={openAddHabit}
          className="min-h-[44px] px-5 py-2.5 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(34,211,238,0.4)] transition-all cursor-pointer active:scale-95 self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4 stroke-[3]" />
          <span>ADD HABIT</span>
        </button>
      </div>

      {/* Suggested Habits Carousel / Pills */}
      <div className="p-4 rounded-2xl bg-slate-950/60 border border-slate-800/80">
        <div className="flex items-center gap-2 mb-2 text-xs font-mono-nums text-slate-400">
          <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
          <span>RECOMMENDED WINTER HABITS (TAP TO QUICK-ADD)</span>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1 pt-1 no-scrollbar">
          {SUGGESTED_HABITS.map((item) => {
            const alreadyAdded = habits.some(
              (h) => h.name.toLowerCase() === item.name.toLowerCase()
            );
            return (
              <button
                key={item.name}
                onClick={() => !alreadyAdded && handleQuickAddSuggested(item)}
                disabled={alreadyAdded || isAddingSuggested === item.name}
                className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-medium whitespace-nowrap border shrink-0 transition-all cursor-pointer ${
                  alreadyAdded
                    ? 'opacity-40 border-slate-800 bg-slate-900 text-slate-400 cursor-default'
                    : 'bg-slate-900/80 hover:bg-cyan-500/10 border-slate-700 hover:border-cyan-400/50 text-slate-200'
                }`}
              >
                <span>{alreadyAdded ? '✓ ' : '+ '}</span>
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Bar (Horizontally scrollable on mobile without page-level overflow) */}
      <div className="overflow-x-auto no-scrollbar -mx-4 px-4 sm:mx-0 sm:px-0">
        <div className="flex items-center gap-1.5 p-1 bg-slate-950/80 border border-slate-800 rounded-xl w-max sm:w-auto">
          {FILTER_CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 shadow-[0_0_12px_rgba(34,211,238,0.35)] font-bold'
                  : 'text-slate-400 hover:text-white hover:bg-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Content Area: Skeletons, Empty State, or Grid */}
      {isLoadingHabits ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <HabitSkeleton />
          <HabitSkeleton />
          <HabitSkeleton />
        </div>
      ) : filteredHabits.length === 0 ? (
        <EmptyState
          title="No Habits Tracked"
          quote="Your Winter Arc starts with one habit."
          actionText="CREATE FIRST HABIT"
          onAction={openAddHabit}
          icon={<Flame className="w-7 h-7 text-cyan-400" />}
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredHabits.map((habit) => (
            <HabitCard key={habit.id} habit={habit} />
          ))}
        </div>
      )}

      {/* Mobile Floating Action Button (FAB) */}
      <div className="md:hidden fixed right-5 bottom-20 z-30">
        <button
          onClick={openAddHabit}
          className="w-14 h-14 rounded-full bg-cyan-400 text-slate-950 shadow-[0_0_25px_rgba(34,211,238,0.6)] flex items-center justify-center active:scale-95 transition-transform"
          aria-label="Add habit"
        >
          <Plus className="w-7 h-7 stroke-[2.5]" />
        </button>
      </div>
    </div>
  );
};
