import { localDay, periodLabel, presetPeriod, shiftDay } from './period';

describe('period', () => {
  it('localDay usa o dia local', () => {
    expect(localDay(new Date(2026, 0, 5, 23, 30))).toBe('2026-01-05');
  });

  it('shiftDay atravessa mês e ano', () => {
    expect(shiftDay('2026-03-01', -1)).toBe('2026-02-28');
    expect(shiftDay('2026-12-31', 1)).toBe('2027-01-01');
  });

  it('presetPeriod inclui hoje', () => {
    expect(presetPeriod('7d', '2026-12-17')).toEqual({ preset: '7d', from: '2026-12-11', to: '2026-12-17' });
    expect(presetPeriod('30d', '2026-12-17').from).toBe('2026-11-18');
  });

  it('periodLabel com um dia só', () => {
    expect(periodLabel('2026-12-17', '2026-12-17')).toMatch(/17/);
    expect(periodLabel('2026-11-18', '2026-12-17')).toContain('–');
  });
});
