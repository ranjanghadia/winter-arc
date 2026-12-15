export type AlarmSoundType = 'cyber' | 'bell' | 'pulse' | 'off';

const ALARM_PREF_KEY = 'winter_arc_timer_alarm_sound';
const REMINDER_SOUND_PREF_KEY = 'winter_arc_reminder_sound_enabled';

let sharedAudioCtx: AudioContext | null = null;
let activeIntervalId: ReturnType<typeof setInterval> | null = null;
let activeAutoStopTimeout: ReturnType<typeof setTimeout> | null = null;
let activeOnStopCallback: (() => void) | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;

  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  return sharedAudioCtx;
}

/**
 * Call inside a user gesture (e.g. clicking START TIMER) so the browser unlocks
 * Web Audio for when the countdown finishes later.
 */
export function unlockAlarmAudio(): void {
  try {
    const ctx = getAudioContext();
    if (ctx && ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
  } catch {
    // Ignore audio context errors on restricted environments
  }
}

export function getSavedAlarmSound(): AlarmSoundType {
  if (typeof window === 'undefined') return 'cyber';
  try {
    const val = localStorage.getItem(ALARM_PREF_KEY);
    if (val === 'cyber' || val === 'bell' || val === 'pulse' || val === 'off') {
      return val;
    }
  } catch {
    // Ignore storage read errors
  }
  return 'cyber';
}

export function saveAlarmSound(sound: AlarmSoundType): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(ALARM_PREF_KEY, sound);
  } catch {
    // Ignore storage write errors
  }
}

export function getReminderSoundEnabled(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    const val = localStorage.getItem(REMINDER_SOUND_PREF_KEY);
    return val !== 'false';
  } catch {
    return true;
  }
}

export function saveReminderSoundEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(REMINDER_SOUND_PREF_KEY, String(enabled));
  } catch {
    // Ignore storage write errors
  }
}

function scheduleTone(
  ctx: AudioContext,
  freq: number,
  startOffsetSec: number,
  durationSec: number,
  type: OscillatorType = 'sine',
  peakGain: number = 0.24
): void {
  const now = ctx.currentTime + startOffsetSec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(peakGain, now + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.03);
}

function triggerAlarmCycle(ctx: AudioContext, sound: Exclude<AlarmSoundType, 'off'>): void {
  if (sound === 'cyber') {
    // Energetic ascending 3-note esports chime
    scheduleTone(ctx, 783.99, 0.0, 0.16, 'triangle', 0.22); // G5
    scheduleTone(ctx, 987.77, 0.16, 0.16, 'triangle', 0.24); // B5
    scheduleTone(ctx, 1318.51, 0.32, 0.34, 'sine', 0.26); // E6
  } else if (sound === 'bell') {
    // Deep resonant harmonic bell
    scheduleTone(ctx, 523.25, 0.0, 0.85, 'sine', 0.26); // C5
    scheduleTone(ctx, 1046.5, 0.0, 0.65, 'sine', 0.12); // C6 harmonic
    scheduleTone(ctx, 659.25, 0.45, 0.75, 'sine', 0.18); // E5
  } else if (sound === 'pulse') {
    // Crisp digital double-beep
    scheduleTone(ctx, 987.77, 0.0, 0.12, 'square', 0.1);
    scheduleTone(ctx, 987.77, 0.18, 0.12, 'square', 0.1);
    scheduleTone(ctx, 1174.66, 0.4, 0.18, 'sine', 0.2);
  }
}

export function stopTimerAlarm(): void {
  if (activeIntervalId) {
    clearInterval(activeIntervalId);
    activeIntervalId = null;
  }
  if (activeAutoStopTimeout) {
    clearTimeout(activeAutoStopTimeout);
    activeAutoStopTimeout = null;
  }
  if (activeOnStopCallback) {
    const cb = activeOnStopCallback;
    activeOnStopCallback = null;
    cb();
  }
}

/**
 * Plays a repeating multi-cycle alarm when a countdown timer finishes.
 * Automatically stops after ~8 seconds or when stopTimerAlarm() is called.
 */
export function playTimerAlarm(
  soundOverride?: AlarmSoundType,
  onStopped?: () => void
): boolean {
  const sound = soundOverride ?? getSavedAlarmSound();
  if (sound === 'off') return false;

  stopTimerAlarm();

  const ctx = getAudioContext();
  if (!ctx) return false;

  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => {});
  }

  activeOnStopCallback = onStopped || null;

  // Immediate first cycle
  triggerAlarmCycle(ctx, sound);

  // Repeat every 1.5s for 5 more cycles (~8s total)
  let cycles = 1;
  activeIntervalId = setInterval(() => {
    cycles++;
    if (cycles > 5) {
      stopTimerAlarm();
      return;
    }
    triggerAlarmCycle(ctx, sound);
  }, 1500);

  activeAutoStopTimeout = setTimeout(() => {
    stopTimerAlarm();
  }, 8500);

  return true;
}

/**
 * Short crisp chime for workout rest countdown completion.
 */
export function playRestDoneChime(): void {
  const sound = getSavedAlarmSound();
  if (sound === 'off') return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    scheduleTone(ctx, 659.25, 0.0, 0.14, 'triangle', 0.2);
    scheduleTone(ctx, 880.0, 0.14, 0.26, 'sine', 0.24);
  } catch {
    // Ignore audio errors
  }
}

/**
 * Distinct 3-note crystal chime for scheduled Calendar Reminders.
 */
export function playReminderAlertSound(force: boolean = false): void {
  if (!force && !getReminderSoundEnabled()) return;
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    scheduleTone(ctx, 587.33, 0.0, 0.16, 'sine', 0.22);   // D5
    scheduleTone(ctx, 880.0, 0.15, 0.18, 'triangle', 0.22); // A5
    scheduleTone(ctx, 1174.66, 0.32, 0.36, 'sine', 0.24); // D6
  } catch {
    // Ignore audio errors
  }
}
