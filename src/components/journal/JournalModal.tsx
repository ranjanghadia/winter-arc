import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createOrUpdateJournalEntry } from '../../firebase/journalService';
import { JournalMood } from '../../types/step4';
import { getTodayDateString } from '../../utils/dateUtils';
import { X, PenTool, Check, Sparkles } from 'lucide-react';

const MOODS: { mood: JournalMood; label: string }[] = [
  { mood: '🔥', label: 'Unstoppable' },
  { mood: '😄', label: 'Victorious' },
  { mood: '🙂', label: 'Steady' },
  { mood: '😐', label: 'Neutral' },
  { mood: '😞', label: 'Struggling' },
];

export const JournalModal: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    isJournalModalOpen,
    editingJournalEntry,
    closeJournalModal,
    showToast,
    awardUserXp,
  } = useArcData();

  const [date, setDate] = useState(getTodayDateString());
  const [mood, setMood] = useState<JournalMood>('🔥');
  const [today, setToday] = useState('');
  const [accomplishments, setAccomplishments] = useState('');
  const [problems, setProblems] = useState('');
  const [tomorrow, setTomorrow] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingJournalEntry) {
      setDate(editingJournalEntry.date);
      setMood(editingJournalEntry.mood);
      setToday(editingJournalEntry.today || '');
      setAccomplishments(editingJournalEntry.accomplishments || '');
      setProblems(editingJournalEntry.problems || '');
      setTomorrow(editingJournalEntry.tomorrow || '');
    } else {
      setDate(getTodayDateString());
      setMood('🔥');
      setToday('');
      setAccomplishments('');
      setProblems('');
      setTomorrow('');
    }
    setErrorMsg(null);
  }, [editingJournalEntry, isJournalModalOpen]);

  if (!isJournalModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!today.trim() && !accomplishments.trim()) {
      setErrorMsg('Please write at least a brief reflection or accomplishment.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const savedEntry = await createOrUpdateJournalEntry(firebaseUser.uid, {
        date,
        mood,
        today: today.trim(),
        accomplishments: accomplishments.trim(),
        problems: problems.trim(),
        tomorrow: tomorrow.trim(),
        existingId: editingJournalEntry?.id,
      });

      await awardUserXp('journal', savedEntry.id, `Daily Crucible Reflection (${date})`, 10, date);
      closeJournalModal();
    } catch {
      setErrorMsg('Failed to save journal reflection. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/80 backdrop-blur-md">
      <div className="w-full sm:max-w-xl max-h-[94vh] sm:max-h-[90vh] flex flex-col">
        <GlassCard
          variant="prominent"
          className="p-6 sm:p-8 border-cyan-500/30 rounded-t-2xl sm:rounded-2xl flex flex-col overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
                <PenTool className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {editingJournalEntry ? 'Edit Crucible Journal' : 'Daily Crucible Reflection'}
                </h2>
                <div className="text-xs text-slate-400">Radical honesty, friction auditing, & battle plans</div>
              </div>
            </div>
            <button
              onClick={closeJournalModal}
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
            {/* Date & Mood Selection */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Crucible Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Dominant Mindset State
                </label>
                <div className="flex items-center justify-between gap-1 h-11 px-2 bg-slate-950 border border-slate-700 rounded-xl">
                  {MOODS.map((m) => (
                    <button
                      key={m.mood}
                      type="button"
                      onClick={() => setMood(m.mood)}
                      title={m.label}
                      className={`text-lg p-1.5 rounded-lg transition-transform ${
                        mood === m.mood
                          ? 'bg-cyan-500/20 scale-125 border border-cyan-400'
                          : 'opacity-50 hover:opacity-100 hover:scale-110'
                      }`}
                    >
                      {m.mood}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Today's Reflection */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Today's Core Reflection & Crucible Audit
              </label>
              <textarea
                value={today}
                onChange={(e) => setToday(e.target.value)}
                rows={3}
                placeholder="What was today's dominant trial? How did you respond to cold friction or mental resistance?"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
              />
            </div>

            {/* Wins & Accomplishments */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-emerald-400 mb-1.5">
                Accomplishments & Discipline Wins
              </label>
              <textarea
                value={accomplishments}
                onChange={(e) => setAccomplishments(e.target.value)}
                rows={2}
                placeholder="What did you execute with zero hesitation? (e.g. 5km morning run, 3 LeetCode problems, zero doomscrolling)"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
              />
            </div>

            {/* Problems & Friction */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-rose-400 mb-1.5">
                Friction Points & Discipline Slippages (Radical Honesty)
              </label>
              <textarea
                value={problems}
                onChange={(e) => setProblems(e.target.value)}
                rows={2}
                placeholder="Where did your mind attempt to negotiate? What excuses did you feel?"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
              />
            </div>

            {/* Tomorrow's Battle Plan */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-cyan-400 mb-1.5">
                Tomorrow's Battle Plan (Non-Negotiables)
              </label>
              <textarea
                value={tomorrow}
                onChange={(e) => setTomorrow(e.target.value)}
                rows={2}
                placeholder="Top 3 targets to conquer tomorrow before 12:00 PM."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none leading-relaxed"
              />
            </div>

            {/* Actions */}
            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={closeJournalModal}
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
                {editingJournalEntry ? 'Update Reflection' : 'Save Reflection'}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
