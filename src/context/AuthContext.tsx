import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  User as FirebaseUser,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  signOut,
  sendPasswordResetEmail,
  sendEmailVerification,
  updateProfile,
} from 'firebase/auth';
import { auth, googleProvider } from '../firebase/config';
import {
  getUserProfile,
  createUserProfile,
  updateUserProfile,
  UserProfileData,
} from '../firebase/userService';
import { getTodayDateString, addCalendarDays, getUserDefaultTimezone } from '../utils/dateUtils';
import { testFirestoreConnection } from '../firebase/connectionTest';

interface AuthContextType {
  firebaseUser: FirebaseUser | null;
  profile: UserProfileData | null;
  isLoading: boolean;
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>;
  loginWithGoogle: () => Promise<{ success: boolean; error?: string }>;
  register: (
    name: string,
    email: string,
    pass: string,
    profileConfig?: {
      photoURL?: string;
      avatarId?: string;
      startDate?: string;
      endDate?: string;
    }
  ) => Promise<{ success: boolean; error?: string }>;
  logout: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<{ success: boolean; message: string }>;
  sendVerificationEmail: () => Promise<{ success: boolean; message: string }>;
  reloadUser: () => Promise<void>;
  updateUserArcProfile: (
    updates: Partial<Omit<UserProfileData, 'userId' | 'createdAt'>>
  ) => Promise<{ success: boolean; error?: string }>;
  refreshProfile: () => Promise<void>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [profile, setProfile] = useState<UserProfileData | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  // Test Firestore connection on app boot
  useEffect(() => {
    testFirestoreConnection();
  }, []);

