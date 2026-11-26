/**
 * Date and Streak calculation utilities using authoritative calendar dates (YYYY-MM-DD)
 * and user-configured timezone to avoid shift anomalies.
 */

export function getUserDefaultTimezone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';
  } catch {
    return 'UTC';
  }
}

export function getTodayDateString(timeZone?: string): string {
  const tz = timeZone || getUserDefaultTimezone();
  try {
    // Format YYYY-MM-DD reliably using 'en-CA' (standard ISO date representation)
    const formatter = new Intl.DateTimeFormat('en-CA', {
      timeZone: tz,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    });
    return formatter.format(new Date());
  } catch {
    const d = new Date();
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}

export function getYesterdayDateString(timeZone?: string): string {
  const today = getTodayDateString(timeZone);
  return addCalendarDays(today, -1);
}

export function addCalendarDays(dateStr: string, days: number): string {
  const parts = dateStr.slice(0, 10).split('-');
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10);
  const d = parseInt(parts[2], 10);
  const dateObj = new Date(Date.UTC(y, m - 1, d + days));
  const newY = dateObj.getUTCFullYear();
  const newM = String(dateObj.getUTCMonth() + 1).padStart(2, '0');
  const newD = String(dateObj.getUTCDate()).padStart(2, '0');
  return `${newY}-${newM}-${newD}`;
}

export function calculateCalendarDayDifference(startDateStr: string, targetDateStr: string): number {
  const [sY, sM, sD] = startDateStr.slice(0, 10).split('-').map(Number);
  const [tY, tM, tD] = targetDateStr.slice(0, 10).split('-').map(Number);
  const startUtc = Date.UTC(sY, sM - 1, sD);
  const targetUtc = Date.UTC(tY, tM - 1, tD);
  return Math.round((targetUtc - startUtc) / (1000 * 60 * 60 * 24));
}

export interface ChallengeMetrics {
  startDateStr: string;
  endDateStr: string;
  todayStr: string;
  timezone: string;
  totalDays: number;
  elapsedChallengeDays: number; // Starts at 1 on Day 1
  remainingDays: number; // 90 - elapsedChallengeDays
  completionPercentage: number; // (elapsedChallengeDays / 90) * 100
  isStarted: boolean;
  isCompleted: boolean;
  phase: 'pre-arc' | 'in-progress' | 'completed';
}

/**
 * Authoritative challenge day and cadence calculation:
 * - Day 1 is the first calendar day of the challenge
 * - Remaining days = 90 - elapsedChallengeDays
 * - Challenge completion % = (elapsedChallengeDays / 90) * 100
 */
export function calculateChallengeMetrics(
  startDateInput?: string,
  endDateInput?: string,
  timeZoneInput?: string,
  totalDays: number = 90
): ChallengeMetrics {
  const timezone = timeZoneInput || getUserDefaultTimezone();
  const todayStr = getTodayDateString(timezone);
  const startDateStr = (startDateInput || todayStr).slice(0, 10);
  const endDateStr = (endDateInput || addCalendarDays(startDateStr, totalDays - 1)).slice(0, 10);

  const diffDays = calculateCalendarDayDifference(startDateStr, todayStr);

  let elapsedChallengeDays: number;
  let remainingDays: number;
  let completionPercentage: number;
  let phase: 'pre-arc' | 'in-progress' | 'completed';

  if (diffDays < 0) {
    // Before official start date
    elapsedChallengeDays = 0;
    remainingDays = totalDays;
    completionPercentage = 0;
    phase = 'pre-arc';
  } else if (diffDays >= totalDays) {
    // 90 days completed
    elapsedChallengeDays = totalDays;
    remainingDays = 0;
    completionPercentage = 100;
    phase = 'completed';
  } else {
    // Active challenge Day 1 through Day 90
    elapsedChallengeDays = diffDays + 1; // On start day: diffDays is 0 -> Day 1
    remainingDays = Math.max(0, totalDays - elapsedChallengeDays);
    completionPercentage = Math.min(100, Math.round((elapsedChallengeDays / totalDays) * 1000) / 10);
    phase = 'in-progress';
  }

  return {
    startDateStr,
    endDateStr,
    todayStr,
    timezone,
    totalDays,
    elapsedChallengeDays,
    remainingDays,
    completionPercentage,
    isStarted: diffDays >= 0,
    isCompleted: diffDays >= totalDays,
    phase,
  };
}

export function formatDateString(dateStr: string): string {
  if (!dateStr) return '';
  const parts = dateStr.split('-');
  if (parts.length !== 3) return dateStr;
  const d = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  return d.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function getPast7Days(): { dateStr: string; label: string; isToday: boolean }[] {
  const result: { dateStr: string; label: string; isToday: boolean }[] = [];
  const todayStr = getTodayDateString();

  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const dateStr = `${year}-${month}-${day}`;
    const label = d.toLocaleDateString('en-US', { weekday: 'short' }).slice(0, 3);

    result.push({
      dateStr,
      label,
      isToday: dateStr === todayStr,
    });
  }
  return result;
}

