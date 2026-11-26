import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createStudySession, createSubject } from '../../firebase/studyService';
import { updateGoalProgress } from '../../firebase/goalService';
import { getTodayDateString } from '../../utils/dateUtils';
import { X, BookOpen, Check, Target } from 'lucide-react';

export const StudyLogModal: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    isStudyLogModalOpen,
    studyLogInitialData,
    closeStudyLogModal,
    subjects,
    goals,
    showToast,
    awardUserXp,
  } = useArcData();

  const [subjectName, setSubjectName] = useState('');
  const [topic, setTopic] = useState('');
  const [duration, setDuration] = useState<number | ''>(25);
  const [date, setDate] = useState(getTodayDateString());
  const [notes, setNotes] = useState('');
  const [goalId, setGoalId] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (studyLogInitialData) {
      setDuration(studyLogInitialData.duration || 25);
      setSubjectName(studyLogInitialData.subjectName || (subjects[0]?.name || 'Machine Learning'));
    } else {
      setDuration(25);
      setSubjectName(subjects[0]?.name || 'Machine Learning');
    }
    setTopic('');
    setDate(getTodayDateString());
    setNotes('');
    setGoalId('');
    setErrorMsg(null);
  }, [studyLogInitialData, isStudyLogModalOpen, subjects]);

  if (!isStudyLogModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    if (!subjectName.trim()) {
      setErrorMsg('Please specify a subject.');
      return;
    }
    const numDuration = Number(duration);
    if (!numDuration || numDuration <= 0) {
      setErrorMsg('Please specify a valid study duration.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      // Find or create subject
      let targetSubjectId = subjects.find(
        (s) => s.name.toLowerCase() === subjectName.trim().toLowerCase()
      )?.id;

      if (!targetSubjectId) {
        const createdSubj = await createSubject(firebaseUser.uid, subjectName.trim());
        targetSubjectId = createdSubj.id;
      }

      const newSession = await createStudySession(firebaseUser.uid, {
        subjectId: targetSubjectId,
        subjectName: subjectName.trim(),
        topic: topic.trim(),
        duration: numDuration,
        date,
        notes: notes.trim(),
        goalId: goalId || undefined,
      });

      // If connected to a goal, increment goal progress
      if (goalId) {
        const matchedGoal = goals.find((g) => g.id === goalId);
        if (matchedGoal) {
          const hoursAdded = Math.round((numDuration / 60) * 10) / 10;
          await updateGoalProgress(firebaseUser.uid, matchedGoal, (matchedGoal.currentProgress || 0) + hoursAdded);
        }
      }

      const xpAmount = Math.max(10, Math.round((numDuration / 60) * 20));
      await awardUserXp('study', newSession.id, `Studied ${subjectName} (${numDuration}m)`, xpAmount, date);
      closeStudyLogModal();
    } catch {
      setErrorMsg('Failed to save study session. Please try again.');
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
                <BookOpen className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  What did you study?
                </h2>
                <div className="text-xs text-slate-400">Record focused learning session</div>
              </div>
            </div>
            <button
              onClick={closeStudyLogModal}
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
            {/* Subject */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Subject / Discipline <span className="text-cyan-400">*</span>
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
                {subjects.slice(0, 5).map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSubjectName(s.name)}
                    className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                      subjectName === s.name
                        ? 'bg-cyan-500 text-slate-950 font-bold border-cyan-400'
                        : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
              <input
                type="text"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                placeholder="e.g., Machine Learning, Operating Systems, DSA"
                required
                className="w-full px-4 h-12 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Topic */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Specific Topic
              </label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Gradient Descent or B-Trees"
                className="w-full px-4 h-11 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>

            {/* Duration & Date */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Duration (Minutes) <span className="text-cyan-400">*</span>
                </label>
                <input
                  type="number"
                  min="1"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value ? Number(e.target.value) : '')}
                  required
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400 font-mono-nums"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Date
                </label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
                />
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Notes & Key Takeaways
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="Summary, proofs, or references..."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            {/* Link to Goal */}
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
                  <option value="">None / General Study</option>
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
                onClick={closeStudyLogModal}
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
                Save Session
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
