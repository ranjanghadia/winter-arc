import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createGoal, updateGoal } from '../../firebase/goalService';
import { GoalCategory, GoalPriority, GoalStatus } from '../../types/arc';
import { X, Target, Check } from 'lucide-react';

const CATEGORIES: { id: GoalCategory; label: string; icon: string }[] = [
  { id: 'Career', label: 'Career 💻', icon: '💻' },
  { id: 'Academics', label: 'Academics 📚', icon: '📚' },
  { id: 'Fitness', label: 'Fitness 🏋️', icon: '🏋️' },
  { id: 'Personal', label: 'Personal 🧠', icon: '🧠' },
];

const PRIORITIES: GoalPriority[] = ['High', 'Medium', 'Low'];
const STATUSES: GoalStatus[] = ['Not Started', 'In Progress', 'Completed'];

export const GoalModal: React.FC = () => {
  const { firebaseUser } = useAuth();
  const { isGoalModalOpen, editingGoal, closeGoalModal, showToast } = useArcData();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState<GoalCategory>('Career');
  const [targetNumber, setTargetNumber] = useState<number | ''>(100);
  const [targetUnit, setTargetUnit] = useState('Problems');
  const [currentProgress, setCurrentProgress] = useState<number | ''>(0);
  const [deadline, setDeadline] = useState('2026-12-30');
  const [priority, setPriority] = useState<GoalPriority>('High');
  const [status, setStatus] = useState<GoalStatus>('In Progress');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingGoal) {
      setTitle(editingGoal.title);
      setDescription(editingGoal.description || '');
      setCategory(editingGoal.category);
      setTargetNumber(editingGoal.targetNumber !== undefined ? editingGoal.targetNumber : 100);
      setTargetUnit(editingGoal.targetUnit || 'Units');
      setCurrentProgress(editingGoal.currentProgress || 0);
      setDeadline(editingGoal.deadline || '2026-12-30');
      setPriority(editingGoal.priority);
      setStatus(editingGoal.status);
    } else {
      setTitle('');
      setDescription('');
      setCategory('Career');
      setTargetNumber(100);
      setTargetUnit('Problems');
      setCurrentProgress(0);
      setDeadline('2026-12-30');
      setPriority('High');
      setStatus('In Progress');
    }
    setErrorMsg(null);
  }, [editingGoal, isGoalModalOpen]);

  if (!isGoalModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!title.trim()) {
      setErrorMsg('Please specify a goal name.');
      return;
    }
    if (!deadline) {
      setErrorMsg('Please choose a target deadline.');
      return;
    }

    const numericProgress = Number(currentProgress) || 0;
    const numericTarget = Number(targetNumber) || 0;

    if (numericProgress < 0) {
      setErrorMsg('Progress cannot be negative.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    const formattedTarget = numericTarget > 0 ? `${numericTarget} ${targetUnit}` : '';
    let finalStatus = status;
    if (numericTarget > 0) {
      if (numericProgress >= numericTarget) {
        finalStatus = 'Completed';
      } else if (finalStatus === 'Completed') {
        finalStatus = 'In Progress';
      }
    }

    try {
      if (editingGoal) {
        await updateGoal(firebaseUser.uid, editingGoal.id, {
          title: title.trim(),
          description: description.trim(),
          category,
          target: formattedTarget,
          targetNumber: numericTarget > 0 ? numericTarget : undefined,
          targetUnit: targetUnit.trim(),
          currentProgress: numericProgress,
          deadline,
          priority,
          status: finalStatus,
        });
        showToast('Goal updated successfully', 'success');
      } else {
        await createGoal(firebaseUser.uid, {
          title: title.trim(),
          description: description.trim(),
          category,
          target: formattedTarget,
          targetNumber: numericTarget > 0 ? numericTarget : undefined,
          targetUnit: targetUnit.trim(),
          currentProgress: numericProgress,
          deadline,
          priority,
          status: finalStatus,
        });
        showToast('New Ironclad Goal initialized', 'success');
      }
      closeGoalModal();
    } catch {
      setErrorMsg('Failed to save goal. Please check your network connection.');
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
                <Target className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {editingGoal ? 'Edit Objective' : 'Forge Ironclad Goal'}
              </h2>
            </div>
            <button
              onClick={closeGoalModal}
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
            {/* Goal Title */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Goal Name <span className="text-cyan-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Become Strong in DSA or Attain 10% Body Fat"
                required
                className="w-full px-4 h-12 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Description (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Key strategy, roadmap, or non-negotiable standards..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Category
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setCategory(cat.id)}
                    className={`h-11 px-3 rounded-xl text-xs font-medium border text-left flex items-center justify-between transition-all ${
                      category === cat.id
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold shadow-[0_0_15px_rgba(34,211,238,0.3)]'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <span>{cat.label}</span>
                    {category === cat.id && <Check className="w-3.5 h-3.5" />}
                  </button>
                ))}
              </div>
            </div>

            {/* Target and Unit */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Numeric Target
                </label>
                <input
                  type="number"
                  min="1"
                  value={targetNumber}
                  onChange={(e) => setTargetNumber(e.target.value ? Number(e.target.value) : '')}
                  placeholder="300"
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Unit / Metric
                </label>
                <input
                  type="text"
                  value={targetUnit}
                  onChange={(e) => setTargetUnit(e.target.value)}
                  placeholder="Problems, kg, km, chapters"
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Current Progress & Deadline */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Current Progress
                </label>
                <input
                  type="number"
                  min="0"
                  value={currentProgress}
                  onChange={(e) => setCurrentProgress(e.target.value ? Number(e.target.value) : '')}
                  placeholder="0"
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Deadline <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="date"
                  value={deadline}
                  onChange={(e) => setDeadline(e.target.value)}
                  required
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Priority & Status */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Priority
                </label>
                <div className="flex gap-1.5">
                  {PRIORITIES.map((p) => (
                    <button
                      key={p}
                      type="button"
                      onClick={() => setPriority(p)}
                      className={`flex-1 h-10 rounded-lg text-xs font-semibold border transition-all ${
                        priority === p
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Status
                </label>
                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value as GoalStatus)}
                  className="w-full px-3 h-10 bg-slate-950 border border-slate-700 rounded-lg text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Actions */}
            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={closeGoalModal}
                className="min-h-[44px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                disabled={!title.trim() || !deadline}
                icon={<Check className="w-4 h-4" />}
                className="min-h-[44px]"
              >
                {editingGoal ? 'Update Goal' : 'Save Goal'}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
