import { getTodayDateString, addCalendarDays } from './dateUtils';

/**
 * Returns previous calendar day string YYYY-MM-DD
 */
export function getPreviousDate(dateStr: string): string {
  return addCalendarDays(dateStr.slice(0, 10), -1);
}

export function getNextDate(dateStr: string): string {
  return addCalendarDays(dateStr.slice(0, 10), 1);
}

/**
 * Calculates current streak and longest streak from a set of unique YYYY-MM-DD activity date strings.
 * Rules:
 * - Current streak counts consecutive calendar days with at least 1 qualifying completed activity.
 * - Before any qualifying activity on Day 1, current streak = 0.
 * - After a qualifying activity is recorded on Day 1, current streak = 1.
 * - Longest streak = maximum valid streak calculated from actual historical activity records.
 * - Brand new challenge with no prior activity shows current streak = 0 and longest streak = 0.
 * - Streak freezes preserve an ongoing streak over a 1-day gap; they never inflate longest streak standalone.
 */
export function calculateStreak(
  dates: string[],
  freezeDates: string[] = [],
  timeZone?: string
): { currentStreak: number; longestStreak: number } {
  const validDates = Array.from(new Set((dates || []).filter(Boolean)));
  if (validDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const dateSet = new Set(validDates);
  const freezeSet = new Set((freezeDates || []).filter(Boolean));
  const today = getTodayDateString(timeZone);
  const yesterday = getPreviousDate(today);

  const hasToday = dateSet.has(today);
  const hasYesterday = dateSet.has(yesterday) || freezeSet.has(yesterday);

  let currentStreak = 0;

  if (hasToday || hasYesterday) {
    let checkDate = hasToday ? today : yesterday;

    while (true) {
      if (dateSet.has(checkDate) || freezeSet.has(checkDate)) {
        currentStreak++;
        checkDate = getPreviousDate(checkDate);
      } else {
        break;
      }
    }
  }

  // Calculate longest streak across history
  // Streak freezes are only considered if bounded by actual activity
  const sortedDates = [...validDates].sort();
  let longestStreak = 0;
  let tempStreak = 0;
  let prevDate: string | null = null;

  for (const d of sortedDates) {
    if (!prevDate) {
      tempStreak = 1;
    } else {
      const nextDay = getNextDate(prevDate);
      const dayAfterNext = getNextDate(nextDay);

      if (d === nextDay) {
        // Direct consecutive day
        tempStreak++;
      } else if (d === dayAfterNext && freezeSet.has(nextDay)) {
        // Bridged by a valid freeze day
        tempStreak += 2;
      } else {
        tempStreak = 1;
      }
    }

    if (tempStreak > longestStreak) {
      longestStreak = tempStreak;
    }
    prevDate = d;
  }

  longestStreak = Math.max(longestStreak, currentStreak);

  return { currentStreak, longestStreak };
}

export function calculateLongestStreak(dates: string[], freezeDates?: string[], timeZone?: string): number {
  return calculateStreak(dates, freezeDates, timeZone).longestStreak;
}