  // Listen to Firebase Auth state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (user) {
        try {
          let userProfile = await getUserProfile(user.uid);
          if (!userProfile) {
            // First time login (e.g., via Google)
            const defaultTz = getUserDefaultTimezone();
            const today = getTodayDateString(defaultTz);
            userProfile = await createUserProfile(user.uid, {
              name: user.displayName || user.email?.split('@')[0] || 'Warrior',
              email: user.email || '',
              photoURL: user.photoURL || '',
              startDate: today,
              endDate: addCalendarDays(today, 89),
              timezone: defaultTz,
            });
          }
          setProfile(userProfile);
        } catch (error) {
          console.error('[AuthContext] Failed to load user profile from Firestore:', error);
          const defaultTz = getUserDefaultTimezone();
          const today = getTodayDateString(defaultTz);
          // Fallback in-memory profile so UI continues functioning
          setProfile({
            userId: user.uid,
            name: user.displayName || user.email?.split('@')[0] || 'Warrior',
            email: user.email || '',
            photoURL: user.photoURL || '',
            startDate: today,
            endDate: addCalendarDays(today, 89),
            timezone: defaultTz,
            streak: 0,
            longestStreak: 0,
            habitsCompletedToday: 0,
            habitsTotalToday: 0,
            tasksCompletedToday: 0,
            tasksTotalToday: 0,
            studyMinutesToday: 0,
            codingProblemsToday: 0,
            xp: 0,
            highestAcknowledgedLevel: 1,
            streakFreezes: 2,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
          });
        }
      } else {
        setProfile(null);
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const refreshProfile = async () => {
    if (!firebaseUser) return;
    try {
      const p = await getUserProfile(firebaseUser.uid);
      if (p) setProfile(p);
    } catch (err) {
      console.error('Error refreshing profile:', err);
    }
  };

  const login = async (email: string, pass: string) => {
    try {
      const userCredential = await signInWithEmailAndPassword(auth, email.trim(), pass);
      const user = userCredential.user;
      let userProfile = await getUserProfile(user.uid);
      if (!userProfile) {
        const defaultTz = getUserDefaultTimezone();
        const today = getTodayDateString(defaultTz);
        userProfile = await createUserProfile(user.uid, {
          name: user.displayName || user.email?.split('@')[0] || 'Warrior',
          email: user.email || '',
          startDate: today,
          endDate: addCalendarDays(today, 89),
          timezone: defaultTz,
        });
      }
      setProfile(userProfile);
      return { success: true };
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      let message = 'Authentication failed. Please check your credentials.';
      if (error.code === 'auth/operation-not-allowed') {
        message = 'Email/Password authentication is not enabled on this Firebase project. Please sign in with Google or enable Email/Password in Firebase Console.';
      } else if (error.code === 'auth/invalid-credential' || error.code === 'auth/wrong-password') {
        message = 'Invalid email or password.';
      } else if (error.code === 'auth/user-not-found') {
        message = 'No account found with this email.';
      } else if (error.code === 'auth/too-many-requests') {
        message = 'Too many failed login attempts. Please wait a moment.';
      } else if (error.message) {
        message = error.message;
      }
      return { success: false, error: message };
    }
  };

  const loginWithGoogle = async () => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const user = result.user;
      let userProfile = await getUserProfile(user.uid);
      if (!userProfile) {
        const defaultTz = getUserDefaultTimezone();
        const today = getTodayDateString(defaultTz);
        userProfile = await createUserProfile(user.uid, {
          name: user.displayName || 'Arc Initiate',
          email: user.email || '',
          photoURL: user.photoURL || '',
          startDate: today,
          endDate: addCalendarDays(today, 89),
          timezone: defaultTz,
        });
      }
      setProfile(userProfile);
      return { success: true };
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      let message = 'Failed to authenticate with Google.';
      if (error.code === 'auth/popup-closed-by-user') {
        message = 'Google sign-in popup was cancelled.';
      } else if (error.code === 'auth/popup-blocked') {
        message = 'Popup was blocked by the browser. Please allow popups.';
      } else if (error.message) {
        message = error.message;
      }
      return { success: false, error: message };
    }
  };

  const register = async (
    name: string,
    email: string,
    pass: string,
    profileConfig?: {
      photoURL?: string;
      avatarId?: string;
      startDate?: string;
      endDate?: string;
      timezone?: string;
    }
  ) => {
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), pass);
      const user = userCredential.user;

      // Update Firebase Auth profile
      await updateProfile(user, {
        displayName: name.trim(),
        photoURL: profileConfig?.photoURL || '',
      });

      // Dispatch initial email verification
      try {
        await sendEmailVerification(user);
      } catch (e) {
        console.warn('Initial email verification dispatch note:', e);
      }

      const defaultTz = profileConfig?.timezone || getUserDefaultTimezone();
      const today = getTodayDateString(defaultTz);
      const startDate = profileConfig?.startDate || today;
      const endDate = profileConfig?.endDate || addCalendarDays(startDate, 89);

      // Save user profile in Firestore
      const userProfile = await createUserProfile(user.uid, {
        name: name.trim(),
        email: email.trim().toLowerCase(),
        photoURL: profileConfig?.photoURL || '',
        avatarId: profileConfig?.avatarId || 'white-tiger',
        startDate,
        endDate,
        timezone: defaultTz,
      });

      setProfile(userProfile);
      return { success: true };
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      let message = 'Registration failed. Please try again.';
      if (error.code === 'auth/operation-not-allowed') {
        message = 'Email/Password registration is not enabled on this Firebase project. Please sign in with Google or enable Email/Password provider in the Firebase Console.';
      } else if (error.code === 'auth/email-already-in-use') {
        message = 'This email is already registered. Please log in.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Invalid email address format.';
      } else if (error.code === 'auth/weak-password') {
        message = 'Password is too weak. Please use at least 6 characters.';
      } else if (error.message) {
        message = error.message;
      }
      return { success: false, error: message };
    }
  };

  const logout = async () => {
    try {
      await signOut(auth);
      setFirebaseUser(null);
      setProfile(null);
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  const requestPasswordReset = async (email: string) => {
    try {
      await sendPasswordResetEmail(auth, email.trim());
      return {
        success: true,
        message: `A password reset link has been dispatched to ${email}. Please check your inbox.`,
      };
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      let message = 'Unable to send password reset email.';
      if (error.code === 'auth/user-not-found') {
        message = 'No account found with this email.';
      } else if (error.code === 'auth/invalid-email') {
        message = 'Invalid email format.';
      } else if (error.message) {
        message = error.message;
      }
      return { success: false, message };
    }
  };

  const sendVerificationEmail = async () => {
    if (!auth.currentUser) {
      return { success: false, message: 'No user is currently authenticated.' };
    }
    try {
      await sendEmailVerification(auth.currentUser);
      return {
        success: true,
        message: `Verification link sent to ${auth.currentUser.email}. Please verify your email inbox.`,
      };
    } catch (err: unknown) {
      const error = err as { code?: string; message?: string };
      let message = 'Failed to dispatch verification email.';
      if (error.code === 'auth/too-many-requests') {
        message = 'Too many requests. Please wait a short while before trying again.';
      } else if (error.message) {
        message = error.message;
      }
      return { success: false, message };
    }
  };

  const reloadUser = async () => {
    if (auth.currentUser) {
      await auth.currentUser.reload();
      setFirebaseUser({ ...auth.currentUser });
    }
  };

  const updateUserArcProfile = async (
    updates: Partial<Omit<UserProfileData, 'userId' | 'createdAt'>>
  ) => {
    if (!firebaseUser) return { success: false, error: 'Not authenticated' };
    try {
      await updateUserProfile(firebaseUser.uid, updates);
      await refreshProfile();
      return { success: true };
    } catch (err: unknown) {
      const error = err as { message?: string };
      return { success: false, error: error.message || 'Failed to update profile' };
    }
  };

  return (
    <AuthContext.Provider
      value={{
        firebaseUser,
        profile,
        isLoading,
        login,
        loginWithGoogle,
        register,
        logout,
        requestPasswordReset,
        sendVerificationEmail,
        reloadUser,
        updateUserArcProfile,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
