import React, { useState, useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { GlassCard } from '../../components/GlassCard';
import { Button } from '../../components/Button';
import {
  Bell,
  Check,
  Clock,
  ArrowLeft,
  Flame,
  CheckSquare,
  BookOpen,
  Dumbbell,
  AlertTriangle,
  Send,
} from 'lucide-react';
import {
  getNotificationPreferences,
  saveNotificationPreferences,
  requestNotificationPermission,
  getNotificationPermission,
  isNotificationSupported,
  sendLocalNotification,
  NotificationPreferences,
} from '../../utils/notificationService';

export const NotificationSettingsPage: React.FC = () => {
  const [prefs, setPrefs] = useState<NotificationPreferences>(getNotificationPreferences);
  const [permission, setPermission] = useState<NotificationPermission>(getNotificationPermission);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);
  const isSupported = isNotificationSupported();

  useEffect(() => {
    setPermission(getNotificationPermission());
  }, []);

  const handleToggle = async (key: keyof NotificationPreferences) => {
    // If user is turning on a reminder and permission hasn't been granted yet, ask for permission
    if (!prefs[key] && permission !== 'granted') {
      const granted = await requestNotificationPermission();
      setPermission(getNotificationPermission());
      if (!granted) {
        setSaveStatus('Browser notification permission was not granted.');
        return;
      }
    }

    const updated = { ...prefs, [key]: !prefs[key] };
    setPrefs(updated);
    saveNotificationPreferences(updated);
    setSaveStatus('Preferences saved successfully.');
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const handleTimeChange = (key: keyof NotificationPreferences, value: string) => {
    const updated = { ...prefs, [key]: value };
    setPrefs(updated);
    saveNotificationPreferences(updated);
  };

  const handleRequestPermission = async () => {
    const granted = await requestNotificationPermission();
    setPermission(getNotificationPermission());
    if (granted) {
      setSaveStatus('Notification permission activated!');
      sendLocalNotification(
        '🔥 Winter Arc Protocol',
        'Notification alerts are operational. Stay disciplined.'
      );
    } else {
      setSaveStatus('Notification permission denied by browser.');
    }
    setTimeout(() => setSaveStatus(null), 4000);
  };

  const handleSendTest = () => {
    if (permission !== 'granted') {
      handleRequestPermission();
      return;
    }
    const result = sendLocalNotification(
      '🔥 Winter Arc',
      'Your daily habits are waiting. Maintain the streak!'
    );
    if (result) {
      setSaveStatus('Test notification dispatched!');
    } else {
      setSaveStatus('Could not send notification. Check browser settings.');
    }
    setTimeout(() => setSaveStatus(null), 3000);
  };

  const reminderItems: {
    toggleKey: keyof NotificationPreferences;
    timeKey: keyof NotificationPreferences;
    title: string;
    description: string;
    icon: React.ReactNode;
  }[] = [
    {
      toggleKey: 'dailyReminder',
      timeKey: 'dailyTime',
      title: 'Daily Winter Arc Reminder',
      description: 'Morning protocol call to check your daily targets and set intentions.',
      icon: <Flame className="w-4 h-4 text-cyan-400" />,
    },
    {
      toggleKey: 'habitReminder',
      timeKey: 'habitTime',
      title: 'Habit Reminder',
      description: 'Reminder to log and uphold your daily disciplines.',
      icon: <Check className="w-4 h-4 text-blue-400" />,
    },
    {
      toggleKey: 'taskReminder',
      timeKey: 'taskTime',
      title: 'Task Reminder',
      description: 'Midday prompt to review pending priority tasks.',
      icon: <CheckSquare className="w-4 h-4 text-emerald-400" />,
    },
    {
      toggleKey: 'studyReminder',
      timeKey: 'studyTime',
      title: 'Study Reminder',
      description: 'Deep work focus reminder for academic or research blocks.',
      icon: <BookOpen className="w-4 h-4 text-purple-400" />,
    },
    {
      toggleKey: 'workoutReminder',
      timeKey: 'workoutTime',
      title: 'Workout Reminder',
      description: 'Physical conditioning alert to crush your daily exercise target.',
      icon: <Dumbbell className="w-4 h-4 text-amber-400" />,
    },
  ];

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Top Breadcrumb & Header */}
      <div>
        <NavLink
          to="/settings"
          className="inline-flex items-center gap-1.5 text-xs text-slate-400 hover:text-cyan-400 transition-colors mb-2 min-h-[44px]"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Arc Settings</span>
        </NavLink>
        <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider">
          Alerts & Tactical Notifications
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
          <Bell className="w-7 h-7 text-cyan-400" />
          <span>Notification Settings</span>
        </h2>
      </div>

      {/* Permission Status Banner */}
      <GlassCard className="p-5 border-slate-800">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                permission === 'granted'
                  ? 'bg-emerald-950/70 border border-emerald-500/40 text-emerald-400'
                  : permission === 'denied'
                  ? 'bg-rose-950/70 border border-rose-500/40 text-rose-400'
                  : 'bg-cyan-950/70 border border-cyan-500/40 text-cyan-400'
              }`}
            >
              {permission === 'denied' ? (
                <AlertTriangle className="w-5 h-5" />
              ) : (
                <Bell className="w-5 h-5" />
              )}
            </div>
            <div>
              <div className="text-xs font-mono-nums uppercase text-slate-400">
                Browser Permission
              </div>
              <div className="text-sm font-bold text-white capitalize flex items-center gap-2">
                <span>Status: {permission}</span>
                {permission === 'granted' && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                    Active
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-400 mt-0.5">
                {!isSupported
                  ? 'Web notifications are not supported in this browser environment.'
                  : permission === 'granted'
                  ? 'Notifications are operational. Scheduled reminders will alert you on time.'
                  : permission === 'denied'
                  ? 'Notifications are blocked in your browser settings. Please enable them to receive alerts.'
                  : 'Permission has not yet been requested. Enable notifications below.'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-center">
            {permission !== 'granted' && isSupported && (
              <Button
                variant="primary"
                size="sm"
                onClick={handleRequestPermission}
                icon={<Bell className="w-3.5 h-3.5" />}
              >
                Enable Notifications
              </Button>
            )}

            {permission === 'granted' && (
              <Button
                variant="outline"
                size="sm"
                onClick={handleSendTest}
                icon={<Send className="w-3.5 h-3.5 text-cyan-400" />}
              >
                Send Test Alert
              </Button>
            )}
          </div>
        </div>
      </GlassCard>

      {saveStatus && (
        <div className="p-3.5 rounded-xl bg-cyan-950/60 border border-cyan-500/40 text-cyan-200 text-xs flex items-center gap-2">
          <Check className="w-4 h-4 text-cyan-400 shrink-0" />
          <span>{saveStatus}</span>
        </div>
      )}

      {/* Reminder Items List */}
      <div className="space-y-4">
        {reminderItems.map((item) => {
          const isEnabled = Boolean(prefs[item.toggleKey]);
          const currentTime = String(prefs[item.timeKey]);

          return (
            <GlassCard key={String(item.toggleKey)} className="p-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center shrink-0">
                    {item.icon}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-white tracking-wide">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 mt-0.5 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pl-13 sm:pl-0">
                  {/* Time Picker */}
                  <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-800 focus-within:border-cyan-400 min-h-[44px]">
                    <Clock className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    <input
                      type="time"
                      value={currentTime}
                      disabled={!isEnabled}
                      onChange={(e) => handleTimeChange(item.timeKey, e.target.value)}
                      className="bg-transparent text-xs text-white font-mono-nums focus:outline-none disabled:text-slate-600 disabled:cursor-not-allowed cursor-pointer"
                    />
                  </div>

                  {/* Toggle Switch with 44px min touch target */}
                  <button
                    type="button"
                    onClick={() => handleToggle(item.toggleKey)}
                    aria-label={`Toggle ${item.title}`}
                    className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none min-h-[44px] items-center p-0.5 ${
                      isEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                    }`}
                  >
                    <span
                      className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-slate-950 shadow-lg ring-0 transition duration-200 ease-in-out ${
                        isEnabled ? 'translate-x-5 bg-white' : 'translate-x-0 bg-slate-400'
                      }`}
                    />
                  </button>
                </div>
              </div>
            </GlassCard>
          );
        })}
      </div>
    </div>
  );
};
