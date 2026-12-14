/**
 * Sign-out confirmation (AC-01.2.2). Signing out deletes the outbox and the queue of unsent focus
 * sessions, so the listener is told how many changes would be lost. Returns null when nothing is
 * pending, in which case the app signs out at once.
 */
export function unsyncedWarning(tagChanges: number, focusSessions: number): string | null {
  const parts: string[] = [];
  if (tagChanges > 0) parts.push(`${tagChanges} tag ${tagChanges === 1 ? 'change' : 'changes'}`);
  if (focusSessions > 0) parts.push(`${focusSessions} focus ${focusSessions === 1 ? 'session' : 'sessions'}`);
  if (parts.length === 0) return null;
  return `${parts.join(' and ')} not synced yet will be lost. Connect to the internet to keep them.`;
}
