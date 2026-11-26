import { useEffect } from 'react';
import { checkAndTriggerReminders } from '../utils/notificationService';

export function useNotificationRunner() {
  useEffect(() => {
    // Initial check
    checkAndTriggerReminders();

    // Check periodically
    const interval = setInterval(() => {
      checkAndTriggerReminders();
    }, 25000);

    return () => clearInterval(interval);
  }, []);
}
