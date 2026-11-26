import {
  collection,
  doc,
  setDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  query,
  orderBy,
  getDocs,
  where,
} from 'firebase/firestore';
import { db } from './config';
import { handleFirestoreError, OperationType, isOfflineError } from './errors';
import { sanitizeFirestoreData } from './sanitize';
import { NoteFolder, NoteItem, MyPromise, FutureDream } from '../types/mySpace';

// Local storage caching keys
const CACHE_KEY_FOLDERS = (uid: string) => `winter_arc_my_space_folders_${uid}`;
const CACHE_KEY_NOTES = (uid: string) => `winter_arc_my_space_notes_${uid}`;
const CACHE_KEY_PROMISES = (uid: string) => `winter_arc_my_space_promises_${uid}`;
const CACHE_KEY_DREAMS = (uid: string) => `winter_arc_my_space_dreams_${uid}`;

function safeGetCache<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function safeSetCache<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore quota issues
  }
}

function generateId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
}

// ==========================================
// 1. NOTE FOLDERS
// ==========================================

export function subscribeNoteFolders(
  userId: string,
  onData: (folders: NoteFolder[]) => void,
  onError?: (err: unknown) => void
): () => void {
  // Emit cached folders first
  const cached = safeGetCache<NoteFolder>(CACHE_KEY_FOLDERS(userId));
  if (cached.length > 0) {
    onData(cached);
  }

  const collRef = collection(db, 'users', userId, 'noteFolders');
  const q = query(collRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as NoteFolder);
      safeSetCache(CACHE_KEY_FOLDERS(userId), items);
      onData(items);
    },
    (error) => {
      if (isOfflineError(error)) {
        onData(safeGetCache<NoteFolder>(CACHE_KEY_FOLDERS(userId)));
        return;
      }
      console.error('Folders sync error:', error);
      onError?.(error);
    }
  );
}