export function calculateStreak(completionDates: string[]): {
  currentStreak: number;
  bestStreak: number;
} {
  if (!completionDates || completionDates.length === 0) {
    return { currentStreak: 0, bestStreak: 0 };
  }

  // Deduplicate and sort descending
  const uniqueDates = Array.from(new Set(completionDates)).sort().reverse();
  const dateSet = new Set(uniqueDates);

  const todayStr = getTodayDateString();
  const yesterdayStr = getYesterdayDateString();

  let currentStreak = 0;

  // Determine starting reference date for current streak
  let checkDate = new Date();
  if (dateSet.has(todayStr)) {
    // Today is completed
    currentStreak++;
    checkDate.setDate(checkDate.getDate() - 1);
  } else if (dateSet.has(yesterdayStr)) {
    // Yesterday completed, today still has time
    checkDate.setDate(checkDate.getDate() - 1);
  } else {
    // Streak broken
    currentStreak = 0;
  }

  if (currentStreak > 0 || dateSet.has(yesterdayStr)) {
    let count = dateSet.has(todayStr) ? 1 : 0;
    const testDate = new Date();
    if (dateSet.has(todayStr)) {
      testDate.setDate(testDate.getDate() - 1);
    } else {
      testDate.setDate(testDate.getDate() - 1);
    }

    while (true) {
      const year = testDate.getFullYear();
      const month = String(testDate.getMonth() + 1).padStart(2, '0');
      const day = String(testDate.getDate()).padStart(2, '0');
      const dStr = `${year}-${month}-${day}`;

      if (dateSet.has(dStr)) {
        count++;
        testDate.setDate(testDate.getDate() - 1);
      } else {
        break;
      }
    }
    currentStreak = count;
  }

  // Calculate best streak ever
  // Sort ascending for consecutive day streak runs
  const ascendingDates = Array.from(new Set(completionDates)).sort();
  let bestStreak = 0;
  let runningStreak = 0;
  let prevDate: Date | null = null;

  for (const dateStr of ascendingDates) {
    const parts = dateStr.split('-');
    const currentDate = new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));

    if (!prevDate) {
      runningStreak = 1;
    } else {
      const diffTime = currentDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        runningStreak++;
      } else if (diffDays > 1) {
        runningStreak = 1;
      }
    }
    if (runningStreak > bestStreak) {
      bestStreak = runningStreak;
    }
    prevDate = currentDate;
  }

  bestStreak = Math.max(bestStreak, currentStreak);

  return { currentStreak, bestStreak };
}

export function getDeadlineStatus(deadlineStr: string): {
  label: string;
  status: 'overdue' | 'today' | 'tomorrow' | 'upcoming';
  daysRemaining: number;
} {
  if (!deadlineStr) {
    return { label: 'No deadline', status: 'upcoming', daysRemaining: 999 };
  }

  const todayStr = getTodayDateString();
  const partsDeadline = deadlineStr.split('-');
  const partsToday = todayStr.split('-');

  const deadline = new Date(
    Number(partsDeadline[0]),
    Number(partsDeadline[1]) - 1,
    Number(partsDeadline[2])
  );
  const today = new Date(
    Number(partsToday[0]),
    Number(partsToday[1]) - 1,
    Number(partsToday[2])
  );

  const diffTime = deadline.getTime() - today.getTime();
  const daysDiff = Math.round(diffTime / (1000 * 60 * 60 * 24));

  if (daysDiff < 0) {
    return {
      label: `Overdue by ${Math.abs(daysDiff)} ${Math.abs(daysDiff) === 1 ? 'day' : 'days'}`,
      status: 'overdue',
      daysRemaining: daysDiff,
    };
  } else if (daysDiff === 0) {
    return { label: 'Due today', status: 'today', daysRemaining: 0 };
  } else if (daysDiff === 1) {
    return { label: 'Due tomorrow', status: 'tomorrow', daysRemaining: 1 };
  } else {
    return { label: `Due in ${daysDiff} days`, status: 'upcoming', daysRemaining: daysDiff };
  }
}

/**
 * Returns dynamic greeting based on local time:
 * - 5:00 AM–11:59 AM: "Good morning"
 * - 12:00 PM–4:59 PM: "Good afternoon"
 * - 5:00 PM–8:59 PM: "Good evening"
 * - 9:00 PM–4:59 AM: "Good night"
 */
export function getTimeBasedGreeting(date: Date = new Date()): string {
  const hour = date.getHours();
  if (hour >= 5 && hour < 12) {
    return 'Good morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'Good afternoon';
  }
  if (hour >= 17 && hour < 21) {
    return 'Good evening';
  }
  return 'Good night';
}
