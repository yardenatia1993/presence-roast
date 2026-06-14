import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut as signOutFirebase,
  updateProfile,
  type Unsubscribe,
  type User as FirebaseUser,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { MOCK_USERS } from '../../constants/mockData';
import { User } from '../../types';
import { createId } from '../../utils/ids';
import { FIRESTORE_COLLECTIONS } from '../firebase/collections';
import { firebaseAuth, firebaseDb, isFirebaseConfigured } from '../firebase/firebase';

function getNameFromEmail(email: string): string {
  const localPart = email.split('@')[0]?.trim();
  if (!localPart) {
    return 'Moshe';
  }

  return localPart
    .replace(/[._-]+/g, ' ')
    .split(' ')
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ');
}

function mapFirebaseUser(user: FirebaseUser, displayName = user.displayName ?? undefined): User {
  return {
    id: user.uid,
    displayName: displayName ?? getNameFromEmail(user.email ?? ''),
    email: user.email ?? '',
    createdAt: user.metadata.creationTime ?? new Date().toISOString(),
  };
}

function mapUserDoc(id: string, data: Record<string, unknown>, fallback: User): User {
  return {
    id,
    displayName: String(data.displayName ?? fallback.displayName),
    email: String(data.email ?? fallback.email),
    createdAt: String(data.createdAt ?? fallback.createdAt),
  };
}

async function upsertUserProfile(firebaseUser: FirebaseUser, displayName?: string): Promise<User> {
  const fallbackUser = mapFirebaseUser(firebaseUser, displayName);

  if (!firebaseDb) {
    return fallbackUser;
  }

  const userRef = doc(firebaseDb, FIRESTORE_COLLECTIONS.users, firebaseUser.uid);
  const snapshot = await getDoc(userRef);
  const currentUser = snapshot.exists()
    ? mapUserDoc(firebaseUser.uid, snapshot.data(), fallbackUser)
    : fallbackUser;

  const nextUser: User = {
    ...currentUser,
    displayName: displayName ?? currentUser.displayName,
    email: firebaseUser.email ?? currentUser.email,
  };

  await setDoc(userRef, nextUser, { merge: true });
  return nextUser;
}

function createMockUser(email: string): User {
  const fallbackUser = MOCK_USERS[0];
  return {
    ...fallbackUser,
    email: email || fallbackUser.email,
    displayName: getNameFromEmail(email || fallbackUser.email),
  };
}

export const authService = {
  async signInWithEmail(email: string, password: string): Promise<User> {
    if (isFirebaseConfigured && firebaseAuth) {
      const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
      return upsertUserProfile(credential.user);
    }

    return createMockUser(email);
  },

  async signUpWithEmail(email: string, password: string): Promise<User> {
    if (isFirebaseConfigured && firebaseAuth) {
      const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
      const displayName = getNameFromEmail(email);
      await updateProfile(credential.user, { displayName });
      return upsertUserProfile(credential.user, displayName);
    }

    return createMockUser(email);
  },

  async signOut(): Promise<void> {
    if (isFirebaseConfigured && firebaseAuth) {
      await signOutFirebase(firebaseAuth);
    }
  },

  onAuthStateChanged(callback: (user: User | null) => void, onError?: (error: Error) => void): Unsubscribe {
    if (!isFirebaseConfigured || !firebaseAuth) {
      return () => undefined;
    }

    return onAuthStateChanged(firebaseAuth, (firebaseUser) => {
      void (async () => {
        callback(firebaseUser ? await upsertUserProfile(firebaseUser) : null);
      })().catch((error: unknown) => {
        onError?.(error instanceof Error ? error : new Error('Could not load Firebase user.'));
      });
    });
  },

  async updateDisplayName(user: User, displayName: string): Promise<User> {
    if (isFirebaseConfigured && firebaseAuth?.currentUser) {
      await updateProfile(firebaseAuth.currentUser, { displayName });
      return upsertUserProfile(firebaseAuth.currentUser, displayName);
    }

    return {
      ...user,
      id: user.id || createId('user'),
      displayName,
    };
  },
};
