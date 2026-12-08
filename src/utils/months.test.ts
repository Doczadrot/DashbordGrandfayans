import { describe, it, expect } from 'vitest';
import { MONTHS_RU, parseMonthToDate, compareMonthStrings, formatMonthYear } from './months';

describe('months', () => {
  it('содержит 12 месяцев', () => expect(MONTHS_RU).toHaveLength(12));
  it('parseMonthToDate разбирает «Январь 2026»', () => {
    expect(parseMonthToDate('Январь 2026').getFullYear()).toBe(2026);
    expect(parseMonthToDate('Декабрь 2025').getMonth()).toBe(11);
  });
  it('parseMonthToDate: мусор -> epoch', () => {
    expect(parseMonthToDate('Blah 2026').getTime()).toBe(new Date(0).getTime());
    expect(parseMonthToDate('Март').getTime()).toBe(new Date(0).getTime());
  });
  it('compareMonthStrings сортирует по годам и месяцам', () => {
    const arr = ['Февраль 2026', 'Январь 2026', 'Декабрь 2025'];
    expect([...arr].sort(compareMonthStrings)).toEqual(['Декабрь 2025', 'Январь 2026', 'Февраль 2026']);
  });
  it('formatMonthYear', () => {
    expect(formatMonthYear(1, 2026)).toBe('Январь 2026');
    expect(formatMonthYear(12, '2025')).toBe('Декабрь 2025');
  });
});
