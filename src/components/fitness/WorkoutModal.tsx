import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createWorkout, updateWorkout } from '../../firebase/fitnessService';
import { WorkoutType } from '../../types/step4';
import { getTodayDateString } from '../../utils/dateUtils';
import { X, Dumbbell, Check, Flame } from 'lucide-react';

const WORKOUT_TYPES: WorkoutType[] = [
  'Strength',
  'Running',
  'Walking',
  'Cycling',
  'Sports',
  'Other',
];

export const WorkoutModal: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    isWorkoutModalOpen,
    editingWorkout,
    initialWorkoutType,
    closeWorkoutModal,
    showToast,
    awardUserXp,
  } = useArcData();

  const [type, setType] = useState<WorkoutType>('Strength');
  const [duration, setDuration] = useState<number | ''>(60);
  const [date, setDate] = useState(getTodayDateString());
  const [exercises, setExercises] = useState('');
  const [notes, setNotes] = useState('');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (editingWorkout) {
      setType(editingWorkout.type);
      setDuration(editingWorkout.duration);
      setDate(editingWorkout.date);
      setExercises(editingWorkout.exercises || '');
      setNotes(editingWorkout.notes || '');
    } else {
      setType(initialWorkoutType || 'Strength');
      setDuration(type === 'Strength' ? 60 : 45);
      setDate(getTodayDateString());
      setExercises('');
      setNotes('');
    }
    setErrorMsg(null);
  }, [editingWorkout, isWorkoutModalOpen, initialWorkoutType]);

  if (!isWorkoutModalOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;
    const numDuration = Number(duration);
    if (!numDuration || numDuration <= 0) {
      setErrorMsg('Please specify a valid duration in minutes.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (editingWorkout) {
        await updateWorkout(firebaseUser.uid, editingWorkout.id, {
          type,
          duration: numDuration,
          date,
          exercises: exercises.trim(),
          notes: notes.trim(),
        });
        showToast(`Workout updated (${numDuration}m ${type})`, 'success');
      } else {
        const newWo = await createWorkout(firebaseUser.uid, {
          type,
          duration: numDuration,
          date,
          exercises: exercises.trim(),
          notes: notes.trim(),
        });
        await awardUserXp('workout', newWo.id, `Completed ${type} Workout (${numDuration}m)`, 20, date);
      }
      closeWorkoutModal();
    } catch {
      setErrorMsg('Failed to save workout session. Please try again.');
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
                <Dumbbell className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  {editingWorkout ? 'Edit Workout Session' : 'Log Physical Conditioning'}
                </h2>
                <div className="text-xs text-slate-400">Record compound movements, roadwork, & volume</div>
              </div>
            </div>
            <button
              onClick={closeWorkoutModal}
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
            {/* Workout Type */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Training Type <span className="text-cyan-400">*</span>
              </label>
              <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                {WORKOUT_TYPES.map((t) => {
                  const isSelected = type === t;
                  return (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setType(t)}
                      className={`min-h-[44px] rounded-xl text-xs font-mono-nums font-bold border transition-all flex items-center justify-center ${
                        isSelected
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-sm'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                      }`}
                    >
                      {t}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Duration & Date */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  placeholder="60"
                  className="w-full px-3 h-11 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white font-mono-nums focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Workout Date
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

            {/* Exercise Breakdown */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Exercises / Sets & Reps / Pace & Distance
              </label>
              <textarea
                value={exercises}
                onChange={(e) => setExercises(e.target.value)}
                rows={3}
                placeholder="e.g. Barbell Squats: 4x6 @ 130kg&#10;Romanian Deadlifts: 3x10 @ 100kg&#10;Pull-Ups: 4x10 bodyweight"
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none font-mono text-[11px]"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Recovery & Performance Notes
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                placeholder="e.g. Sub-zero morning run. Heart rate controlled. Zero lethargy."
                className="w-full px-3 py-2 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400 resize-none"
              />
            </div>

            {/* Actions */}
            <div className="pt-4 flex items-center justify-end gap-3 border-t border-slate-800">
              <Button
                type="button"
                variant="ghost"
                size="md"
                onClick={closeWorkoutModal}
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
                {editingWorkout ? 'Update Workout' : 'Save Workout'}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
