import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { GlassCard } from '../../components/GlassCard';
import { Button } from '../../components/Button';
import { useArcData } from '../../context/ArcDataContext';
import { useAuth } from '../../context/AuthContext';
import { calculateCalendarDayDifference, formatDateString } from '../../utils/dateUtils';
import { CalendarDayModal } from '../../components/calendar/CalendarDayModal';
import { ReminderModal } from '../../components/calendar/ReminderModal';
import { getReminderCategoryMeta } from '../../components/calendar/reminderMeta';
import { DayAuditStats } from '../../types/step5';
import { CalendarReminder } from '../../types/reminder';
import {
  toggleCalendarReminder,
  deleteCalendarReminder,
} from '../../firebase/reminderService';
import {
  formatReminderTime,
  getNotificationPermission,
  isNotificationSupported,
  requestNotificationPermission,
  sendLocalNotification,
} from '../../utils/notificationService';
import {
  getReminderSoundEnabled,
  saveReminderSoundEnabled,
  playReminderAlertSound,
  unlockAlarmAudio,
} from '../../utils/alarmService';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Flame,
  ShieldCheck,
  Bell,
  Plus,
  Clock,
  Check,
  Pencil,
  Trash2,
  BellRing,
  Volume2,
  VolumeX,
  Sparkles,
} from 'lucide-react';

type ReminderFilter = 'upcoming' | 'today' | 'all' | 'completed';

