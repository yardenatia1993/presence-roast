import { Group, Score, User } from '../types';

const now = new Date().toISOString();

export const MOCK_USERS: User[] = [
  {
    id: 'mock_user_1',
    displayName: 'Moshe',
    email: 'moshe@example.com',
    createdAt: now,
  },
  {
    id: 'mock_user_2',
    displayName: 'Shira',
    email: 'shira@example.com',
    createdAt: now,
  },
  {
    id: 'mock_user_3',
    displayName: 'Daniel',
    email: 'daniel@example.com',
    createdAt: now,
  },
];

export const DEFAULT_GROUPS: Group[] = [
  {
    id: 'mock_group_couple',
    name: 'Evening No-Scroll Pact',
    type: 'couple',
    ownerId: 'mock_user_1',
    memberIds: ['mock_user_1', 'mock_user_2'],
    inviteCode: 'ROAST42',
    humorStyle: 'funny',
    createdAt: now,
  },
  {
    id: 'mock_group_family',
    name: 'Friday Dinner Crew',
    type: 'family',
    ownerId: 'mock_user_1',
    memberIds: ['mock_user_1', 'mock_user_2', 'mock_user_3'],
    inviteCode: 'SALAD',
    humorStyle: 'mom-mode',
    createdAt: now,
  },
];

export const DEFAULT_SCORES: Score[] = [
  {
    userId: 'mock_user_1',
    groupId: 'mock_group_couple',
    cleanSeconds: 31 * 60,
    violations: 1,
    points: 86,
  },
  {
    userId: 'mock_user_2',
    groupId: 'mock_group_couple',
    cleanSeconds: 45 * 60,
    violations: 0,
    points: 112,
  },
  {
    userId: 'mock_user_1',
    groupId: 'mock_group_family',
    cleanSeconds: 22 * 60,
    violations: 2,
    points: 61,
  },
  {
    userId: 'mock_user_2',
    groupId: 'mock_group_family',
    cleanSeconds: 28 * 60,
    violations: 1,
    points: 74,
  },
  {
    userId: 'mock_user_3',
    groupId: 'mock_group_family',
    cleanSeconds: 40 * 60,
    violations: 0,
    points: 100,
  },
];
