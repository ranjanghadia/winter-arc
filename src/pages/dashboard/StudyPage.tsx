import React, { useState } from 'react';
import { GlassCard } from '../../components/GlassCard';
import { Button } from '../../components/Button';
import { useAuth } from '../../context/AuthContext';
import { useArcData } from '../../context/ArcDataContext';
import { deleteStudySession, createSubject, deleteSubject } from '../../firebase/studyService';
import {
  BookOpen,
  Clock,
  Play,
  Pause,
  RotateCcw,
  Plus,
  Trash2,
  Bookmark,
  TrendingUp,
  Sparkles,
  Calendar,
  CheckCircle2,
  FileText,
  Target,
  BellRing,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AlarmSoundType } from '../../utils/alarmService';

export const StudyPage: React.FC = () => {
  const { firebaseUser } = useAuth();
  const {
    studySessions,
    subjects,
    isLoadingStudy,
    todayStudyMinutes,
    isTimerRunning,
    timerMode,
    timerSubject,
    timerTargetMinutes,
    timerSecondsElapsed,
    timerSecondsRemaining,
    startTimer,
    pauseTimer,
    resetTimer,
    setTimerTargetMinutes,
    setTimerMode,
    setTimerSubject,
    alarmSound,
    setAlarmSound,
    isAlarmRinging,
    dismissAlarm,
    testAlarm,
    openAddStudySession,
    showToast,
  } = useArcData();

  // New subject state
  const [newSubjectName, setNewSubjectName] = useState('');
  const [newSubjectCategory, setNewSubjectCategory] = useState('Computer Science');
  const [isAddingSubject, setIsAddingSubject] = useState(false);
  const [selectedSubjectFilter, setSelectedSubjectFilter] = useState<string>('All');
  const [customMinutesInput, setCustomMinutesInput] = useState<string>('');

  // Daily target: default 4 hours (240 mins)
  const targetStudyMinutes = 240;
  const progressPercent = Math.min(100, Math.round((todayStudyMinutes / targetStudyMinutes) * 1000) / 10);

  const todayHours = Math.floor(todayStudyMinutes / 60);
  const todayMins = todayStudyMinutes % 60;
  const targetHours = Math.floor(targetStudyMinutes / 60);

  // Timer formatted display
  const displaySeconds = timerMode === 'countdown' ? timerSecondsRemaining : timerSecondsElapsed;
  const timerMins = Math.floor(displaySeconds / 60);
  const timerSecs = displaySeconds % 60;
  const formattedTime = `${String(timerMins).padStart(2, '0')}:${String(timerSecs).padStart(2, '0')}`;

  // Timer progress %
  const timerProgress = timerMode === 'countdown' && timerTargetMinutes > 0
    ? Math.min(100, Math.round((timerSecondsElapsed / (timerTargetMinutes * 60)) * 100))
    : 0;

  const handleAddSubject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!firebaseUser || !newSubjectName.trim()) return;
    try {
      await createSubject(firebaseUser.uid, newSubjectName.trim(), newSubjectCategory);
      setNewSubjectName('');
      setIsAddingSubject(false);
      showToast(`Subject "${newSubjectName.trim()}" added`, 'success');
    } catch {
      showToast('Failed to add subject', 'error');
    }
  };

  const handleDeleteSubject = async (id: string, name: string) => {
    if (!firebaseUser) return;
    if (window.confirm(`Delete subject "${name}"? Past study sessions will be kept.`)) {
      try {
        await deleteSubject(firebaseUser.uid, id);
        showToast(`Subject "${name}" deleted`, 'info');
      } catch {
        showToast('Failed to delete subject', 'error');
      }
    }
  };

  const handleDeleteSession = async (sessionId: string) => {
    if (!firebaseUser) return;
    if (window.confirm('Delete this study log entry?')) {
      try {
        await deleteStudySession(firebaseUser.uid, sessionId);
        showToast('Study session deleted', 'info');
      } catch {
        showToast('Failed to delete session', 'error');
      }
    }
  };

  const handleApplyCustomMinutes = () => {
    const val = parseInt(customMinutesInput, 10);
    if (val && val > 0 && val <= 360) {
      setTimerTargetMinutes(val);
      resetTimer();
      setCustomMinutesInput('');
    }
  };

  const filteredSessions = selectedSubjectFilter === 'All'
    ? studySessions
    : studySessions.filter((s) => s.subjectName === selectedSubjectFilter);

  // Total all-time minutes
  const totalAllTimeMinutes = studySessions.reduce((acc, s) => acc + (s.duration || 0), 0);
  const totalAllTimeHours = (totalAllTimeMinutes / 60).toFixed(1);

  return (
    <div className="space-y-6 sm:space-y-8 pb-12">
      {/* 1. Header & Today's Study Progress */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="text-xs font-mono-nums uppercase text-cyan-400 tracking-wider flex items-center gap-1.5 mb-1">
            <BookOpen className="w-3.5 h-3.5" />
            <span>Intellectual Rigor & Philosophy</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Study Protocol
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-0.5">
            Deep deliberate learning, fundamental engineering, and zero algorithmic distraction.
          </p>
        </div>

        <Button
          onClick={() => openAddStudySession()}
          variant="primary"
          size="md"
          icon={<Plus className="w-4 h-4 stroke-[3]" />}
          className="min-h-[44px] shrink-0 w-full sm:w-auto"
        >
          Log Study Session
        </Button>
      </div>

      {/* 2. Today's Study Dashboard Metric Banner */}
      <GlassCard variant="prominent" className="p-5 sm:p-7 border-cyan-500/25 bg-[#070e1e]/80">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-cyan-400" />
              <span className="text-xs font-mono-nums uppercase tracking-wider text-slate-400 font-bold">
                Today's Learning Time
              </span>
            </div>
            <div className="flex items-baseline gap-3">
              <span className="text-3xl sm:text-4xl font-extrabold font-mono-nums text-white">
                {todayHours}h {todayMins}m
              </span>
              <span className="text-sm font-mono-nums text-slate-400">
                / {targetHours}h Target
              </span>
            </div>
            <div className="text-xs text-cyan-300/90 font-mono-nums">
              Progress: <strong className="text-cyan-300 font-bold">{progressPercent}%</strong> of daily crucible commitment
            </div>
          </div>

          {/* Progress bar and fast stats */}
          <div className="w-full md:w-1/2 space-y-3">
            <div className="h-3 w-full bg-slate-950 rounded-full overflow-hidden border border-slate-800 p-0.5">
              <div
                className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-700 shadow-[0_0_12px_rgba(34,211,238,0.5)]"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <div className="grid grid-cols-2 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-slate-400 text-[11px] font-mono-nums">All-Time Study</div>
                <div className="text-white font-bold font-mono-nums text-sm">{totalAllTimeHours} hrs</div>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800">
                <div className="text-slate-400 text-[11px] font-mono-nums">Total Sessions</div>
                <div className="text-white font-bold font-mono-nums text-sm">{studySessions.length} logs</div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* 3. Deep Work Study Timer Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7">
          <GlassCard className="p-5 sm:p-7 border-cyan-500/20">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <div className={`w-2.5 h-2.5 rounded-full ${isTimerRunning ? 'bg-emerald-400 animate-ping' : 'bg-slate-600'}`} />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
                  Crucible Study Timer
                </h3>
              </div>

              {/* Mode Toggle */}
              <div className="flex items-center gap-1 p-1 bg-slate-950 rounded-xl border border-slate-800">
                <button
                  type="button"
                  onClick={() => {
                    setTimerMode('countdown');
                    resetTimer();
                  }}
                  className={`px-3 py-1 text-xs rounded-lg font-mono-nums transition-all ${
                    timerMode === 'countdown'
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Countdown
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setTimerMode('stopwatch');
                    resetTimer();
                  }}
                  className={`px-3 py-1 text-xs rounded-lg font-mono-nums transition-all ${
                    timerMode === 'stopwatch'
                      ? 'bg-cyan-500 text-slate-950 font-bold shadow-sm'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  Stopwatch
                </button>
              </div>
            </div>

            {/* Subject Selector for Timer */}
            <div className="mt-4">
              <label className="block text-[11px] font-mono-nums uppercase text-slate-400 mb-1.5">
                Active Focus Subject
              </label>
              <div className="flex flex-wrap gap-2">
                {subjects.slice(0, 6).map((subj) => (
                  <button
                    key={subj.id}
                    type="button"
                    onClick={() => setTimerSubject(subj.name)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                      timerSubject === subj.name
                        ? 'bg-cyan-500/20 text-cyan-300 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.2)]'
                        : 'bg-slate-950/80 text-slate-300 border-slate-800 hover:border-slate-700'
                    }`}
                  >
                    {subj.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Countdown Presets */}
            {timerMode === 'countdown' && (
              <div className="mt-4">
                <label className="block text-[11px] font-mono-nums uppercase text-slate-400 mb-1.5">
                  Interval Duration
                </label>
                <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
                  {[15, 25, 45, 60].map((mins) => (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setTimerTargetMinutes(mins);
                        resetTimer();
                      }}
                      className={`min-h-[44px] h-11 rounded-xl text-xs font-mono-nums font-bold border transition-all flex items-center justify-center ${
                        timerTargetMinutes === mins
                          ? 'bg-cyan-500 text-slate-950 border-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.3)]'
                          : 'bg-slate-950 border-slate-800 text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      {mins}m
                    </button>
                  ))}
                  <div className="col-span-4 sm:col-span-1 flex items-center gap-1">
                    <input
                      type="number"
                      placeholder="Custom"
                      min="1"
                      max="360"
                      value={customMinutesInput}
                      onChange={(e) => setCustomMinutesInput(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && handleApplyCustomMinutes()}
                      className="min-h-[44px] h-11 w-full px-2 text-center text-xs bg-slate-950 border border-slate-800 rounded-xl text-white font-mono-nums focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Timer Large Display */}
            <div className="my-6 text-center relative py-6 bg-[#040814]/80 rounded-2xl border border-cyan-500/10">
              <div className="text-5xl sm:text-7xl font-mono-nums font-black tracking-tight text-white drop-shadow-[0_0_25px_rgba(34,211,238,0.25)]">
                {formattedTime}
              </div>
              <div className="mt-2 text-xs font-mono-nums uppercase text-cyan-300 tracking-wider">
                {timerSubject || 'Deep Focus'} · {timerMode === 'countdown' ? `${timerTargetMinutes}m Block` : 'Open Deep Session'}
              </div>

              {timerMode === 'countdown' && (
                <div className="mt-4 mx-auto max-w-xs h-1.5 bg-slate-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-cyan-400 transition-all duration-500"
                    style={{ width: `${timerProgress}%` }}
                  />
                </div>
              )}
            </div>

            {/* Active Alarm Ringing Banner */}
            {isAlarmRinging && (
              <div className="mb-5 p-3.5 rounded-xl bg-rose-500/15 border border-rose-400/50 flex items-center justify-between gap-3 animate-pulse">
                <div className="flex items-center gap-2.5 text-rose-200 text-xs sm:text-sm font-bold">
                  <BellRing className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>Timer complete! Alarm is ringing...</span>
                </div>
                <button
                  type="button"
                  onClick={dismissAlarm}
                  className="px-3.5 py-1.5 rounded-lg bg-rose-500 hover:bg-rose-400 text-slate-950 font-black text-xs transition-colors cursor-pointer shrink-0"
                >
                  Stop Alarm
                </button>
              </div>
            )}

            {/* Completion Alarm Settings */}
            {timerMode === 'countdown' && (
              <div className="mb-5 p-3 rounded-xl bg-slate-950/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-center gap-2 text-xs font-mono-nums text-slate-300">
                  {alarmSound === 'off' ? (
                    <VolumeX className="w-4 h-4 text-slate-500 shrink-0" />
                  ) : (
                    <Volume2 className="w-4 h-4 text-cyan-400 shrink-0" />
                  )}
                  <span className="font-bold text-slate-200">Completion Alarm</span>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      { id: 'cyber', label: 'Cyber' },
                      { id: 'bell', label: 'Bell' },
                      { id: 'pulse', label: 'Pulse' },
                      { id: 'off', label: 'Mute' },
                    ] as { id: AlarmSoundType; label: string }[]
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setAlarmSound(opt.id)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-mono-nums font-bold border transition-all cursor-pointer ${
                        alarmSound === opt.id
                          ? opt.id === 'off'
                            ? 'bg-slate-800 text-slate-200 border-slate-600'
                            : 'bg-cyan-500/20 text-cyan-300 border-cyan-400/50'
                          : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-white'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                  {alarmSound !== 'off' && (
                    <button
                      type="button"
                      onClick={isAlarmRinging ? dismissAlarm : testAlarm}
                      className="px-2.5 py-1 rounded-lg text-[11px] font-mono-nums font-bold bg-slate-900 hover:bg-slate-800 border border-slate-700 text-cyan-300 transition-colors cursor-pointer"
                    >
                      {isAlarmRinging ? 'Stop' : 'Test'}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Timer Controls (44x44px minimum touch target) */}
            <div className="flex items-center justify-center gap-3">
              {!isTimerRunning ? (
                <button
                  type="button"
                  onClick={() => startTimer()}
                  className="min-h-[48px] h-12 px-8 rounded-xl bg-cyan-400 hover:bg-cyan-300 text-slate-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(34,211,238,0.4)]"
                >
                  <Play className="w-5 h-5 fill-slate-950 stroke-[2.5]" />
                  <span>START TIMER</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => pauseTimer()}
                  className="min-h-[48px] h-12 px-8 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-[0_0_20px_rgba(251,191,36,0.4)]"
                >
                  <Pause className="w-5 h-5 fill-slate-950 stroke-[2.5]" />
                  <span>PAUSE TIMER</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => resetTimer()}
                title="Reset timer"
                className="min-h-[48px] min-w-[48px] h-12 w-12 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 hover:border-slate-700 text-slate-300 hover:text-white flex items-center justify-center transition-all cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => {
                  const elapsedMins = Math.max(1, Math.round(timerSecondsElapsed / 60));
                  openAddStudySession(elapsedMins, timerSubject);
                }}
                className="min-h-[48px] h-12 px-4 rounded-xl bg-slate-900 hover:bg-cyan-500/10 border border-slate-700 hover:border-cyan-400 text-xs sm:text-sm font-bold text-white flex items-center justify-center gap-1.5 transition-all cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                <span>Log Now</span>
              </button>
            </div>
          </GlassCard>
        </div>

        {/* 4. Study Subjects Overview & Manager */}
        <div className="lg:col-span-5 space-y-4">
          <GlassCard className="p-5 sm:p-6 border-slate-800">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <div className="flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
                  Curriculum Subjects ({subjects.length})
                </h3>
              </div>

              <button
                onClick={() => setIsAddingSubject(!isAddingSubject)}
                className="text-xs text-cyan-400 hover:text-cyan-300 font-bold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isAddingSubject ? 'Cancel' : 'New Subject'}</span>
              </button>
            </div>

            {/* Add Subject Inline Form */}
            {isAddingSubject && (
              <form onSubmit={handleAddSubject} className="mt-3 p-3 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-3">
                <div>
                  <label className="block text-[10px] font-mono-nums uppercase text-slate-400 mb-1">
                    Subject Name
                  </label>
                  <input
                    type="text"
                    value={newSubjectName}
                    onChange={(e) => setNewSubjectName(e.target.value)}
                    placeholder="e.g. Machine Learning, System Design"
                    required
                    className="w-full px-3 h-10 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-mono-nums uppercase text-slate-400 mb-1">
                    Category
                  </label>
                  <input
                    type="text"
                    value={newSubjectCategory}
                    onChange={(e) => setNewSubjectCategory(e.target.value)}
                    placeholder="e.g. Engineering, Mathematics"
                    className="w-full px-3 h-10 bg-slate-900 border border-slate-700 rounded-lg text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
                <div className="flex justify-end gap-2">
                  <Button type="submit" variant="primary" size="sm" className="min-h-[38px] text-xs">
                    Save Subject
                  </Button>
                </div>
              </form>
            )}

            {/* Subject List */}
            <div className="mt-4 space-y-2.5 max-h-[360px] overflow-y-auto pr-1">
              {subjects.length === 0 ? (
                <div className="text-center py-6 text-xs text-slate-400">
                  <p className="mb-2">No subjects configured yet.</p>
                  <p className="text-[11px] text-slate-400">
                    Suggested: Machine Learning, Operating Systems, Computer Networks, System Design.
                  </p>
                </div>
              ) : (
                subjects.map((subj) => {
                  const hours = (subj.totalMinutes / 60).toFixed(1);
                  return (
                    <div
                      key={subj.id}
                      className="p-3 rounded-xl bg-slate-950/70 border border-slate-850 hover:border-slate-700 flex items-center justify-between gap-3 group transition-all"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-bold text-white truncate">{subj.name}</span>
                          {subj.category && (
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-800 text-slate-400">
                              {subj.category}
                            </span>
                          )}
                        </div>
                        <div className="text-[11px] font-mono-nums text-slate-400 mt-0.5">
                          {hours}h logged · {subj.sessionCount || 0} sessions
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => {
                            setTimerSubject(subj.name);
                            showToast(`Active timer set to: ${subj.name}`, 'info');
                          }}
                          className="px-2.5 py-1 text-[11px] font-mono-nums rounded-lg bg-cyan-500/10 text-cyan-300 border border-cyan-500/30 hover:bg-cyan-500/20 transition-colors"
                        >
                          Select
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteSubject(subj.id, subj.name)}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </GlassCard>
        </div>
      </div>

      {/* 5. Study Session History Log */}
      <GlassCard className="p-5 sm:p-7 border-slate-800">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <FileText className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold uppercase tracking-wider text-white font-mono-nums">
              Completed Session History ({filteredSessions.length})
            </h3>
          </div>

          {/* Filter by subject */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-400 font-mono-nums">Filter:</span>
            <select
              value={selectedSubjectFilter}
              onChange={(e) => setSelectedSubjectFilter(e.target.value)}
              className="px-3 h-9 bg-slate-950 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-cyan-400"
            >
              <option value="All">All Subjects</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.name}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoadingStudy ? (
          <div className="py-12 text-center text-xs text-slate-400">Loading study archives...</div>
        ) : filteredSessions.length === 0 ? (
          <div className="py-12 text-center text-xs text-slate-400 space-y-2">
            <p>No study sessions logged for this filter yet.</p>
            <p className="text-[11px] text-slate-400">Start the timer or click "Log Study Session" above.</p>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {filteredSessions.map((session) => (
              <div
                key={session.id}
                className="p-4 rounded-xl bg-slate-950/80 border border-slate-800 hover:border-slate-700 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-all"
              >
                <div className="space-y-1 min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-mono-nums px-2 py-0.5 rounded bg-cyan-500/15 text-cyan-300 font-bold border border-cyan-500/30">
                      {session.subjectName}
                    </span>
                    {session.topic && (
                      <span className="text-xs font-semibold text-white truncate">
                        {session.topic}
                      </span>
                    )}
                    <span className="text-[11px] text-slate-400 font-mono-nums flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>{session.date}</span>
                    </span>
                  </div>

                  {session.notes && (
                    <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed pt-0.5">
                      {session.notes}
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-slate-900">
                  <div className="text-sm font-bold font-mono-nums text-cyan-400">
                    {session.duration} min
                  </div>

                  <button
                    onClick={() => handleDeleteSession(session.id)}
                    className="p-2 min-h-[44px] min-w-[44px] rounded-lg text-slate-400 hover:text-rose-400 hover:bg-rose-950/20 flex items-center justify-center transition-colors cursor-pointer"
                    title="Delete log"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </GlassCard>
    </div>
  );
};
