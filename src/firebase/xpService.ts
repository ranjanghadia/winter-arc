import {
  collection,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  onSnapshot,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType, isOfflineError } from './errors';
import { sanitizeFirestoreData } from './sanitize';
import { XpEvent, StreakFreeze, UserAchievement } from '../types/step5';

/**
 * Awards XP for an activity if not already awarded for that specific source event.
 * Prevents duplicate XP farming.
 */
export async function awardXp(
  userId: string,
  eventData: {
    type: XpEvent['type'];
    sourceId: string;
    title: string;
    xp: number;
    date: string;
  }
): Promise<{ awarded: boolean; xp: number }> {
  const cleanSourceId = eventData.sourceId.replace(/[^a-zA-Z0-9_]/g, '_');
  const cleanDate = eventData.date.replace(/-/g, '_');
  const eventId = `xp_${eventData.type}_${cleanSourceId}_${cleanDate}`;
  const path = `users/${userId}/xpEvents/${eventId}`;

  try {
    const eventDocRef = doc(db, 'users', userId, 'xpEvents', eventId);

    // Safely check if event already exists without failing when client is offline
    let alreadyAwarded = false;
    try {
      const existingSnap = await getDoc(eventDocRef);
      if (existingSnap.exists()) {
        alreadyAwarded = true;
      }
    } catch (readErr: unknown) {
      if (!isOfflineError(readErr)) {
        handleFirestoreError(readErr, OperationType.GET, path);
      }
      // If offline, document was not cached; proceed to allow optimistic/offline write
    }

    if (alreadyAwarded) {
      return { awarded: false, xp: 0 };
    }

    const newEvent: XpEvent = {
      id: eventId,
      userId,
      type: eventData.type,
      sourceId: eventData.sourceId,
      title: eventData.title,
      xp: Math.max(0, eventData.xp),
      date: eventData.date,
      createdAt: new Date().toISOString(),
    };

    try {
      await setDoc(eventDocRef, sanitizeFirestoreData(newEvent));
    } catch (writeErr: unknown) {
      if (!isOfflineError(writeErr)) {
        handleFirestoreError(writeErr, OperationType.CREATE, path);
      }
    }

    // Increment user profile total XP
    try {
      const userDocRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        const currentXp = (userSnap.data().xp as number) || 0;
        await updateDoc(userDocRef, {
          xp: currentXp + newEvent.xp,
          updatedAt: new Date().toISOString(),
        });
      }
    } catch {
      // Non-critical total profile sync
    }

    return { awarded: true, xp: newEvent.xp };
  } catch (error: unknown) {
    if (!isOfflineError(error)) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
    return { awarded: false, xp: 0 };
  }
}