export const CalendarPage: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    getDayAuditStats,
    overallStreak,
    longestStreak,
    challengeMetrics,
    calendarReminders,
    showToast,
  } = useArcData();

  const todayStr = challengeMetrics.todayStr;
  const now = new Date();

  const [viewYearMonth, setViewYearMonth] = useState<{ year: number; month: number }>({
    year: now.getFullYear(),
    month: now.getMonth(),
  });

  const [activeModalDate, setActiveModalDate] = useState<string | null>(null);
  const [isReminderModalOpen, setIsReminderModalOpen] = useState(false);
  const [reminderModalDate, setReminderModalDate] = useState<string>(todayStr);
  const [editingReminder, setEditingReminder] = useState<CalendarReminder | null>(null);
  const [reminderFilter, setReminderFilter] = useState<ReminderFilter>('upcoming');
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>(
    getNotificationPermission()
  );
  const [reminderSoundOn, setReminderSoundOn] = useState<boolean>(getReminderSoundEnabled);

  // Group reminders by YYYY-MM-DD for quick calendar grid lookup
  const remindersByDate = useMemo(() => {
    const map = new Map<string, CalendarReminder[]>();
    for (const rem of calendarReminders) {
      const existing = map.get(rem.date) || [];
      existing.push(rem);
      map.set(rem.date, existing);
    }
    return map;
  }, [calendarReminders]);

  const activeMonthDate = new Date(viewYearMonth.year, viewYearMonth.month, 1);
  const activeMonthName = activeMonthDate.toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const monthStartStr = `${viewYearMonth.year}-${String(viewYearMonth.month + 1).padStart(2, '0')}-01`;
  const monthEndDate = new Date(viewYearMonth.year, viewYearMonth.month + 1, 0);
  const monthEndStr = `${viewYearMonth.year}-${String(viewYearMonth.month + 1).padStart(2, '0')}-${String(monthEndDate.getDate()).padStart(2, '0')}`;
  const isActiveArcMonth =
    monthEndStr >= challengeMetrics.startDateStr && monthStartStr <= challengeMetrics.endDateStr;
  const isViewingCurrentMonth =
    viewYearMonth.year === now.getFullYear() && viewYearMonth.month === now.getMonth();

  const handleShiftMonth = (delta: number) => {
    const next = new Date(viewYearMonth.year, viewYearMonth.month + delta, 1);
    setViewYearMonth({ year: next.getFullYear(), month: next.getMonth() });
  };

  const handleJumpToday = () => {
    const cur = new Date();
    setViewYearMonth({ year: cur.getFullYear(), month: cur.getMonth() });
  };

  // Build days for active month
  const firstDayOfMonth = new Date(viewYearMonth.year, viewYearMonth.month, 1);
  const lastDayOfMonth = new Date(viewYearMonth.year, viewYearMonth.month + 1, 0);
  const numDays = lastDayOfMonth.getDate();

  // Monday = 0, Sunday = 6
  let firstDayWeekday = firstDayOfMonth.getDay() - 1;
  if (firstDayWeekday < 0) firstDayWeekday = 6;

  const blanks = Array.from({ length: firstDayWeekday }, (_, i) => i);
  const startStr = challengeMetrics.startDateStr;

  const monthDays = Array.from({ length: numDays }, (_, i) => {
    const dayNum = i + 1;
    const dateObj = new Date(viewYearMonth.year, viewYearMonth.month, dayNum);
    const dateStr = `${dateObj.getFullYear()}-${String(dateObj.getMonth() + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;

    const diffDays = calculateCalendarDayDifference(startStr, dateStr);
    const arcDay = diffDays >= 0 && diffDays < challengeMetrics.totalDays ? diffDays + 1 : null;

    const stats = getDayAuditStats(dateStr);
    const isToday = dateStr === todayStr;
    const isFuture = dateStr > todayStr;
    const dayReminders = remindersByDate.get(dateStr) || [];
    const pendingReminders = dayReminders.filter((r) => !r.completed);

    return {
      dayNum,
      dateStr,
      arcDay: arcDay !== null && arcDay > 0 && arcDay <= 90 ? arcDay : null,
      stats,
      isToday,
      isFuture,
      dayReminders,
      pendingReminders,
    };
  });

  // Always derive fresh stats for the open modal date
  const activeModalStats: DayAuditStats | null = activeModalDate
    ? getDayAuditStats(activeModalDate)
    : null;

  const statusStyles: Record<string, string> = {
    Excellent: 'border-emerald-500/40 bg-emerald-950/20 text-emerald-300',
    Good: 'border-cyan-500/40 bg-cyan-950/20 text-cyan-300',
    Partial: 'border-amber-500/40 bg-amber-950/20 text-amber-300',
    Missed: 'border-slate-800 bg-slate-950/40 text-slate-500',
  };

  const openCreateReminder = (date?: string) => {
    setEditingReminder(null);
    setReminderModalDate(date || todayStr);
    setIsReminderModalOpen(true);
  };

  const openEditReminder = (rem: CalendarReminder) => {
    setEditingReminder(rem);
    setReminderModalDate(rem.date);
    setIsReminderModalOpen(true);
  };

  const handleToggleReminder = async (rem: CalendarReminder) => {
    if (!firebaseUser) return;
    try {
      const done = await toggleCalendarReminder(firebaseUser.uid, rem);
      showToast(done ? 'Reminder completed' : 'Reminder marked pending', 'success');
    } catch {
      showToast('Could not update reminder', 'error');
    }
  };

  const handleDeleteReminder = async (rem: CalendarReminder) => {
    if (!firebaseUser) return;
    try {
      await deleteCalendarReminder(firebaseUser.uid, rem.id);
      showToast('Reminder deleted', 'info');
    } catch {
      showToast('Could not delete reminder', 'error');
    }
  };

  const handleEnableBrowserAlerts = async () => {
    const granted = await requestNotificationPermission();
    setNotifPermission(getNotificationPermission());
    if (granted) {
      showToast('Browser reminder alerts enabled!', 'success');
      sendLocalNotification(
        '🔔 Winter Arc Calendar',
        'Calendar reminders are now active. You will be alerted on schedule.'
      );
    } else {
      showToast('Browser notification permission was not granted', 'info');
    }
  };

  // Filtered reminders for list panel
  const filteredReminders = useMemo(() => {
    return calendarReminders.filter((r) => {
      if (reminderFilter === 'upcoming') {
        return !r.completed && r.date >= todayStr;
      }
      if (reminderFilter === 'today') {
        return r.date === todayStr;
      }
      if (reminderFilter === 'completed') {
        return r.completed;
      }
      return true;
    });
  }, [calendarReminders, reminderFilter, todayStr]);

  const upcomingCount = calendarReminders.filter((r) => !r.completed && r.date >= todayStr).length;
  const todayCount = calendarReminders.filter((r) => !r.completed && r.date === todayStr).length;
  const completedCount = calendarReminders.filter((r) => r.completed).length;

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-1.5 mb-1">
            <CalendarIcon className="w-3.5 h-3.5" />
            <span>90-Day Seasonal Crucible Matrix</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Winter Arc Calendar
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Track daily accountability and schedule custom calendar reminders.
          </p>
        </div>

        {/* Streak & Quick Reminder Action */}
        <div className="flex flex-wrap items-center gap-2.5 sm:gap-3">
          <div className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-amber-500/30 flex items-center gap-2">
            <Flame className="w-4 h-4 text-amber-400" />
            <span className="text-xs font-mono-nums font-bold text-white">
              {overallStreak} Day Streak
            </span>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900/80 border border-purple-500/30 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-purple-400" />
            <span className="text-xs font-mono-nums font-bold text-white">
              {longestStreak} Longest
            </span>
          </div>
          <Button
            variant="primary"
            size="sm"
            onClick={() => openCreateReminder(todayStr)}
            icon={<Plus className="w-4 h-4" />}
            className="min-h-[42px]"
          >
            Set Reminder
          </Button>
        </div>
      </div>

      {/* 2. Month Navigation & Calendar Card */}
      <GlassCard className="p-4 sm:p-7 border-slate-800">
        <div className="flex items-center justify-between pb-6 border-b border-slate-800 gap-2">
          <button
            type="button"
            onClick={() => handleShiftMonth(-1)}
            aria-label="Previous month"
            className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="text-center flex flex-col items-center">
            <h2 className="text-lg sm:text-xl font-black text-white tracking-wide uppercase font-mono-nums">
              {activeMonthName}
            </h2>
            <div className="flex items-center gap-2 mt-0.5">
              <span className="text-xs text-cyan-300 font-mono-nums">
                {isActiveArcMonth ? `Active 90-Day Arc (${challengeMetrics.startDateStr.slice(0, 4)})` : 'Extended Schedule'}
              </span>
              {!isViewingCurrentMonth && (
                <button
                  type="button"
                  onClick={handleJumpToday}
                  className="text-[11px] font-mono-nums px-2 py-0.5 rounded-md bg-cyan-500/15 border border-cyan-500/30 text-cyan-300 hover:bg-cyan-500/25 transition-colors cursor-pointer"
                >
                  Today
                </button>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => handleShiftMonth(1)}
            aria-label="Next month"
            className="p-2.5 min-h-[44px] min-w-[44px] rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:border-cyan-500/40 flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Weekday headers */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 text-center pt-4 pb-2 text-[11px] font-mono-nums uppercase text-slate-400 font-bold">
          <div>Mon</div>
          <div>Tue</div>
          <div>Wed</div>
          <div>Thu</div>
          <div>Fri</div>
          <div>Sat</div>
          <div>Sun</div>
        </div>

        {/* Day Grid */}
        <div className="grid grid-cols-7 gap-1 sm:gap-2 pt-1">
          {blanks.map((b) => (
            <div key={`blank_${b}`} className="min-h-[68px] sm:min-h-[88px] rounded-xl bg-transparent" />
          ))}

          {monthDays.map((d) => {
            const statusClass = statusStyles[d.stats.status] || statusStyles.Missed;
            const hasReminders = d.dayReminders.length > 0;
            const hasPendingReminders = d.pendingReminders.length > 0;
            const firstPending = d.pendingReminders[0];

            return (
              <button
                key={d.dateStr}
                type="button"
                onClick={() => setActiveModalDate(d.dateStr)}
                className={`min-h-[68px] sm:min-h-[88px] p-1.5 sm:p-2.5 rounded-xl border text-left flex flex-col justify-between transition-all cursor-pointer group ${
                  hasPendingReminders && d.isFuture
                    ? 'border-cyan-500/45 bg-cyan-950/20 text-cyan-200'
                    : statusClass
                } ${
                  d.isToday
                    ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-slate-950 font-bold'
                    : ''
                } ${
                  d.isFuture && !hasReminders
                    ? 'opacity-45 hover:opacity-80'
                    : 'hover:scale-102 hover:border-cyan-400'
                }`}
              >
                <div className="flex items-center justify-between w-full gap-1">
                  <span
                    className={`text-xs sm:text-sm font-black font-mono-nums ${
                      d.isToday ? 'text-cyan-300' : 'text-white'
                    }`}
                  >
                    {d.dayNum}
                  </span>

                  <div className="flex items-center gap-1">
                    {hasReminders && (
                      <span
                        title={`${d.pendingReminders.length} pending / ${d.dayReminders.length} total reminder(s)`}
                        className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-mono-nums font-bold border ${
                          hasPendingReminders
                            ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50 shadow-[0_0_8px_rgba(34,211,238,0.3)]'
                            : 'bg-emerald-500/15 text-emerald-300 border-emerald-500/30'
                        }`}
                      >
                        <Bell className="w-2.5 h-2.5" />
                        <span>{hasPendingReminders ? d.pendingReminders.length : '✓'}</span>
                      </span>
                    )}

                    {d.arcDay && (
                      <span className="text-[9px] font-mono-nums text-slate-400 hidden md:inline">
                        D{d.arcDay}
                      </span>
                    )}
                  </div>
                </div>

                {/* Bottom info: reminder preview or score */}
                {firstPending ? (
                  <div className="space-y-0.5 mt-auto w-full">
                    <div className="text-[10px] font-mono-nums font-bold text-cyan-300 truncate hidden sm:block">
                      {formatReminderTime(firstPending.time)}
                    </div>
                    <div className="text-[10px] font-semibold text-white truncate">
                      {firstPending.title}
                    </div>
                  </div>
                ) : !d.isFuture ? (
                  <div className="space-y-0.5 mt-auto">
                    <div className="text-[10px] sm:text-xs font-mono-nums font-bold leading-tight truncate">
                      {d.stats.score} pts
                    </div>
                    <div className="text-[9px] font-mono-nums opacity-75 hidden sm:block truncate">
                      {d.stats.status}
                    </div>
                  </div>
                ) : (
                  <div className="text-[9px] font-mono-nums text-slate-500 mt-auto truncate">
                    {hasReminders ? 'Reminder done' : 'Upcoming'}
                  </div>
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="mt-8 pt-4 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs font-mono-nums text-slate-400">
          <div className="flex items-center gap-4 flex-wrap">
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-emerald-400" />
              <span>Excellent (80–100)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-cyan-400" />
              <span>Good (60–79)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <div className="w-3 h-3 rounded-full bg-amber-400" />
              <span>Partial (25–59)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Bell className="w-3.5 h-3.5 text-cyan-400" />
              <span>Scheduled Reminder</span>
            </div>
          </div>
          <span className="text-[11px] text-slate-400">
            Tap any day to view breakdown or add a reminder
          </span>
        </div>
      </GlassCard>

      {/* Optional 2027 Season Banner when current 90-day cycle completes */}
      {challengeMetrics.phase === 'completed' && (
        <GlassCard className="p-4 sm:p-5 border-cyan-500/35 bg-cyan-950/20 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Sparkles className="w-5 h-5 text-cyan-400 shrink-0" />
            <div>
              <div className="text-sm font-bold text-white">
                90-Day Arc Complete! Ready for the 2027 Season?
              </div>
              <p className="text-xs text-slate-300">
                Switch to New Year Crucible 2027 or start a fresh 90-day cycle in Arc Settings.
              </p>
            </div>
          </div>
          <Link
            to="/settings"
            className="px-4 py-2 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 text-xs font-extrabold text-center transition-colors shrink-0"
          >
            Start 2027 Arc
          </Link>
        </GlassCard>
      )}

      {/* 3. Calendar Reminders Panel */}
      <GlassCard className="p-4 sm:p-7 border-slate-800 space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/15 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shrink-0">
              <BellRing className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-white tracking-tight">
                Calendar Reminders
              </h2>
              <p className="text-xs text-slate-400">
                {upcomingCount} upcoming • {todayCount} pending today
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                unlockAlarmAudio();
                const next = !reminderSoundOn;
                setReminderSoundOn(next);
                saveReminderSoundEnabled(next);
                if (next) {
                  playReminderAlertSound(true);
                  showToast('Reminder chime enabled', 'success');
                } else {
                  showToast('Reminder sound muted', 'info');
                }
              }}
              className={`px-3 py-1.5 rounded-xl border text-xs font-mono-nums font-bold flex items-center gap-1.5 transition-colors cursor-pointer min-h-[40px] ${
                reminderSoundOn
                  ? 'bg-cyan-500/10 border-cyan-500/35 text-cyan-300 hover:bg-cyan-500/20'
                  : 'bg-slate-900 border-slate-700 text-slate-400 hover:text-white'
              }`}
              title="Toggle reminder sound chime"
            >
              {reminderSoundOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{reminderSoundOn ? 'Sound On' : 'Muted'}</span>
            </button>

            {reminderSoundOn && (
              <button
                type="button"
                onClick={() => {
                  unlockAlarmAudio();
                  playReminderAlertSound(true);
                }}
                className="px-2.5 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 text-xs font-mono-nums font-bold transition-colors cursor-pointer min-h-[40px]"
              >
                Test Chime
              </button>
            )}

            {isNotificationSupported() && notifPermission !== 'granted' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleEnableBrowserAlerts}
                icon={<Bell className="w-3.5 h-3.5 text-cyan-400" />}
                className="min-h-[40px]"
              >
                Enable Browser Alerts
              </Button>
            )}
            {notifPermission === 'granted' && (
              <span className="px-3 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs font-mono-nums font-bold">
                Alerts Active
              </span>
            )}
            <Button
              variant="primary"
              size="sm"
              onClick={() => openCreateReminder(todayStr)}
              icon={<Plus className="w-4 h-4" />}
              className="min-h-[40px]"
            >
              New Reminder
            </Button>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { id: 'upcoming' as ReminderFilter, label: 'Upcoming', count: upcomingCount },
            { id: 'today' as ReminderFilter, label: 'Today', count: calendarReminders.filter((r) => r.date === todayStr).length },
            { id: 'all' as ReminderFilter, label: 'All', count: calendarReminders.length },
            { id: 'completed' as ReminderFilter, label: 'Completed', count: completedCount },
          ].map((tab) => {
            const active = reminderFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setReminderFilter(tab.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-2 whitespace-nowrap min-h-[40px] ${
                  active
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400/50'
                    : 'bg-slate-900/70 text-slate-400 border border-slate-800 hover:text-white'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[10px] px-1.5 py-0.5 rounded-full font-mono-nums ${
                    active ? 'bg-cyan-400 text-slate-950 font-black' : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Reminder List */}
        {filteredReminders.length === 0 ? (
          <div className="p-8 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-center space-y-3">
            <Bell className="w-8 h-8 text-slate-600 mx-auto" />
            <div>
              <p className="text-sm font-bold text-slate-300">
                No {reminderFilter === 'all' ? '' : reminderFilter} reminders found
              </p>
              <p className="text-xs text-slate-500 mt-1">
                Schedule reminders for workouts, study blocks, deadlines, or habits on any date.
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => openCreateReminder(todayStr)}
              icon={<Plus className="w-4 h-4" />}
            >
              Add Your First Reminder
            </Button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {filteredReminders.map((rem) => {
              const catMeta = getReminderCategoryMeta(rem.category);
              const isOverdue = !rem.completed && rem.date < todayStr;
              const isDueToday = rem.date === todayStr;

              return (
                <div
                  key={rem.id}
                  className={`p-4 rounded-2xl border flex items-start justify-between gap-3 transition-all ${
                    rem.completed
                      ? 'bg-slate-950/40 border-slate-800/70 opacity-65'
                      : isOverdue
                      ? 'bg-rose-950/15 border-rose-500/35'
                      : 'bg-slate-950/80 border-slate-800 hover:border-cyan-500/40'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleReminder(rem)}
                    aria-label={rem.completed ? 'Mark reminder pending' : 'Mark reminder complete'}
                    className={`mt-0.5 w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                      rem.completed
                        ? 'bg-emerald-500 border-emerald-400 text-slate-950'
                        : 'bg-slate-900 border-slate-700 hover:border-cyan-400 text-transparent'
                    }`}
                  >
                    <Check className="w-4 h-4 stroke-[3]" />
                  </button>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3
                        className={`text-sm font-bold truncate ${
                          rem.completed ? 'line-through text-slate-400' : 'text-white'
                        }`}
                      >
                        {rem.title}
                      </h3>
                      <span className={`text-[10px] px-2 py-0.5 rounded-md border font-bold ${catMeta.badgeClass}`}>
                        {catMeta.label}
                      </span>
                    </div>

                    <div className="flex items-center gap-3 mt-1.5 text-xs font-mono-nums text-slate-400 flex-wrap">
                      <span className={isDueToday ? 'text-cyan-300 font-bold' : isOverdue ? 'text-rose-300 font-bold' : ''}>
                        {isDueToday ? 'Today' : formatDateString(rem.date)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-cyan-300">
                        <Clock className="w-3.5 h-3.5" />
                        {formatReminderTime(rem.time)}
                      </span>
                      {rem.notifyBrowser && (
                        <span className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                          <Bell className="w-3 h-3 text-cyan-400" />
                          Alert
                        </span>
                      )}
                    </div>

                    {rem.notes && (
                      <p className="text-xs text-slate-400 mt-1.5 line-clamp-2">
                        {rem.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditReminder(rem)}
                      className="p-2 rounded-lg text-slate-400 hover:text-cyan-300 hover:bg-slate-900 transition-colors cursor-pointer"
                      aria-label="Edit reminder"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteReminder(rem)}
                      className="p-2 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-slate-900 transition-colors cursor-pointer"
                      aria-label="Delete reminder"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GlassCard>

      {/* Day Details Modal */}
      <CalendarDayModal
        isOpen={Boolean(activeModalStats)}
        onClose={() => setActiveModalDate(null)}
        dayStats={activeModalStats}
        onAddReminder={(date) => openCreateReminder(date)}
        onEditReminder={(rem) => openEditReminder(rem)}
      />

      {/* Create / Edit Reminder Modal */}
      <ReminderModal
        isOpen={isReminderModalOpen}
        onClose={() => {
          setIsReminderModalOpen(false);
          setEditingReminder(null);
        }}
        initialDate={reminderModalDate}
        editingReminder={editingReminder}
      />
    </div>
  );
};
