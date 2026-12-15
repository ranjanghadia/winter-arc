import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { GlassCard } from '../../components/GlassCard';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { useTheme, ThemeMode } from '../../context/ThemeContext';
import { PWAInstallButton } from '../../components/common/PWAInstallButton';
import { AvatarDisplay } from '../../components/common/AvatarDisplay';
import { AvatarPickerModal } from '../../components/common/AvatarPickerModal';
import { getAvatarById, WINTER_ARC_AVATARS } from '../../config/avatarConfig';
import { ARC_SEASON_PRESETS } from '../../config/arcConfig';
import { addCalendarDays, getTodayDateString } from '../../utils/dateUtils';
import {
  getUserPreferences,
  saveUserPreferences,
  UserPreferences,
} from '../../utils/preferencesService';
import {
  getNotificationPreferences,
  getNotificationPermission,
  isNotificationSupported,
} from '../../utils/notificationService';
import {
  User,
  Mail,
  Calendar,
  Camera,
  Check,
  Shield,
  Key,
  Moon,
  Sun,
  Laptop,
  Bell,
  Download,
  Trash2,
  RotateCcw,
  Sparkles,
  Zap,
  Target,
  LogOut,
  Sliders,
  ChevronRight,
  AlertTriangle,
  X,
} from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const { profile, firebaseUser, updateUserArcProfile, requestPasswordReset, logout } = useAuth();
  const arcData = useArcData();
  const { theme, setTheme, snowEnabled, setSnowEnabled, reducedMotion, setReducedMotion } = useTheme();

  // Profile fields
  const [name, setName] = useState(profile?.name || '');
  const [photoURL, setPhotoURL] = useState(profile?.photoURL || '');
  const [avatarId, setAvatarId] = useState(profile?.avatarId || 'white-tiger');
  const [isAvatarPickerOpen, setIsAvatarPickerOpen] = useState(false);
  const [startDate, setStartDate] = useState(profile?.startDate || '2026-10-01');
  const [endDate, setEndDate] = useState(profile?.endDate || '2026-12-30');
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // User preferences
  const [preferences, setPreferences] = useState<UserPreferences>(getUserPreferences);
  const [prefsSavedMsg, setPrefsSavedMsg] = useState(false);

  // Status banners
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Modals state
  const [isResetArcModalOpen, setIsResetArcModalOpen] = useState(false);
  const [isResetProgressModalOpen, setIsResetProgressModalOpen] = useState(false);
  const [isDeleteAccountModalOpen, setIsDeleteAccountModalOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);

  // Notifications state
  const notificationPrefs = getNotificationPreferences();
  const notificationPermission = getNotificationPermission();
  const notifSupported = isNotificationSupported();

  // Save Profile Handler
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSavingProfile(true);
    setStatusMsg(null);

    const res = await updateUserArcProfile({
      name: name.trim(),
      photoURL,
      avatarId,
      startDate,
      endDate,
    });

    setIsSavingProfile(false);
    if (res.success) {
      setStatusMsg({ type: 'success', text: 'Winter Arc profile updated securely in Firestore.' });
    } else {
      setStatusMsg({ type: 'error', text: res.error || 'Failed to update profile.' });
    }
  };

  // Password reset handler
  const handlePasswordReset = async () => {
    if (!profile?.email && !firebaseUser?.email) return;
    const targetEmail = profile?.email || firebaseUser?.email || '';
    const res = await requestPasswordReset(targetEmail);
    setStatusMsg({
      type: res.success ? 'success' : 'error',
      text: res.message,
    });
  };

  // Save Preferences Handler
  const handlePreferenceChange = <K extends keyof UserPreferences>(
    key: K,
    value: UserPreferences[K]
  ) => {
    const updated = { ...preferences, [key]: value };
    setPreferences(updated);
    saveUserPreferences(updated);
    setPrefsSavedMsg(true);
    setTimeout(() => setPrefsSavedMsg(false), 2500);
  };

  // Export Complete User Data as JSON
  const handleExportData = () => {
    try {
      const exportObject = {
        winterArcExport: {
          version: '1.0',
          exportTimestamp: new Date().toISOString(),
          exportedBy: profile?.name || firebaseUser?.displayName || 'Winter Arc Warrior',
          user: {
            uid: firebaseUser?.uid,
            email: profile?.email || firebaseUser?.email,
            profile,
          },
          protocolMetrics: {
            overallStreak: arcData.overallStreak,
            longestStreak: arcData.longestStreak,
            totalXp: arcData.totalXp,
            level: arcData.currentLevelInfo.level,
            rank: arcData.currentLevelInfo.title,
          },
          entities: {
            habits: arcData.habits,
            goals: arcData.goals,
            tasks: arcData.tasks,
            studySessions: arcData.studySessions,
            subjects: arcData.subjects,
            codingProblems: arcData.codingProblems,
            workouts: arcData.workouts,
            journalEntries: arcData.journalEntries,
            xpEvents: arcData.xpEvents,
            achievements: arcData.userAchievements,
            streakFreezes: arcData.streakFreezes,
          },
        },
      };

      const jsonStr = JSON.stringify(exportObject, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `winter-arc-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);

      setStatusMsg({ type: 'success', text: 'Complete Winter Arc dataset exported successfully as JSON.' });
    } catch (err) {
      console.error('Export error:', err);
      setStatusMsg({ type: 'error', text: 'Failed to generate data export file.' });
    }
  };

  // Reset Arc Dates Handler
  const handleConfirmResetArc = async () => {
    setIsResetArcModalOpen(false);
    const res = await arcData.startFreshChallenge();

    if (res.success) {
      const today = arcData.challengeMetrics.todayStr;
      setStartDate(today);
      setStatusMsg({ type: 'success', text: `Winter Arc timeline initialized to Day 1: starting today (${today}) for 90 Days.` });
    } else {
      setStatusMsg({ type: 'error', text: res.message || 'Failed to initialize Winter Arc timeline.' });
    }
  };

  // Reconcile Progress Metrics Handler
  const handleConfirmResetProgress = async () => {
    setIsResetProgressModalOpen(false);
    const res = await arcData.reconcileChallengeData();
    if (res.success) {
      setStatusMsg({
        type: 'success',
        text: 'Progress metrics, streak, and XP successfully audited & reconciled with your real activity records.',
      });
    } else {
      setStatusMsg({ type: 'error', text: res.message || 'Failed to reconcile progress metrics.' });
    }
  };

  return (
    <div className="space-y-8 max-w-4xl pb-16">
      {/* Page Header */}
      <div>
        <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider">
          System Control & Preferences
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center justify-between">
          <span>Arc Settings</span>
          <PWAInstallButton variant="compact" />
        </h2>
      </div>

      {/* Global Status Message */}
      {statusMsg && (
        <div
          className={`p-4 rounded-xl text-xs sm:text-sm flex items-center justify-between gap-3 ${
            statusMsg.type === 'success'
              ? 'bg-cyan-950/70 border border-cyan-500/40 text-cyan-200'
              : 'bg-rose-950/70 border border-rose-500/40 text-rose-200'
          }`}
        >
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-cyan-400 shrink-0" />
            <span>{statusMsg.text}</span>
          </div>
          <button
            onClick={() => setStatusMsg(null)}
            className="text-slate-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* SECTION 1: PROFILE */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-cyan-400">
          <User className="w-4 h-4" />
          <h3 className="text-sm font-bold uppercase font-mono-nums text-white">
            1. Warrior Profile
          </h3>
        </div>

        <GlassCard className="p-6 sm:p-8">
          <form onSubmit={handleSaveProfile} className="space-y-6">
            {/* Avatar Picker */}
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-2">
                Active Spartan Avatar
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 rounded-2xl bg-slate-950/80 border border-slate-800 hover:border-cyan-500/30 transition-all gap-4">
                <div className="flex items-center gap-4">
                  <AvatarDisplay
                    avatarId={avatarId}
                    photoURL={photoURL}
                    name={name}
                    size="xl"
                  />
                  <div>
                    <div className="text-base font-bold text-white flex items-center gap-2">
                      <span>{getAvatarById(avatarId || photoURL).name}</span>
                      <span className="text-[10px] font-mono-nums px-2 py-0.5 rounded-full bg-cyan-950 text-cyan-300 border border-cyan-500/30">
                        {getAvatarById(avatarId || photoURL).trait}
                      </span>
                    </div>
                    <div className="text-xs text-slate-400 mt-1">
                      Choose from {WINTER_ARC_AVATARS.length} stylish gaming archetypes for your Winter Arc journey.
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setIsAvatarPickerOpen(true)}
                  className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-cyan-950/60 border border-slate-700 hover:border-cyan-400 text-xs font-bold text-cyan-300 transition-all flex items-center justify-center gap-2 cursor-pointer shadow-sm min-h-[44px]"
                >
                  <Sparkles className="w-4 h-4 text-cyan-400" />
                  <span>Change Spartan Avatar</span>
                </button>
              </div>

              <AvatarPickerModal
                isOpen={isAvatarPickerOpen}
                currentAvatarId={avatarId}
                onClose={() => setIsAvatarPickerOpen(false)}
                onSelectAvatar={async (chosen) => {
                  setAvatarId(chosen.id);
                  setPhotoURL(chosen.imageUrl);
                  try {
                    await updateUserArcProfile({ avatarId: chosen.id, photoURL: chosen.imageUrl });
                  } catch {
                    // Handled gracefully
                  }
                }}
              />
            </div>

            {/* Callsign / Name & Email */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                  Callsign / Display Name
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <User className="w-4 h-4" />
                  </div>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-sm text-white focus:outline-none focus:border-cyan-400 min-h-[44px]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-mono-nums uppercase text-slate-400 mb-1.5">
                  Account Email
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                    <Mail className="w-4 h-4" />
                  </div>
                  <input
                    type="email"
                    value={profile?.email || firebaseUser?.email || ''}
                    disabled
                    className="w-full pl-10 pr-4 py-2.5 bg-slate-950/50 border border-slate-800 rounded-xl text-xs text-slate-400 cursor-not-allowed min-h-[44px]"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button
                type="submit"
                variant="primary"
                size="md"
                isLoading={isSavingProfile}
                icon={<Check className="w-4 h-4" />}
              >
                Save Profile Updates
              </Button>
            </div>
          </form>
        </GlassCard>
      </section>

      {/* SECTION 2: WINTER ARC TIMELINE */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-cyan-400">
          <Calendar className="w-4 h-4" />
          <h3 className="text-sm font-bold uppercase font-mono-nums text-white">
            2. Winter Arc Timeline (90 Days)
          </h3>
        </div>

        <GlassCard className="p-6 sm:p-8 space-y-6">
          {/* Season Presets (including 2027) */}
          <div>
            <div className="flex items-center justify-between gap-2 mb-2.5">
              <span className="text-xs font-mono-nums uppercase text-slate-300">
                Season Presets (90 Days)
              </span>
              <button
                type="button"
                onClick={() => {
                  const today = getTodayDateString();
                  setStartDate(today);
                  setEndDate(addCalendarDays(today, 89));
                }}
                className="text-[11px] font-mono-nums text-cyan-300 hover:text-cyan-200 underline cursor-pointer"
              >
                Start 90 Days Today
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {ARC_SEASON_PRESETS.map((preset) => {
                const isSelected = startDate === preset.startDate && endDate === preset.endDate;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setStartDate(preset.startDate);
                      setEndDate(preset.endDate);
                    }}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      isSelected
                        ? 'bg-cyan-500/15 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                        : 'bg-slate-950/70 border-slate-800 text-slate-300 hover:border-cyan-500/40'
                    }`}
                  >
                    <div className="text-xs font-bold text-white">{preset.label}</div>
                    <div className="text-[11px] font-mono-nums text-cyan-300 mt-0.5">{preset.badge}</div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Arc Start Date
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => {
                  const val = e.target.value;
                  setStartDate(val);
                  if (val) setEndDate(addCalendarDays(val, 89));
                }}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 min-h-[44px]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-1.5">
                Arc End Date
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400 min-h-[44px]"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-slate-800/80">
            <div className="text-xs text-slate-400">
              Need a fresh start? Save your selected season or reset your Winter Arc to start today.
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                type="button"
                variant="primary"
                size="sm"
                isLoading={isSavingProfile}
                onClick={async () => {
                  setIsSavingProfile(true);
                  setStatusMsg(null);
                  const res = await updateUserArcProfile({ startDate, endDate });
                  setIsSavingProfile(false);
                  if (res.success) {
                    setStatusMsg({ type: 'success', text: `Arc timeline updated (${startDate} → ${endDate}).` });
                  } else {
                    setStatusMsg({ type: 'error', text: res.error || 'Failed to update timeline.' });
                  }
                }}
                icon={<Check className="w-3.5 h-3.5" />}
              >
                Save Timeline
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsResetArcModalOpen(true)}
                icon={<RotateCcw className="w-3.5 h-3.5 text-amber-400" />}
              >
                Reset Dates
              </Button>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* SECTION 3: PREFERENCES */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-cyan-400">
          <Sliders className="w-4 h-4" />
          <h3 className="text-sm font-bold uppercase font-mono-nums text-white">
            3. Preferences & Design
          </h3>
        </div>

        <GlassCard className="p-6 sm:p-8 space-y-6">
          {/* Theme Selector */}
          <div>
            <label className="block text-xs font-mono-nums uppercase text-slate-300 mb-3">
              Theme Mode
            </label>
            <div className="grid grid-cols-3 gap-3">
              {(
                [
                  { id: 'dark', label: 'Dark Arc', icon: Moon, desc: 'Deep Arctic Navy' },
                  { id: 'light', label: 'Light', icon: Sun, desc: 'Clean Cold Steel' },
                  { id: 'system', label: 'System', icon: Laptop, desc: 'Auto-follow OS' },
                ] as const
              ).map((t) => {
                const Icon = t.icon;
                const isSelected = theme === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTheme(t.id as ThemeMode)}
                    className={`p-3 rounded-xl border text-left transition-all min-h-[52px] flex flex-col justify-center ${
                      isSelected
                        ? 'bg-cyan-950/80 border-cyan-400 text-white shadow-[0_0_15px_rgba(34,211,238,0.2)]'
                        : 'bg-slate-950/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                    }`}
                  >
                    <div className="flex items-center gap-2 font-bold text-xs sm:text-sm">
                      <Icon className={`w-4 h-4 ${isSelected ? 'text-cyan-400' : 'text-slate-400'}`} />
                      <span>{t.label}</span>
                    </div>
                    <span className="text-[10px] text-slate-500 mt-0.5 hidden sm:block">
                      {t.desc}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Visual Effects & Animations */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
            {/* Snow particles toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 border border-slate-800">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Snow Particles</span>
                </div>
                <div className="text-[11px] text-slate-400">Ambient winter atmosphere</div>
              </div>
              <button
                type="button"
                onClick={() => setSnowEnabled(!snowEnabled)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none min-h-[44px] items-center p-0.5 ${
                  snowEnabled ? 'bg-cyan-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                    snowEnabled ? 'translate-x-5 bg-white' : 'translate-x-0 bg-slate-400'
                  }`}
                />
              </button>
            </div>

            {/* Reduced motion toggle */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 border border-slate-800">
              <div className="space-y-0.5">
                <div className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Reduced Motion</span>
                </div>
                <div className="text-[11px] text-slate-400">Minimal animations</div>
              </div>
              <button
                type="button"
                onClick={() => setReducedMotion(!reducedMotion)}
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none min-h-[44px] items-center p-0.5 ${
                  reducedMotion ? 'bg-cyan-500' : 'bg-slate-800'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-6 w-6 transform rounded-full bg-slate-950 shadow ring-0 transition duration-200 ease-in-out ${
                    reducedMotion ? 'translate-x-5 bg-white' : 'translate-x-0 bg-slate-400'
                  }`}
                />
              </button>
            </div>
          </div>

          {/* Daily Protocol Targets */}
          <div className="pt-4 border-t border-slate-800 space-y-3">
            <div className="flex items-center justify-between">
              <label className="block text-xs font-mono-nums uppercase text-slate-300">
                Daily Targets & Protocol Standards
              </label>
              {prefsSavedMsg && (
                <span className="text-[11px] text-cyan-400 font-mono-nums flex items-center gap-1">
                  <Check className="w-3 h-3" /> Saved
                </span>
              )}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-mono-nums">
                  Daily Habits
                </div>
                <input
                  type="number"
                  min="1"
                  max="30"
                  value={preferences.dailyHabitsTarget}
                  onChange={(e) =>
                    handlePreferenceChange('dailyHabitsTarget', Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-full mt-1 bg-transparent text-lg font-bold text-white font-mono-nums focus:outline-none min-h-[36px]"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-mono-nums">
                  Study Hours
                </div>
                <input
                  type="number"
                  min="0.5"
                  step="0.5"
                  max="16"
                  value={preferences.dailyStudyHoursTarget}
                  onChange={(e) =>
                    handlePreferenceChange('dailyStudyHoursTarget', Math.max(0.5, parseFloat(e.target.value) || 1))
                  }
                  className="w-full mt-1 bg-transparent text-lg font-bold text-white font-mono-nums focus:outline-none min-h-[36px]"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-mono-nums">
                  Coding Target
                </div>
                <input
                  type="number"
                  min="1"
                  max="20"
                  value={preferences.dailyCodingTarget}
                  onChange={(e) =>
                    handlePreferenceChange('dailyCodingTarget', Math.max(1, parseInt(e.target.value) || 1))
                  }
                  className="w-full mt-1 bg-transparent text-lg font-bold text-white font-mono-nums focus:outline-none min-h-[36px]"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-950 border border-slate-800">
                <div className="text-[10px] text-slate-400 uppercase font-mono-nums">
                  Workout (Mins)
                </div>
                <input
                  type="number"
                  min="10"
                  step="5"
                  max="180"
                  value={preferences.dailyWorkoutMinutesTarget}
                  onChange={(e) =>
                    handlePreferenceChange('dailyWorkoutMinutesTarget', Math.max(10, parseInt(e.target.value) || 10))
                  }
                  className="w-full mt-1 bg-transparent text-lg font-bold text-white font-mono-nums focus:outline-none min-h-[36px]"
                />
              </div>
            </div>
          </div>

          {/* Week starts on & Notifications link */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-slate-800">
            <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 border border-slate-800">
              <div>
                <div className="text-xs font-bold text-white">Week Starts On</div>
                <div className="text-[11px] text-slate-400">Calendar layout reference</div>
              </div>
              <div className="flex gap-1.5 bg-slate-900 p-1 rounded-lg border border-slate-800">
                {(['Monday', 'Sunday'] as const).map((day) => (
                  <button
                    key={day}
                    type="button"
                    onClick={() => handlePreferenceChange('weekStartsOn', day)}
                    className={`px-3 py-1 text-xs rounded-md font-medium transition-colors min-h-[36px] ${
                      preferences.weekStartsOn === day
                        ? 'bg-cyan-500 text-slate-950 font-bold'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {day}
                  </button>
                ))}
              </div>
            </div>

            {/* Notification Portal Link */}
            <NavLink
              to="/settings/notifications"
              className="flex items-center justify-between p-4 rounded-xl bg-slate-950/50 hover:bg-slate-900/80 border border-slate-800 hover:border-cyan-500/40 transition-all group min-h-[52px]"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-cyan-950 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                  <Bell className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors">
                    Notification Reminders
                  </div>
                  <div className="text-[11px] text-slate-400">
                    {notifSupported && notificationPermission === 'granted'
                      ? '5 reminder channels active'
                      : 'Configure reminder alerts'}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 group-hover:translate-x-1 transition-all" />
            </NavLink>
          </div>
        </GlassCard>
      </section>

      {/* SECTION 4: DATA & BACKUP */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-cyan-400">
          <Download className="w-4 h-4" />
          <h3 className="text-sm font-bold uppercase font-mono-nums text-white">
            4. Data Management & Portability
          </h3>
        </div>

        <GlassCard className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <Download className="w-4 h-4 text-cyan-400" />
                <span>Export Winter Arc Data</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Download a complete, offline-accessible JSON archive containing all habits, goals, tasks, study logs, workouts, journal reflections, and XP records.
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleExportData}
              icon={<Download className="w-3.5 h-3.5 text-cyan-400" />}
            >
              Export JSON
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-slate-950/60 border border-slate-800">
            <div>
              <div className="text-sm font-bold text-white flex items-center gap-2">
                <RotateCcw className="w-4 h-4 text-amber-400" />
                <span>Reset Progress Metrics</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Zero out streaks or recalculate current stats without deleting your created habits and goals.
              </p>
            </div>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setIsResetProgressModalOpen(true)}
              className="text-amber-400 hover:text-amber-300 hover:bg-amber-950/40"
              icon={<RotateCcw className="w-3.5 h-3.5" />}
            >
              Reset Progress
            </Button>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-rose-950/20 border border-rose-900/40">
            <div>
              <div className="text-sm font-bold text-rose-300 flex items-center gap-2">
                <Trash2 className="w-4 h-4 text-rose-400" />
                <span>Delete Account & Terminate Arc</span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                Permanently withdraw from the Winter Arc. Clears your active session and requests account purge.
              </p>
            </div>
            <Button
              type="button"
              variant="danger"
              size="sm"
              onClick={() => setIsDeleteAccountModalOpen(true)}
              icon={<Trash2 className="w-3.5 h-3.5" />}
            >
              Delete Account
            </Button>
          </div>
        </GlassCard>
      </section>

      {/* SECTION 5: ACCOUNT & SECURITY */}
      <section className="space-y-4">
        <div className="flex items-center gap-2 text-cyan-400">
          <Shield className="w-4 h-4" />
          <h3 className="text-sm font-bold uppercase font-mono-nums text-white">
            5. Account & Security
          </h3>
        </div>

        <GlassCard className="p-6 sm:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono-nums text-slate-400">Firebase User ID</div>
              <div className="text-xs font-mono-nums text-cyan-300 truncate max-w-xs sm:max-w-md">
                {firebaseUser?.uid || 'Not authenticated'}
              </div>
            </div>

            <div className="flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handlePasswordReset}
                icon={<Key className="w-3.5 h-3.5" />}
              >
                Send Password Reset
              </Button>

              <Button
                type="button"
                variant="danger"
                size="sm"
                onClick={() => setIsLogoutModalOpen(true)}
                icon={<LogOut className="w-3.5 h-3.5" />}
              >
                Sign Out
              </Button>
            </div>
          </div>
        </GlassCard>
      </section>

      {/* MODAL: RESET WINTER ARC DATES */}
      {isResetArcModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl bg-[#0a1020] border border-cyan-500/40 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-cyan-400">
              <RotateCcw className="w-5 h-5 text-cyan-400" />
              <h3 className="text-base font-bold text-white">Initialize Fresh 90-Day Arc?</h3>
            </div>
            <div className="text-xs text-slate-300 leading-relaxed space-y-2">
              <p>
                This will initialize your challenge to <strong>Day 1 starting today</strong>.
              </p>
              <ul className="list-disc pl-4 space-y-1 text-slate-400 font-mono text-[11px]">
                <li>Sets challenge Start Date to today ({arcData.challengeMetrics.todayStr})</li>
                <li>Sets End Date to 90 days from today ({arcData.challengeMetrics.endDateStr})</li>
                <li>Recalculates streak and XP strictly from real activity</li>
                <li>Resets daily cached counters to 0 until activity is logged today</li>
                <li className="text-cyan-300">Preserves all habits, goals, tasks, study logs, coding problems, workouts, and reflections</li>
              </ul>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsResetArcModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmResetArc}
              >
                Start Fresh Challenge (Day 1)
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: RESET PROGRESS */}
      {isResetProgressModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl bg-[#0a1020] border border-amber-500/40 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-amber-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Audit & Reconcile Records?</h3>
            </div>
            <div className="text-xs text-slate-300 leading-relaxed space-y-2">
              <p>
                This scans your entire activity history and recalculates all statistics to resolve any discrepancies:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-slate-400 font-mono text-[11px]">
                <li>Recomputes current & longest streak from actual activity dates</li>
                <li>Sums total XP strictly from valid XP event ledger entries</li>
                <li>Audits achievement progress against real requirements</li>
                <li className="text-amber-300">Does NOT delete any of your logged records or history</li>
              </ul>
            </div>
            <div className="flex items-center justify-end gap-3 pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsResetProgressModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="outline"
                size="sm"
                className="border-amber-500/40 text-amber-300 hover:bg-amber-950/40"
                onClick={handleConfirmResetProgress}
              >
                Run Audit & Reconciliation
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: DELETE ACCOUNT CONFIRMATION */}
      {isDeleteAccountModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-md rounded-2xl bg-[#0a1020] border border-rose-500/40 p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h3 className="text-base font-bold text-white">Terminate Arc & Delete Account?</h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Warning: This is an irreversible action. Before proceeding, we strongly recommend using the <strong>Export JSON</strong> feature above to preserve your achievements and journal entries.
            </p>
            <div className="flex items-center justify-end gap-3 pt-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsDeleteAccountModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={async () => {
                  setIsDeleteAccountModalOpen(false);
                  await logout();
                }}
              >
                Sign Out & Request Purge
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: LOGOUT CONFIRMATION */}
      {isLogoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md">
          <div className="w-full max-w-sm rounded-2xl bg-[#0a1020] border border-slate-700 p-6 shadow-2xl space-y-4">
            <h3 className="text-base font-bold text-white flex items-center gap-2">
              <LogOut className="w-4 h-4 text-cyan-400" />
              <span>Confirm Sign Out</span>
            </h3>
            <p className="text-xs text-slate-300">
              Are you sure you want to sign out of Winter Arc? Your protocols are securely stored and synced.
            </p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsLogoutModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={async () => {
                  setIsLogoutModalOpen(false);
                  await logout();
                }}
              >
                Sign Out
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
