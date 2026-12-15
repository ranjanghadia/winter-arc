import { useEffect } from 'react';
import {
  checkAndTriggerReminders,
  checkAndTriggerCalendarReminders,
} from '../utils/notificationService';
import { useArcData } from '../context/ArcDataContext';

export function useNotificationRunner() {
  const { calendarReminders, showToast } = useArcData();

  useEffect(() => {
    const runChecks = () => {
      checkAndTriggerReminders();
      checkAndTriggerCalendarReminders(calendarReminders, showToast);
    };

    // Initial check
    runChecks();

    // Check periodically
    const interval = setInterval(runChecks, 25000);

    return () => clearInterval(interval);
  }, [calendarReminders, showToast]);
}
