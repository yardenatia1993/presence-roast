export function createId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export function createInviteCode(): string {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}
