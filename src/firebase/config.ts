import { initializeApp } from 'firebase/app';
import { getAuth, GoogleAuthProvider } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';
import defaultConfig from '../../firebase-applet-config.json';

const env = typeof import.meta !== 'undefined' && import.meta.env ? import.meta.env : ({} as Record<string, string | undefined>);

// Robust resolution for project ID: intended project is winter-arc-12d4a
const projectId = (env.VITE_FIREBASE_PROJECT_ID as string) || defaultConfig.projectId || 'winter-arc-12d4a';
const apiKey = (env.VITE_FIREBASE_API_KEY as string) || defaultConfig.apiKey;
const authDomain = (env.VITE_FIREBASE_AUTH_DOMAIN as string) || `${projectId}.firebaseapp.com`;

// Determine real appId (starts with '1:')
let appId = defaultConfig.appId;
if (typeof env.VITE_FIREBASE_MESSAGING_SENDER_ID === 'string' && env.VITE_FIREBASE_MESSAGING_SENDER_ID.startsWith('1:')) {
  appId = env.VITE_FIREBASE_MESSAGING_SENDER_ID;
} else if (typeof env.VITE_FIREBASE_APP_ID === 'string' && env.VITE_FIREBASE_APP_ID.startsWith('1:')) {
  appId = env.VITE_FIREBASE_APP_ID;
}

// Determine real messagingSenderId (pure numeric digits, e.g. 1038984609702)
let messagingSenderId = defaultConfig.messagingSenderId;
if (typeof env.VITE_FIREBASE_STORAGE_BUCKET === 'string' && /^\d+$/.test(env.VITE_FIREBASE_STORAGE_BUCKET)) {
  messagingSenderId = env.VITE_FIREBASE_STORAGE_BUCKET;
} else if (typeof env.VITE_FIREBASE_MESSAGING_SENDER_ID === 'string' && /^\d+$/.test(env.VITE_FIREBASE_MESSAGING_SENDER_ID)) {
  messagingSenderId = env.VITE_FIREBASE_MESSAGING_SENDER_ID;
}

// Determine real storageBucket
let storageBucket = defaultConfig.storageBucket || `${projectId}.firebasestorage.app`;
if (typeof env.VITE_FIREBASE_FIRESTORE_DATABASE_ID === 'string' && env.VITE_FIREBASE_FIRESTORE_DATABASE_ID.includes('firebasestorage.app')) {
  storageBucket = env.VITE_FIREBASE_FIRESTORE_DATABASE_ID;
} else if (typeof env.VITE_FIREBASE_STORAGE_BUCKET === 'string' && env.VITE_FIREBASE_STORAGE_BUCKET.includes('firebasestorage.app')) {
  storageBucket = env.VITE_FIREBASE_STORAGE_BUCKET;
}

// Keep the existing Firestore database ID as (default), in asia-south1 (Mumbai)
let firestoreDatabaseId = '(default)';
if (
  typeof env.VITE_FIREBASE_FIRESTORE_DATABASE_ID === 'string' &&
  env.VITE_FIREBASE_FIRESTORE_DATABASE_ID !== '' &&
  !env.VITE_FIREBASE_FIRESTORE_DATABASE_ID.includes('firebasestorage.app') &&
  !env.VITE_FIREBASE_FIRESTORE_DATABASE_ID.includes('storage')
) {
  firestoreDatabaseId = env.VITE_FIREBASE_FIRESTORE_DATABASE_ID;
}

const firebaseConfig = {
  apiKey,
  authDomain,
  projectId,
  firestoreDatabaseId,
  storageBucket,
  messagingSenderId,
  appId,
};

console.log('[Firebase Config] Initializing Firebase with project:', projectId, 'database:', firestoreDatabaseId);

const app = initializeApp(firebaseConfig);

/* Connects to the standard (default) Firestore database, or custom database if specified */
export const db =
  !firebaseConfig.firestoreDatabaseId ||
  firebaseConfig.firestoreDatabaseId === '(default)' ||
  firebaseConfig.firestoreDatabaseId === ''
    ? getFirestore(app)
    : getFirestore(app, firebaseConfig.firestoreDatabaseId);

export const auth = getAuth(app);
export const googleProvider = new GoogleAuthProvider();
googleProvider.setCustomParameters({ prompt: 'select_account' });
