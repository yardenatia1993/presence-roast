import {
  addDoc,
  collection,
  doc,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { ForbiddenApp, Session, SessionStatus } from '../../types';
import { createId } from '../../utils/ids';
import { FIRESTORE_COLLECTIONS } from '../firebase/collections';
import { firebaseDb, isFirebaseConfigured } from '../firebase/firebase';

interface CreateSessionInput {
  groupId: string;
  startedBy: string;
  forbiddenApps: ForbiddenApp[];
  participants: string[];
}

let mockSessions: Session[] = [];

function mapSessionDoc(id: string, data: Record<string, unknown>): Session {
  return {
    id,
    groupId: String(data.groupId ?? ''),
    startedBy: String(data.startedBy ?? ''),
    startedAt: String(data.startedAt ?? new Date().toISOString()),
    endedAt: data.endedAt ? String(data.endedAt) : null,
    status: (data.status as SessionStatus) ?? 'ACTIVE',
    forbiddenApps: Array.isArray(data.forbiddenApps) ? data.forbiddenApps as ForbiddenApp[] : [],
    participants: Array.isArray(data.participants) ? data.participants.map(String) : [],
  };
}

export const sessionService = {
  async createSession(input: CreateSessionInput): Promise<Session> {
    const session: Session = {
      id: createId('session'),
      groupId: input.groupId,
      startedBy: input.startedBy,
      startedAt: new Date().toISOString(),
      endedAt: null,
      status: 'ACTIVE',
      forbiddenApps: input.forbiddenApps,
      participants: input.participants,
    };

    if (isFirebaseConfigured && firebaseDb) {
      const docRef = await addDoc(collection(firebaseDb, FIRESTORE_COLLECTIONS.sessions), {
        groupId: session.groupId,
        startedBy: session.startedBy,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
        status: session.status,
        forbiddenApps: session.forbiddenApps,
        participants: session.participants,
      });
      return { ...session, id: docRef.id };
    }

    mockSessions = [session, ...mockSessions];
    return session;
  },

  async getActiveSessionForGroup(groupId: string): Promise<Session | null> {
    if (isFirebaseConfigured && firebaseDb) {
      const snapshot = await getDocs(
        query(
          collection(firebaseDb, FIRESTORE_COLLECTIONS.sessions),
          where('groupId', '==', groupId),
          where('status', '==', 'ACTIVE'),
        ),
      );
      const firstDoc = snapshot.docs[0];
      return firstDoc ? mapSessionDoc(firstDoc.id, firstDoc.data()) : null;
    }

    return mockSessions.find((session) => session.groupId === groupId && session.status === 'ACTIVE') ?? null;
  },

  async endSession(sessionId: string): Promise<Session | null> {
    const endedAt = new Date().toISOString();

    if (isFirebaseConfigured && firebaseDb) {
      await updateDoc(doc(firebaseDb, FIRESTORE_COLLECTIONS.sessions, sessionId), {
        status: 'ENDED',
        endedAt,
      });
      return null;
    }

    let updatedSession: Session | null = null;
    mockSessions = mockSessions.map((session) => {
      if (session.id !== sessionId) {
        return session;
      }

      updatedSession = {
        ...session,
        status: 'ENDED',
        endedAt,
      };
      return updatedSession;
    });

    return updatedSession;
  },
};
