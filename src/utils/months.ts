export const MONTHS_RU = [
  'Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь',
  'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь',
];

/** «Январь 2026» -> Date для сортировки; некорректный вход -> epoch. */
export function parseMonthToDate(monthStr: string): Date {
  const [monthName, year] = monthStr.split(' ');
  const monthIndex = MONTHS_RU.indexOf(monthName);
  if (monthIndex === -1 || !year) {
    return new Date(0);
  }
  return new Date(parseInt(year, 10), monthIndex, 1);
}

/** Компаратор для строк «Месяц Год». */
export function compareMonthStrings(a: string, b: string): number {
  return parseMonthToDate(a).getTime() - parseMonthToDate(b).getTime();
}

/** Номер месяца 1-12 + год -> «Месяц Год». */
export function formatMonthYear(month1to12: number, year: number | string): string {
  return `${MONTHS_RU[month1to12 - 1]} ${year}`;
}
