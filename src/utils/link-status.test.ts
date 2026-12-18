import { fromDateTimeLocal, linkState, toDateTimeLocal } from './link-status';

describe('link-status', () => {
  const now = Date.parse('2026-12-17T12:00:00Z');

  it('estado do link', () => {
    expect(linkState({ status: 'active', expiresAt: null }, now)).toBe('active');
    expect(linkState({ status: 'active', expiresAt: '2026-12-17T11:00:00Z' }, now)).toBe('expired');
    expect(linkState({ status: 'active', expiresAt: '2026-12-18T11:00:00Z' }, now)).toBe('active');
    expect(linkState({ status: 'blocked', expiresAt: '2026-12-17T11:00:00Z' }, now)).toBe('blocked');
  });

  it('datetime-local ida e volta', () => {
    const iso = '2026-12-31T23:59:00.000Z';
    expect(fromDateTimeLocal(toDateTimeLocal(iso))).toBe(iso);
    expect(fromDateTimeLocal('')).toBeNull();
    expect(toDateTimeLocal(null)).toBe('');
  });
});
