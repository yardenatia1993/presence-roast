export type TimestampString = string;

export type GroupType = 'couple' | 'family' | 'friends';

export type HumorStyle = 'gentle' | 'funny' | 'savage' | 'army' | 'mom-mode';

export type SessionStatus = 'ACTIVE' | 'ENDED' | 'BROKEN';

export interface User {
  id: string;
  displayName: string;
  email: string;
  createdAt: TimestampString;
}

export interface Group {
  id: string;
  name: string;
  type: GroupType;
  ownerId: string;
  memberIds: string[];
  inviteCode: string;
  humorStyle: HumorStyle;
  createdAt: TimestampString;
}

export interface ForbiddenApp {
  id: string;
  displayName: string;
  packageName: string;
}

export interface Session {
  id: string;
  groupId: string;
  startedBy: string;
  startedAt: TimestampString;
  endedAt: TimestampString | null;
  status: SessionStatus;
  forbiddenApps: ForbiddenApp[];
  participants: string[];
}

export interface RoastEvent {
  id: string;
  sessionId: string;
  groupId: string;
  offenderUserId: string;
  offenderName: string;
  appName: string;
  message: string;
  createdAt: TimestampString;
}

export interface Score {
  userId: string;
  groupId: string;
  cleanSeconds: number;
  violations: number;
  points: number;
}

export interface GenerateRoastInput {
  offenderName: string;
  partnerName: string;
  appName: string;
  groupType: GroupType;
  humorStyle: HumorStyle;
}

export interface PermissionStatusInfo {
  key: string;
  label: string;
  status: 'ready' | 'missing' | 'planned' | 'unknown';
  detail: string;
}
