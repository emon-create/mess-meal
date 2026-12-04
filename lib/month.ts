import type { Lang } from './dict';

export const BN_MONTHS = [
  'জানুয়ারি',
  'ফেব্রুয়ারি',
  'মার্চ',
  'এপ্রিল',
  'মে',
  'জুন',
  'জুলাই',
  'আগস্ট',
  'সেপ্টেম্বর',
  'অক্টোবর',
  'নভেম্বর',
  'ডিসেম্বর',
];

export const EN_MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const BN_WEEKDAYS = ['রবি', 'সোম', 'মঙ্গল', 'বুধ', 'বৃহঃ', 'শুক্র', 'শনি'];
export const EN_WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function isValidMonth(month: string | undefined | null): month is string {
  return !!month && /^\d{4}-(0[1-9]|1[0-2])$/.test(month);
}

export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
}

export function todayISO(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
}

export function monthStart(month: string): string {
  return `${month}-01`;
}

export function nextMonthStart(month: string): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-01`;
}

export function shiftMonth(month: string, delta: number): string {
  const [y, m] = month.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function monthLabel(month: string, lang: Lang = 'bn'): string {
  if (!isValidMonth(month)) return month;
  const [y, m] = month.split('-').map(Number);
  const names = lang === 'en' ? EN_MONTHS : BN_MONTHS;
  return `${names[m - 1]} ${y}`;
}

export function daysInMonth(month: string): string[] {
  const [y, m] = month.split('-').map(Number);
  const total = new Date(y, m, 0).getDate();
  return Array.from({ length: total }, (_, i) => `${month}-${String(i + 1).padStart(2, '0')}`);
}

export function dayNumber(date: string): string {
  return String(Number(date.slice(8, 10)));
}

export function weekdayOf(date: string, lang: Lang = 'bn'): string {
  const [y, m, d] = date.split('-').map(Number);
  const names = lang === 'en' ? EN_WEEKDAYS : BN_WEEKDAYS;
  return names[new Date(y, m - 1, d).getDay()];
}

export function formatDate(date: string, lang: Lang = 'bn'): string {
  const [y, m, d] = date.split('-').map(Number);
  const names = lang === 'en' ? EN_MONTHS : BN_MONTHS;
  return lang === 'en'
    ? `${d} ${names[m - 1]}, ${y}`
    : `${String(d).padStart(2, '0')} ${names[m - 1]}, ${y}`;
}
