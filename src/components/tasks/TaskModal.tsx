import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createTask, updateTask } from '../../firebase/taskService';
import { TaskCategory, TaskPriority } from '../../types/arc';
import { getTodayDateString } from '../../utils/dateUtils';
import { X, CheckSquare, Check, Target } from 'lucide-react';

const CATEGORIES: TaskCategory[] = ['Coding', 'Study', 'Fitness', 'Personal', 'Other'];
const PRIORITIES: TaskPriority[] = ['High', 'Medium', 'Low'];

export const TaskModal: React.FC = () => {
  const { firebaseUser } = useAuth();
  const { isTaskModalOpen, editingTask, closeTaskModal, goals, showToast } = useArcData();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState(getTodayDateString());
  const [priority, setPriority] = useState<TaskPriority>('High');
  const [category, setCategory] = useState<TaskCategory>('Coding');
  const [goalId, setGoalId] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingTask && editingTask.id) {
      setTitle(editingTask.title);
      setDescription(editingTask.description || '');
      setDueDate(editingTask.dueDate || getTodayDateString());
      setPriority(editingTask.priority);
      setCategory(editingTask.category);
      setGoalId(editingTask.goalId || '');
    } else if (editingTask && editingTask.goalId) {
      // pre-selected goal
      setTitle('');
      setDescription('');
      setDueDate(getTodayDateString());
      setPriority('High');
      setCategory('Coding');
      setGoalId(editingTask.goalId);
    } else {
      setTitle('');
      setDescription('');
      setDueDate(getTodayDateString());
      setPriority('High');
      setCategory('Coding');
      setGoalId('');
    }
    setErrorMsg(null);
  }, [editingTask, isTaskModalOpen]);

  if (!isTaskModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!title.trim()) {
      setErrorMsg('Please specify a task title.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (editingTask && editingTask.id) {
        await updateTask(firebaseUser.uid, editingTask.id, {
          title: title.trim(),
          description: description.trim(),
          dueDate,
          priority,
          category,
          goalId: goalId || undefined,
        });
        showToast('Task updated successfully', 'success');
      } else {
        await createTask(firebaseUser.uid, {
          title: title.trim(),
          description: description.trim(),
          dueDate,
          priority,
          category,
          goalId: goalId || undefined,
        });
        showToast('Action item queued', 'success');
      }
      closeTaskModal();
    } catch {
      setErrorMsg('Unable to save task. Please try again.');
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
                <CheckSquare className="w-4 h-4" />
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {editingTask && editingTask.id ? 'Edit Action Item' : 'Queue Daily Action Item'}
              </h2>
            </div>
            <button
              onClick={closeTaskModal}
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
            {/* Task Title */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Task Title <span className="text-cyan-400">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Solve 3 LeetCode problems or Learn Binary Search"
                required
                className="w-full px-4 h-12 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Notes / Subtasks (Optional)
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={2}
                placeholder="Specific instructions or constraints..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            {/* Due Date & Priority */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Due Date
                </label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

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
                      className={`flex-1 h-11 rounded-lg text-xs font-semibold border transition-all ${
                        priority === p
                          ? p === 'High'
                            ? 'bg-rose-500/20 text-rose-300 border-rose-400'
                            : 'bg-cyan-500/20 text-cyan-300 border-cyan-400'
                          : 'bg-slate-950 border-slate-800 text-slate-400'
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Category
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {CATEGORIES.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`h-10 rounded-xl text-xs font-medium border transition-all ${
                      category === cat
                        ? 'bg-cyan-500 text-slate-950 border-cyan-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Optional Linked Goal */}
            {goals.length > 0 && (
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Connect to Ironclad Goal (Optional)</span>
                </label>
                <select
                  value={goalId}
                  onChange={(e) => setGoalId(e.target.value)}
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="">None / Standalone Action Item</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.title} ({g.category})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Actions */}
            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={closeTaskModal}
                className="min-h-[44px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                disabled={!title.trim()}
                icon={<Check className="w-4 h-4" />}
                className="min-h-[44px]"
              >
                {editingTask && editingTask.id ? 'Save Changes' : 'Queue Task'}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
