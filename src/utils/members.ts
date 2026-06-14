import { MOCK_USERS } from '../constants/mockData';

export function getDisplayName(userId: string): string {
  return MOCK_USERS.find((user) => user.id === userId)?.displayName ?? 'Someone';
}

export function getPartnerName(memberIds: string[], offenderUserId: string): string {
  const partnerId = memberIds.find((memberId) => memberId !== offenderUserId);
  return partnerId ? getDisplayName(partnerId) : 'the room';
}