export async function createNoteFolder(
  userId: string,
  name: string,
  color?: string
): Promise<NoteFolder> {
  const folderId = generateId('folder');
  const now = new Date().toISOString();
  const folder: NoteFolder = {
    id: folderId,
    userId,
    name: name.trim(),
    color: color || '#22d3ee',
    createdAt: now,
    updatedAt: now,
  };

  const path = `users/${userId}/noteFolders/${folderId}`;
  try {
    const docRef = doc(db, 'users', userId, 'noteFolders', folderId);
    await setDoc(docRef, sanitizeFirestoreData(folder));

    // Update local cache
    const current = safeGetCache<NoteFolder>(CACHE_KEY_FOLDERS(userId));
    safeSetCache(CACHE_KEY_FOLDERS(userId), [folder, ...current]);
    return folder;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateNoteFolder(
  userId: string,
  folderId: string,
  updates: Partial<NoteFolder>
): Promise<void> {
  const path = `users/${userId}/noteFolders/${folderId}`;
  const now = new Date().toISOString();
  const data = sanitizeFirestoreData({
    ...updates,
    updatedAt: now,
  });

  try {
    const docRef = doc(db, 'users', userId, 'noteFolders', folderId);
    await updateDoc(docRef, data);

    const current = safeGetCache<NoteFolder>(CACHE_KEY_FOLDERS(userId));
    safeSetCache(
      CACHE_KEY_FOLDERS(userId),
      current.map((f) => (f.id === folderId ? { ...f, ...updates, updatedAt: now } : f))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNoteFolder(userId: string, folderId: string): Promise<void> {
  const path = `users/${userId}/noteFolders/${folderId}`;
  try {
    const docRef = doc(db, 'users', userId, 'noteFolders', folderId);
    await deleteDoc(docRef);

    // Unfile any notes that were in this folder
    const notesColl = collection(db, 'users', userId, 'notes');
    const q = query(notesColl, where('folderId', '==', folderId));
    const snapshot = await getDocs(q);
    const batchUpdates = snapshot.docs.map((d) =>
      updateDoc(d.ref, { folderId: null, updatedAt: new Date().toISOString() })
    );
    await Promise.all(batchUpdates);

    // Update cache
    const currentFolders = safeGetCache<NoteFolder>(CACHE_KEY_FOLDERS(userId));
    safeSetCache(
      CACHE_KEY_FOLDERS(userId),
      currentFolders.filter((f) => f.id !== folderId)
    );

    const currentNotes = safeGetCache<NoteItem>(CACHE_KEY_NOTES(userId));
    safeSetCache(
      CACHE_KEY_NOTES(userId),
      currentNotes.map((n) => (n.folderId === folderId ? { ...n, folderId: null } : n))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// 2. NOTES
// ==========================================

export function subscribeNotes(
  userId: string,
  onData: (notes: NoteItem[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const cached = safeGetCache<NoteItem>(CACHE_KEY_NOTES(userId));
  if (cached.length > 0) {
    onData(cached);
  }

  const collRef = collection(db, 'users', userId, 'notes');
  const q = query(collRef, orderBy('updatedAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as NoteItem);
      safeSetCache(CACHE_KEY_NOTES(userId), items);
      onData(items);
    },
    (error) => {
      if (isOfflineError(error)) {
        onData(safeGetCache<NoteItem>(CACHE_KEY_NOTES(userId)));
        return;
      }
      console.error('Notes sync error:', error);
      onError?.(error);
    }
  );
}

export async function createNote(
  userId: string,
  initialData?: Partial<NoteItem>
): Promise<NoteItem> {
  const noteId = generateId('note');
  const now = new Date().toISOString();
  const note: NoteItem = {
    id: noteId,
    userId,
    title: initialData?.title?.trim() || 'Untitled Note',
    content: initialData?.content || '',
    folderId: initialData?.folderId || null,
    isPinned: initialData?.isPinned || false,
    createdAt: now,
    updatedAt: now,
  };

  const path = `users/${userId}/notes/${noteId}`;
  try {
    const docRef = doc(db, 'users', userId, 'notes', noteId);
    await setDoc(docRef, sanitizeFirestoreData(note));

    const current = safeGetCache<NoteItem>(CACHE_KEY_NOTES(userId));
    safeSetCache(CACHE_KEY_NOTES(userId), [note, ...current]);
    return note;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateNote(
  userId: string,
  noteId: string,
  updates: Partial<NoteItem>
): Promise<void> {
  const path = `users/${userId}/notes/${noteId}`;
  const now = new Date().toISOString();
  const data = sanitizeFirestoreData({
    ...updates,
    updatedAt: now,
  });

  try {
    const docRef = doc(db, 'users', userId, 'notes', noteId);
    await updateDoc(docRef, data);

    const current = safeGetCache<NoteItem>(CACHE_KEY_NOTES(userId));
    safeSetCache(
      CACHE_KEY_NOTES(userId),
      current.map((n) => (n.id === noteId ? { ...n, ...updates, updatedAt: now } : n))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteNote(userId: string, noteId: string): Promise<void> {
  const path = `users/${userId}/notes/${noteId}`;
  try {
    const docRef = doc(db, 'users', userId, 'notes', noteId);
    await deleteDoc(docRef);

    const current = safeGetCache<NoteItem>(CACHE_KEY_NOTES(userId));
    safeSetCache(
      CACHE_KEY_NOTES(userId),
      current.filter((n) => n.id !== noteId)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// 3. PROMISES
// ==========================================

export function subscribePromises(
  userId: string,
  onData: (promises: MyPromise[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const cached = safeGetCache<MyPromise>(CACHE_KEY_PROMISES(userId));
  if (cached.length > 0) {
    onData(cached);
  }

  const collRef = collection(db, 'users', userId, 'promises');
  const q = query(collRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as MyPromise);
      safeSetCache(CACHE_KEY_PROMISES(userId), items);
      onData(items);
    },
    (error) => {
      if (isOfflineError(error)) {
        onData(safeGetCache<MyPromise>(CACHE_KEY_PROMISES(userId)));
        return;
      }
      console.error('Promises sync error:', error);
      onError?.(error);
    }
  );
}

export async function createPromise(
  userId: string,
  promiseInput: Omit<MyPromise, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<MyPromise> {
  const promiseId = generateId('promise');
  const now = new Date().toISOString();
  const promise: MyPromise = {
    ...promiseInput,
    id: promiseId,
    userId,
    createdAt: now,
    updatedAt: now,
  };

  const path = `users/${userId}/promises/${promiseId}`;
  try {
    const docRef = doc(db, 'users', userId, 'promises', promiseId);
    await setDoc(docRef, sanitizeFirestoreData(promise));

    const current = safeGetCache<MyPromise>(CACHE_KEY_PROMISES(userId));
    safeSetCache(CACHE_KEY_PROMISES(userId), [promise, ...current]);
    return promise;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updatePromise(
  userId: string,
  promiseId: string,
  updates: Partial<MyPromise>
): Promise<void> {
  const path = `users/${userId}/promises/${promiseId}`;
  const now = new Date().toISOString();
  const data = sanitizeFirestoreData({
    ...updates,
    updatedAt: now,
  });

  try {
    const docRef = doc(db, 'users', userId, 'promises', promiseId);
    await updateDoc(docRef, data);

    const current = safeGetCache<MyPromise>(CACHE_KEY_PROMISES(userId));
    safeSetCache(
      CACHE_KEY_PROMISES(userId),
      current.map((p) => (p.id === promiseId ? { ...p, ...updates, updatedAt: now } : p))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deletePromise(userId: string, promiseId: string): Promise<void> {
  const path = `users/${userId}/promises/${promiseId}`;
  try {
    const docRef = doc(db, 'users', userId, 'promises', promiseId);
    await deleteDoc(docRef);

    const current = safeGetCache<MyPromise>(CACHE_KEY_PROMISES(userId));
    safeSetCache(
      CACHE_KEY_PROMISES(userId),
      current.filter((p) => p.id !== promiseId)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

// ==========================================
// 4. FUTURE DREAMS
// ==========================================

export function subscribeDreams(
  userId: string,
  onData: (dreams: FutureDream[]) => void,
  onError?: (err: unknown) => void
): () => void {
  const cached = safeGetCache<FutureDream>(CACHE_KEY_DREAMS(userId));
  if (cached.length > 0) {
    onData(cached);
  }

  const collRef = collection(db, 'users', userId, 'futureDreams');
  const q = query(collRef, orderBy('createdAt', 'desc'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => d.data() as FutureDream);
      safeSetCache(CACHE_KEY_DREAMS(userId), items);
      onData(items);
    },
    (error) => {
      if (isOfflineError(error)) {
        onData(safeGetCache<FutureDream>(CACHE_KEY_DREAMS(userId)));
        return;
      }
      console.error('Dreams sync error:', error);
      onError?.(error);
    }
  );
}

export async function createDream(
  userId: string,
  dreamInput: Omit<FutureDream, 'id' | 'userId' | 'createdAt' | 'updatedAt'>
): Promise<FutureDream> {
  const dreamId = generateId('dream');
  const now = new Date().toISOString();
  const dream: FutureDream = {
    ...dreamInput,
    id: dreamId,
    userId,
    createdAt: now,
    updatedAt: now,
  };

  const path = `users/${userId}/futureDreams/${dreamId}`;
  try {
    const docRef = doc(db, 'users', userId, 'futureDreams', dreamId);
    await setDoc(docRef, sanitizeFirestoreData(dream));

    const current = safeGetCache<FutureDream>(CACHE_KEY_DREAMS(userId));
    safeSetCache(CACHE_KEY_DREAMS(userId), [dream, ...current]);
    return dream;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}

export async function updateDream(
  userId: string,
  dreamId: string,
  updates: Partial<FutureDream>
): Promise<void> {
  const path = `users/${userId}/futureDreams/${dreamId}`;
  const now = new Date().toISOString();
  const data = sanitizeFirestoreData({
    ...updates,
    updatedAt: now,
  });

  try {
    const docRef = doc(db, 'users', userId, 'futureDreams', dreamId);
    await updateDoc(docRef, data);

    const current = safeGetCache<FutureDream>(CACHE_KEY_DREAMS(userId));
    safeSetCache(
      CACHE_KEY_DREAMS(userId),
      current.map((d) => (d.id === dreamId ? { ...d, ...updates, updatedAt: now } : d))
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function deleteDream(userId: string, dreamId: string): Promise<void> {
  const path = `users/${userId}/futureDreams/${dreamId}`;
  try {
    const docRef = doc(db, 'users', userId, 'futureDreams', dreamId);
    await deleteDoc(docRef);

    const current = safeGetCache<FutureDream>(CACHE_KEY_DREAMS(userId));
    safeSetCache(
      CACHE_KEY_DREAMS(userId),
      current.filter((d) => d.id !== dreamId)
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}
