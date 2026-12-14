import { unsyncedWarning } from '../signOut';

describe('unsyncedWarning (AC-01.2.2)', () => {
  it('returns null when nothing is pending', () => {
    expect(unsyncedWarning(0, 0)).toBeNull();
  });

  it('counts tag changes with singular and plural', () => {
    expect(unsyncedWarning(1, 0)).toBe(
      '1 tag change not synced yet will be lost. Connect to the internet to keep them.',
    );
    expect(unsyncedWarning(3, 0)).toContain('3 tag changes');
  });

  it('counts focus sessions', () => {
    expect(unsyncedWarning(0, 2)).toContain('2 focus sessions');
  });

  it('names both kinds of changes', () => {
    expect(unsyncedWarning(2, 1)).toContain('2 tag changes and 1 focus session');
  });
});
