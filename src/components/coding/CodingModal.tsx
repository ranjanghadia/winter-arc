import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createCodingProblem, updateCodingProblem } from '../../firebase/codingService';
import { updateGoalProgress } from '../../firebase/goalService';
import { CodingDifficulty, CodingPlatform } from '../../types/step4';
import { getTodayDateString } from '../../utils/dateUtils';
import { X, Code2, Check, Target, ExternalLink } from 'lucide-react';

const PLATFORMS: CodingPlatform[] = [
  'LeetCode',
  'Codeforces',
  'CodeChef',
  'HackerRank',
  'GeeksforGeeks',
  'Other',
];

const DIFFICULTIES: CodingDifficulty[] = ['Easy', 'Medium', 'Hard'];

const COMMON_TOPICS = [
  'Arrays & Hashing',
  'Two Pointers',
  'Sliding Window',
  'Binary Search',
  'Trees & BST',
  'Graphs & BFS/DFS',
  'Dynamic Programming',
  'Heaps & Priority Queues',
  'Backtracking',
  'System Design',
];

export const CodingModal: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    isCodingModalOpen,
    editingCodingProblem,
    closeCodingModal,
    goals,
    showToast,
    awardUserXp,
  } = useArcData();

  const [name, setName] = useState('');
  const [platform, setPlatform] = useState<CodingPlatform>('LeetCode');
  const [difficulty, setDifficulty] = useState<CodingDifficulty>('Medium');
  const [topic, setTopic] = useState('Dynamic Programming');
  const [url, setUrl] = useState('');
  const [dateSolved, setDateSolved] = useState(getTodayDateString());
  const [timeTaken, setTimeTaken] = useState<number | ''>(25);
  const [notes, setNotes] = useState('');
  const [goalId, setGoalId] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingCodingProblem) {
      setName(editingCodingProblem.name);
      setPlatform(editingCodingProblem.platform);
      setDifficulty(editingCodingProblem.difficulty);
      setTopic(editingCodingProblem.topic);
      setUrl(editingCodingProblem.url || '');
      setDateSolved(editingCodingProblem.dateSolved);
      setTimeTaken(editingCodingProblem.timeTaken || '');
      setNotes(editingCodingProblem.notes || '');
      setGoalId(editingCodingProblem.goalId || '');
    } else {
      setName('');
      setPlatform('LeetCode');
      setDifficulty('Medium');
      setTopic('Dynamic Programming');
      setUrl('');
      setDateSolved(getTodayDateString());
      setTimeTaken(25);
      setNotes('');
      setGoalId('');
    }
    setErrorMsg(null);
  }, [editingCodingProblem, isCodingModalOpen]);

  if (!isCodingModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!name.trim()) {
      setErrorMsg('Problem name is required.');
      return;
    }
    if (!topic.trim()) {
      setErrorMsg('Topic or category is required.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (editingCodingProblem) {
        await updateCodingProblem(firebaseUser.uid, editingCodingProblem.id, {
          name: name.trim(),
          platform,
          difficulty,
          topic: topic.trim(),
          url: url.trim(),
          dateSolved,
          timeTaken: timeTaken ? Number(timeTaken) : undefined,
          notes: notes.trim(),
          goalId: goalId || undefined,
        });
        showToast(`Problem "${name.trim()}" updated`, 'success');
      } else {
        const newProb = await createCodingProblem(firebaseUser.uid, {
          name: name.trim(),
          platform,
          difficulty,
          topic: topic.trim(),
          url: url.trim(),
          dateSolved,
          timeTaken: timeTaken ? Number(timeTaken) : undefined,
          notes: notes.trim(),
          goalId: goalId || undefined,
        });

        // Increment goal progress if linked
        if (goalId) {
          const matched = goals.find((g) => g.id === goalId);
          if (matched) {
            await updateGoalProgress(firebaseUser.uid, matched, (matched.currentProgress || 0) + 1);
          }
        }
        await awardUserXp('coding', newProb.id, `Solved ${name.trim()} (${difficulty})`, 25, dateSolved);
      }

      closeCodingModal();
    } catch {
      setErrorMsg('Failed to save coding problem. Please try again.');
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
                <Code2 className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {editingCodingProblem ? 'Edit Solved Problem' : 'Log Solved Problem'}
                </h2>
                <div className="text-xs text-slate-400">Record algorithmic victory & complexity notes</div>
              </div>
            </div>
            <button
              onClick={closeCodingModal}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors"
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
            {/* Problem Name */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Problem Name <span className="text-cyan-400">*</span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. LRU Cache, Median of Two Sorted Arrays"
                required
                className="w-full px-4 h-12 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Platform & Difficulty */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Platform
                </label>
                <select
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as CodingPlatform)}
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  {PLATFORMS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Difficulty
                </label>
                <div className="grid grid-cols-3 gap-1.5 h-11">
                  {DIFFICULTIES.map((d) => {
                    const isSelected = difficulty === d;
                    const colorClasses =
                      d === 'Easy'
                        ? isSelected ? 'bg-emerald-500 text-slate-950 border-emerald-400 font-bold' : 'border-slate-800 text-emerald-400'
                        : d === 'Medium'
                        ? isSelected ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold' : 'border-slate-800 text-amber-400'
                        : isSelected ? 'bg-rose-500 text-white border-rose-400 font-bold' : 'border-slate-800 text-rose-400';

                    return (
                      <button
                        key={d}
                        type="button"
                        onClick={() => setDifficulty(d)}
                        className={`rounded-xl border text-xs font-mono-nums flex items-center justify-center transition-all ${colorClasses}`}
                      >
                        {d}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Topic with Quick Chips */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Topic / Pattern <span className="text-cyan-400">*</span>
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2 max-h-24 overflow-y-auto pr-1">
                {COMMON_TOPICS.map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setTopic(t)}
                    className={`text-[11px] px-2.5 py-1 rounded-lg border transition-all ${
                      topic === t
                        ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g. Dynamic Programming, Graphs"
                required
                className="w-full px-4 h-11 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* URL & Time Taken */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Problem URL (Optional)
                </label>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="https://leetcode.com/problems/..."
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Time Taken (Minutes)
                </label>
                <input
                  type="number"
                  min="1"
                  value={timeTaken}
                  onChange={(e) => setTimeTaken(e.target.value ? Number(e.target.value) : '')}
                  placeholder="25"
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono-nums focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Date Solved */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Date Solved
              </label>
              <input
                type="date"
                value={dateSolved}
                onChange={(e) => setDateSolved(e.target.value)}
                required
                className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Notes & Solution Complexity */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Approach, Time/Space Complexity & Key Learnings
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={3}
                placeholder="e.g. Solved with monotonic stack in O(N) time and O(N) space. Watch for edge case when stack is empty."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            {/* Connect to Goal */}
            {goals.length > 0 && (
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5 flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Connect to Goal (Optional)</span>
                </label>
                <select
                  value={goalId}
                  onChange={(e) => setGoalId(e.target.value)}
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                >
                  <option value="">None / General Practice</option>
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
                onClick={closeCodingModal}
                className="min-h-[44px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSubmitting}
                icon={<Check className="w-4 h-4" />}
                className="min-h-[44px]"
              >
                {editingCodingProblem ? 'Update Problem' : 'Save Problem'}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
