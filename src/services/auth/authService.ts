import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as signOutFirebase,
  updateProfile,
  type User as FirebaseUser,
} from 'firebase/auth';
import { MOCK_USERS } from '../../constants/mockData';
import { User } from '../../types';
import { createId } from '../../utils/ids';
import { firebaseAuth, isFirebaseConfigured } from '../firebase/firebase';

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

function mapFirebaseUser(user: FirebaseUser): User {
  return {
    id: user.uid,
    displayName: user.displayName ?? getNameFromEmail(user.email ?? ''),
    email: user.email ?? '',
    createdAt: user.metadata.creationTime ?? new Date().toISOString(),
  };
}

export const authService = {
  async signInWithEmail(email: string, password: string): Promise<User> {
    if (isFirebaseConfigured && firebaseAuth) {
      try {
        const credential = await signInWithEmailAndPassword(firebaseAuth, email, password);
        return mapFirebaseUser(credential.user);
      } catch (error) {
        const credential = await createUserWithEmailAndPassword(firebaseAuth, email, password);
        const displayName = getNameFromEmail(email);
        await updateProfile(credential.user, { displayName });
        return {
          ...mapFirebaseUser(credential.user),
          displayName,
        };
      }
    }

    const fallbackUser = MOCK_USERS[0];
    return {
      ...fallbackUser,
      email: email || fallbackUser.email,
      displayName: getNameFromEmail(email || fallbackUser.email),
    };
  },

  async signInWithGooglePlaceholder(): Promise<User> {
    if (isFirebaseConfigured) {
      throw new Error('Google sign-in is planned for the dev build after provider setup.');
    }

    return {
      ...MOCK_USERS[0],
      id: 'mock_user_1',
      email: 'google-mock@example.com',
      createdAt: new Date().toISOString(),
    };
  },

  async signOut(): Promise<void> {
    if (isFirebaseConfigured && firebaseAuth) {
      await signOutFirebase(firebaseAuth);
    }
  },

  async updateDisplayName(user: User, displayName: string): Promise<User> {
    if (isFirebaseConfigured && firebaseAuth?.currentUser) {
      await updateProfile(firebaseAuth.currentUser, { displayName });
    }

    return {
      ...user,
      id: user.id || createId('user'),
      displayName,
    };
  },
};
