import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createHabit, updateHabit } from '../../firebase/habitService';
import { HabitCategory } from '../../types/arc';
import {
  X,
  Flame,
  Dumbbell,
  Code2,
  BookOpen,
  Droplet,
  Moon,
  Sun,
  Shield,
  Target,
  Zap,
  Clock,
  Brain,
  Check,
} from 'lucide-react';

const CATEGORIES: HabitCategory[] = [
  'Health',
  'Study',
  'Coding',
  'Fitness',
  'Personal',
  'Other',
];

const ICONS = [
  { id: 'Flame', label: 'Discipline', icon: Flame },
  { id: 'Dumbbell', label: 'Workout', icon: Dumbbell },
  { id: 'Code2', label: 'Coding', icon: Code2 },
  { id: 'BookOpen', label: 'Study', icon: BookOpen },
  { id: 'Brain', label: 'Mindset', icon: Brain },
  { id: 'Droplet', label: 'Hydration', icon: Droplet },
  { id: 'Sun', label: 'Morning', icon: Sun },
  { id: 'Moon', label: 'Sleep', icon: Moon },
  { id: 'Target', label: 'Focus', icon: Target },
  { id: 'Zap', label: 'Energy', icon: Zap },
  { id: 'Shield', label: 'Purity', icon: Shield },
  { id: 'Clock', label: 'Time', icon: Clock },
];

export const HabitModal: React.FC = () => {
  const { firebaseUser } = useAuth();
  const { isHabitModalOpen, editingHabit, closeHabitModal, showToast } = useArcData();

  const [name, setName] = useState('');
  const [category, setCategory] = useState<HabitCategory>('Coding');
  const [icon, setIcon] = useState('Flame');
  const [frequency] = useState<'Every day'>('Every day');
  const [reminderTime, setReminderTime] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingHabit) {
      setName(editingHabit.name);
      setCategory(editingHabit.category);
      setIcon(editingHabit.icon || 'Flame');
      setReminderTime(editingHabit.reminderTime || '');
    } else {
      setName('');
      setCategory('Coding');
      setIcon('Flame');
      setReminderTime('');
    }
    setErrorMsg(null);
  }, [editingHabit, isHabitModalOpen]);

  if (!isHabitModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!name.trim()) {
      setErrorMsg('Please enter a habit name.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (editingHabit) {
        await updateHabit(firebaseUser.uid, editingHabit.id, {
          name: name.trim(),
          category,
          icon,
          reminderTime,
        });
        showToast('Habit updated successfully', 'success');
      } else {
        await createHabit(firebaseUser.uid, {
          name: name.trim(),
          category,
          icon,
          frequency,
          reminderTime,
        });
        showToast('Habit added to your Winter Arc', 'success');
      }
      closeHabitModal();
    } catch {
      setErrorMsg('Unable to save habit. Please check connection and try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full sm:max-w-lg max-h-[92vh] sm:max-h-[90vh] flex flex-col">
        <GlassCard
          variant="prominent"
          className="p-6 sm:p-8 border-cyan-500/30 rounded-t-2xl sm:rounded-2xl flex flex-col overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <Flame className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {editingHabit ? 'Edit Habit' : 'Forge New Habit'}
              </h2>
            </div>
            <button
              onClick={closeHabitModal}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
              aria-label="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {errorMsg && (
            <div className="mt-4 p-3 rounded-xl bg-rose-950/70 border border-rose-500/30 text-rose-300 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            {/* Habit Name */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Habit Name <span className="text-cyan-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Practice DSA or 45-Min Cold Run"
                required
                className="w-full px-4 h-12 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-11 px-2 rounded-xl text-xs font-medium border transition-all ${
                      category === cat
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Icon Picker */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Choose Symbol
              </label>
              <div className="grid grid-cols-6 gap-2">
                {ICONS.map((item) => {
                  const IconComp = item.icon;
                  const isSelected = icon === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setIcon(item.id)}
                      className={`h-11 rounded-xl flex items-center justify-center border transition-all ${
                        isSelected
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                      }`}
                      title={item.label}
                    >
                      <IconComp className="w-5 h-5" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Reminder Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Frequency
                </label>
                <div className="h-11 px-3 bg-slate-950/60 border border-slate-800 rounded-xl text-xs text-slate-300 flex items-center">
                  <span>Every day (Non-negotiable)</span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Target Time (Optional)
                </label>
                <input
                  type="time"
                  value={reminderTime}
                  onChange={(e) => setReminderTime(e.target.value)}
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={closeHabitModal}
                className="min-h-[44px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                disabled={!name.trim()}
                icon={<Check className="w-4 h-4" />}
                className="min-h-[44px]"
              >
                {editingHabit ? 'Save Changes' : 'Initialize Habit'}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
