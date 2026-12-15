import React, { useState, useEffect } from 'react';
import { GlassCard } from '../GlassCard';
import { Button } from '../Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { createCalendarReminder, updateCalendarReminder } from '../../firebase/reminderService';
import { CalendarReminder, ReminderCategory } from '../../types/reminder';
import { REMINDER_CATEGORIES } from './reminderMeta';
import { getTodayDateString } from '../../utils/dateUtils';
import {
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
} from '../../utils/notificationService';
import { X, Bell, Calendar, Clock, Check, AlertCircle } from 'lucide-react';

interface ReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialDate?: string;
  editingReminder?: CalendarReminder | null;
}

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  onClose,
  initialDate,
  editingReminder,
}) => {
  const { firebaseUser } = useAuth();
  const { showToast } = useArcData();

  const [title, setTitle] = useState('');
  const [notes, setNotes] = useState('');
  const [date, setDate] = useState(getTodayDateString());
  const [time, setTime] = useState('09:00');
  const [category, setCategory] = useState<ReminderCategory>('general');
  const [notifyBrowser, setNotifyBrowser] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen) return;
    if (editingReminder) {
      setTitle(editingReminder.title);
      setNotes(editingReminder.notes || '');
      setDate(editingReminder.date || getTodayDateString());
      setTime(editingReminder.time || '09:00');
      setCategory(editingReminder.category || 'general');
      setNotifyBrowser(editingReminder.notifyBrowser);
    } else {
      setTitle('');
      setNotes('');
      setDate(initialDate || getTodayDateString());
      setTime('09:00');
      setCategory('general');
      setNotifyBrowser(true);
    }
    setErrorMsg(null);
  }, [isOpen, initialDate, editingReminder]);

  if (!isOpen) return null;

  const handleToggleNotify = async () => {
    const nextVal = !notifyBrowser;
    if (nextVal && isNotificationSupported() && getNotificationPermission() === 'default') {
      await requestNotificationPermission();
    }
    setNotifyBrowser(nextVal);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser) return;

    if (!title.trim()) {
      setErrorMsg('Please enter a reminder title.');
      return;
    }
    if (!date) {
      setErrorMsg('Please choose a date.');
      return;
    }
    if (!time) {
      setErrorMsg('Please choose a time.');
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      if (notifyBrowser && isNotificationSupported() && getNotificationPermission() === 'default') {
        await requestNotificationPermission();
      }

      if (editingReminder) {
        await updateCalendarReminder(firebaseUser.uid, editingReminder.id, {
          title: title.trim(),
          notes: notes.trim(),
          date,
          time,
          category,
          notifyBrowser,
        });
        showToast('Reminder updated', 'success');
      } else {
        await createCalendarReminder(firebaseUser.uid, {
          title: title.trim(),
          notes: notes.trim(),
          date,
          time,
          category,
          notifyBrowser,
        });
        showToast('Calendar reminder scheduled', 'success');
      }
      onClose();
    } catch {
      setErrorMsg('Failed to save reminder. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="w-full sm:max-w-lg max-h-[92vh] sm:max-h-[90vh] flex flex-col">
        <GlassCard
          variant="prominent"
          className="p-6 sm:p-7 border-cyan-500/35 rounded-t-2xl sm:rounded-2xl flex flex-col overflow-y-auto"
        >
          {/* Header */}
          <div className="flex items-center justify-between pb-4 border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300">
                <Bell className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white tracking-tight">
                  {editingReminder ? 'Edit Calendar Reminder' : 'Set Calendar Reminder'}
                </h2>
                <p className="text-[11px] text-slate-400">
                  Schedule a tactical alert on your Winter Arc calendar
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-2 min-w-[44px] min-h-[44px] flex items-center justify-center text-slate-400 hover:text-white rounded-lg hover:bg-slate-900 transition-colors cursor-pointer"
              aria-label="Close reminder modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4 pt-4">
            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Title */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-400 mb-1.5">
                Reminder Title *
              </label>
              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Mock Interview, Leg Day, Submit Assignment"
                maxLength={160}
                autoFocus
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-400 text-sm text-white placeholder-slate-500 focus:outline-none min-h-[44px]"
              />
            </div>

            {/* Date & Time */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-400 mb-1.5">
                  Date *
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus-within:border-cyan-400 min-h-[44px]">
                  <Calendar className="w-4 h-4 text-cyan-400 shrink-0" />
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    className="w-full bg-transparent text-sm text-white font-mono-nums focus:outline-none cursor-pointer"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-400 mb-1.5">
                  Time *
                </label>
                <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 focus-within:border-cyan-400 min-h-[44px]">
                  <Clock className="w-4 h-4 text-cyan-400 shrink-0" />
                  <input
                    type="time"
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-transparent text-sm text-white font-mono-nums focus:outline-none cursor-pointer"
                  />
                </div>
              </div>
            </div>

            {/* Category */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-400 mb-1.5">
                Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {REMINDER_CATEGORIES.map((cat) => {
                  const isActive = category === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setCategory(cat.id)}
                      className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer min-h-[40px] ${
                        isActive
                          ? `${cat.badgeClass} shadow-[0_0_12px_rgba(34,211,238,0.18)]`
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${cat.dotClass}`} />
                      <span>{cat.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-400 mb-1.5">
                Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                maxLength={1000}
                placeholder="Any extra context, links, or checklist details..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 focus:border-cyan-400 text-sm text-white placeholder-slate-500 focus:outline-none resize-none"
              />
            </div>

            {/* Alert Toggle */}
            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-800 flex items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Browser & In-App Alert</span>
                </div>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  Trigger a notification + toast alert at the scheduled time
                </p>
              </div>
              <button
                type="button"
                onClick={handleToggleNotify}
                aria-label="Toggle reminder notification"
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 items-center p-0.5 ${
                  notifyBrowser ? 'bg-cyan-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full shadow-md transition duration-200 ${
                    notifyBrowser ? 'translate-x-5 bg-white' : 'translate-x-0 bg-slate-400'
                  }`}
                />
              </button>
            </div>

            {/* Footer Buttons */}
            <div className="flex items-center gap-3 pt-2">
              <Button
                type="button"
                variant="secondary"
                size="md"
                onClick={onClose}
                className="w-1/2 min-h-[44px]"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="md"
                disabled={isSubmitting}
                icon={<Check className="w-4 h-4" />}
                className="w-1/2 min-h-[44px]"
              >
                {isSubmitting ? 'Saving...' : editingReminder ? 'Save Changes' : 'Add Reminder'}
              </Button>
            </div>
          </form>
        </GlassCard>
      </div>
    </div>
  );
};
