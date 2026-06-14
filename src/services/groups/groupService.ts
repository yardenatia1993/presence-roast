import {
  addDoc,
  arrayUnion,
  collection,
  getDocs,
  query,
  updateDoc,
  where,
} from 'firebase/firestore';
import { DEFAULT_GROUPS } from '../../constants/mockData';
import { Group, GroupType, HumorStyle } from '../../types';
import { createId, createInviteCode } from '../../utils/ids';
import { FIRESTORE_COLLECTIONS } from '../firebase/collections';
import { firebaseDb, isFirebaseConfigured } from '../firebase/firebase';

interface CreateGroupInput {
  name: string;
  type: GroupType;
  humorStyle: HumorStyle;
  ownerId: string;
}

let mockGroups: Group[] = [...DEFAULT_GROUPS];

function mapGroupDoc(id: string, data: Record<string, unknown>): Group {
  return {
    id,
    name: String(data.name ?? 'Untitled group'),
    type: (data.type as GroupType) ?? 'friends',
    ownerId: String(data.ownerId ?? ''),
    memberIds: Array.isArray(data.memberIds) ? data.memberIds.map(String) : [],
    inviteCode: String(data.inviteCode ?? ''),
    humorStyle: (data.humorStyle as HumorStyle) ?? 'funny',
    createdAt: String(data.createdAt ?? new Date().toISOString()),
  };
}

export const groupService = {
  async listGroupsForUser(userId: string): Promise<Group[]> {
    if (isFirebaseConfigured && firebaseDb) {
      const snapshot = await getDocs(
        query(collection(firebaseDb, FIRESTORE_COLLECTIONS.groups), where('memberIds', 'array-contains', userId)),
      );
      return snapshot.docs.map((doc) => mapGroupDoc(doc.id, doc.data()));
    }

    return mockGroups.filter((group) => group.memberIds.includes(userId));
  },

  async createGroup(input: CreateGroupInput): Promise<Group> {
    const group: Group = {
      id: createId('group'),
      name: input.name.trim() || 'Untitled group',
      type: input.type,
      ownerId: input.ownerId,
      memberIds: [input.ownerId],
      inviteCode: createInviteCode(),
      humorStyle: input.humorStyle,
      createdAt: new Date().toISOString(),
    };

    if (isFirebaseConfigured && firebaseDb) {
      const docRef = await addDoc(collection(firebaseDb, FIRESTORE_COLLECTIONS.groups), {
        name: group.name,
        type: group.type,
        ownerId: group.ownerId,
        memberIds: group.memberIds,
        inviteCode: group.inviteCode,
        humorStyle: group.humorStyle,
        createdAt: group.createdAt,
      });
      return { ...group, id: docRef.id };
    }

    mockGroups = [group, ...mockGroups];
    return group;
  },

  async joinGroupByInviteCode(inviteCode: string, userId: string): Promise<Group> {
    const normalizedCode = inviteCode.trim().toUpperCase();

    if (isFirebaseConfigured && firebaseDb) {
      const snapshot = await getDocs(
        query(collection(firebaseDb, FIRESTORE_COLLECTIONS.groups), where('inviteCode', '==', normalizedCode)),
      );
      const firstDoc = snapshot.docs[0];

      if (!firstDoc) {
        throw new Error('No group found for that invite code.');
      }

      await updateDoc(firstDoc.ref, {
        memberIds: arrayUnion(userId),
      });

      const group = mapGroupDoc(firstDoc.id, firstDoc.data());
      return {
        ...group,
        memberIds: Array.from(new Set([...group.memberIds, userId])),
      };
    }

    const group = mockGroups.find((item) => item.inviteCode === normalizedCode);
    if (!group) {
      throw new Error('No mock group found for that invite code. Try ROAST42 or SALAD.');
    }

    const updatedGroup = {
      ...group,
      memberIds: Array.from(new Set([...group.memberIds, userId])),
    };
    mockGroups = mockGroups.map((item) => (item.id === group.id ? updatedGroup : item));
    return updatedGroup;
  },
};
