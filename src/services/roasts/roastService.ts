import { addDoc, collection } from 'firebase/firestore';
import { Group, RoastEvent, Session } from '../../types';
import { createId } from '../../utils/ids';
import { getDisplayName, getPartnerName } from '../../utils/members';
import { FIRESTORE_COLLECTIONS } from '../firebase/collections';
import { firebaseDb, isFirebaseConfigured } from '../firebase/firebase';
import { generateRoast } from './roastEngine';

interface CreateRoastEventInput {
  session: Session;
  group: Group;
  offenderUserId: string;
  offenderName?: string;
  appName: string;
}

let mockRoastEvents: RoastEvent[] = [];

export const roastService = {
  async createRoastEvent(input: CreateRoastEventInput): Promise<RoastEvent> {
    const offenderName = input.offenderName ?? getDisplayName(input.offenderUserId);
    const partnerName = getPartnerName(input.group.memberIds, input.offenderUserId);
    const message = generateRoast({
      offenderName,
      partnerName,
      appName: input.appName,
      groupType: input.group.type,
      humorStyle: input.group.humorStyle,
    });

    const event: RoastEvent = {
      id: createId('roast'),
      sessionId: input.session.id,
      groupId: input.group.id,
      offenderUserId: input.offenderUserId,
      offenderName,
      appName: input.appName,
      message,
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseConfigured && firebaseDb) {
      const docRef = await addDoc(collection(firebaseDb, FIRESTORE_COLLECTIONS.roasts), {
        sessionId: event.sessionId,
        groupId: event.groupId,
        offenderUserId: event.offenderUserId,
        offenderName: event.offenderName,
        appName: event.appName,
        message: event.message,
        createdAt: event.createdAt,
      });
      return { ...event, id: docRef.id };
    }

    mockRoastEvents = [event, ...mockRoastEvents];
    return event;
  },

  async listMockEvents(): Promise<RoastEvent[]> {
    return mockRoastEvents;
  },
};