export function subscribeXpEvents(
  userId: string,
  onData: (events: XpEvent[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/xpEvents`;
  try {
    const colRef = collection(db, 'users', userId, 'xpEvents');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const events: XpEvent[] = [];
        snapshot.forEach((snap) => {
          events.push(snap.data() as XpEvent);
        });
        // Sort descending by createdAt
        events.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
        onData(events);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.GET, path);
      }
    );
    return unsubscribe;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function recordStreakFreeze(userId: string, usedDate: string): Promise<StreakFreeze> {
  const freezeId = `sf_${usedDate.replace(/-/g, '_')}`;
  const path = `users/${userId}/streakFreezes/${freezeId}`;

  const newFreeze: StreakFreeze = {
    id: freezeId,
    userId,
    usedDate,
    createdAt: new Date().toISOString(),
  };

  try {
    const docRef = doc(db, 'users', userId, 'streakFreezes', freezeId);
    await setDoc(docRef, newFreeze);

    // Update user profile freeze count
    try {
      const userDocRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userDocRef);
      if (userSnap.exists()) {
        const currentFreezes = (userSnap.data().streakFreezes as number) ?? 2;
        await updateDoc(userDocRef, {
          streakFreezes: Math.max(0, currentFreezes - 1),
        });
      }
    } catch {
      // Non-critical
    }

    return newFreeze;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export function subscribeStreakFreezes(
  userId: string,
  onData: (freezes: StreakFreeze[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/streakFreezes`;
  try {
    const colRef = collection(db, 'users', userId, 'streakFreezes');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const freezes: StreakFreeze[] = [];
        snapshot.forEach((snap) => {
          freezes.push(snap.data() as StreakFreeze);
        });
        onData(freezes);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.GET, path);
      }
    );
    return unsubscribe;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveUserAchievement(
  userId: string,
  achievementKey: string,
  progress: number,
  unlocked: boolean,
  unlockedAtDate?: string
): Promise<void> {
  const achId = `ach_${achievementKey}`;
  const path = `users/${userId}/achievements/${achId}`;

  const achievementPayload: Record<string, unknown> = {
    id: achId,
    userId,
    achievementKey,
    progress: Math.max(0, Math.round(progress)),
  };

  // Only assign unlockedAt when unlocked is true and never assign undefined
  if (unlocked) {
    achievementPayload.unlockedAt = unlockedAtDate || new Date().toISOString();
  }

  const cleanData = sanitizeFirestoreData(achievementPayload);

  try {
    const docRef = doc(db, 'users', userId, 'achievements', achId);
    await setDoc(docRef, cleanData, { merge: true });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export function subscribeUserAchievements(
  userId: string,
  onData: (achievements: UserAchievement[]) => void,
  onError?: (error: Error) => void
): () => void {
  const path = `users/${userId}/achievements`;
  try {
    const colRef = collection(db, 'users', userId, 'achievements');
    const unsubscribe = onSnapshot(
      colRef,
      (snapshot) => {
        const items: UserAchievement[] = [];
        snapshot.forEach((snap) => {
          items.push(snap.data() as UserAchievement);
        });
        onData(items);
      },
      (error) => {
        if (onError) onError(error);
        handleFirestoreError(error, OperationType.GET, path);
      }
    );
    return unsubscribe;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function acknowledgeLevelUp(
  userId: string,
  level: number,
  fallbackProfileData?: { name?: string; email?: string }
): Promise<void> {
  const path = `users/${userId}`;
  const activeProjectId = db.app.options.projectId || 'winter-arc-12d4a';
  console.log(`[acknowledgeLevelUp][START] Operation: acknowledgeLevelUp | Project: ${activeProjectId} | UID: ${userId} | Target Level: ${level} | Path: ${path}`);

  const timeoutPromise = new Promise<never>((_, reject) =>
    setTimeout(
      () =>
        reject(
          new Error('Connection timed out while claiming ascension. Please verify your connection and try again.')
        ),
      12000
    )
  );

  const writeOperation = (async () => {
    const docRef = doc(db, 'users', userId);
    console.log(`[acknowledgeLevelUp][OP:getDoc] Checking document at path: ${path} | Project: ${activeProjectId} | UID: ${userId}`);
    let docSnap;
    try {
      docSnap = await getDoc(docRef);
      console.log(`[acknowledgeLevelUp][OP:getDoc][SUCCESS] Path: ${path} | Exists: ${docSnap.exists()}`);
    } catch (checkErr: unknown) {
      const errCode = (checkErr as { code?: string })?.code || 'unknown';
      console.error(`[acknowledgeLevelUp][OP:getDoc][ERROR] Path: ${path} | Project: ${activeProjectId} | UID: ${userId} | ErrorCode: ${errCode}`, checkErr);
      if (isOfflineError(checkErr)) {
        throw new Error('Firestore is currently unreachable or client is offline. Please check your connection and retry.');
      }
      throw checkErr;
    }

    const now = new Date().toISOString();
    if (docSnap.exists()) {
      const existingData = docSnap.data();
      const updatePayload = sanitizeFirestoreData({
        highestAcknowledgedLevel: level,
        updatedAt: now,
      });
      console.log(`[acknowledgeLevelUp][OP:updateDoc] Executing updateDoc on path: ${path} | Project: ${activeProjectId} | UID: ${userId} | Payload:`, updatePayload);
      try {
        await updateDoc(docRef, updatePayload);
        console.log(`[acknowledgeLevelUp][OP:updateDoc][SUCCESS] Path: ${path} | highestAcknowledgedLevel updated to: ${level}`);
      } catch (updateErr: unknown) {
        const errCode = (updateErr as { code?: string })?.code || 'unknown';
        console.error(`[acknowledgeLevelUp][OP:updateDoc][ERROR] Path: ${path} | Project: ${activeProjectId} | UID: ${userId} | ErrorCode: ${errCode}`, updateErr);
        throw updateErr;
      }
    } else {
      console.log(`[acknowledgeLevelUp][OP:setDoc] Document does not exist at ${path}. Creating baseline user profile.`);
      const todayStr = new Date().toISOString().slice(0, 10);
      const initialProfile = sanitizeFirestoreData({
        userId,
        name: fallbackProfileData?.name || 'Warrior',
        email: fallbackProfileData?.email || '',
        startDate: todayStr,
        endDate: '2027-01-07',
        streak: 0,
        habitsCompletedToday: 0,
        habitsTotalToday: 0,
        tasksCompletedToday: 0,
        tasksTotalToday: 0,
        studyMinutesToday: 0,
        codingProblemsToday: 0,
        xp: 0,
        highestAcknowledgedLevel: level,
        streakFreezes: 2,
        createdAt: now,
        updatedAt: now,
      });
      console.log(`[acknowledgeLevelUp][OP:setDoc] Executing setDoc on path: ${path} | Project: ${activeProjectId} | UID: ${userId} | Payload:`, initialProfile);
      try {
        await setDoc(docRef, initialProfile);
        console.log(`[acknowledgeLevelUp][OP:setDoc][SUCCESS] Path: ${path} | Created baseline profile with Level: ${level}`);
      } catch (setErr: unknown) {
        const errCode = (setErr as { code?: string })?.code || 'unknown';
        console.error(`[acknowledgeLevelUp][OP:setDoc][ERROR] Path: ${path} | Project: ${activeProjectId} | UID: ${userId} | ErrorCode: ${errCode}`, setErr);
        throw setErr;
      }
    }
  })();

  try {
    await Promise.race([writeOperation, timeoutPromise]);
    console.log(`[acknowledgeLevelUp][CONFIRMED] Ascension successfully persisted to Firestore for UID: ${userId} | Level: ${level}`);
  } catch (error: unknown) {
    const errCode = (error as { code?: string })?.code || 'unknown';
    console.error(`[acknowledgeLevelUp][FAILURE] Path: ${path} | Project: ${activeProjectId} | UID: ${userId} | ErrorCode: ${errCode}`, error);
    if (isOfflineError(error)) {
      throw new Error('Firestore is currently unreachable or client is offline. Please check your connection.');
    }
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}
