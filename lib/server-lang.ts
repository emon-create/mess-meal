import { cookies } from 'next/headers';
import type { Lang } from './dict';

export function getLang(): Lang {
  const value = cookies().get('lang')?.value;
  return value === 'en' ? 'en' : 'bn';
}

export function getTheme(): 'light' | 'dark' {
  const value = cookies().get('theme')?.value;
  if (value === 'light' || value === 'dark') return value;
  return 'dark';
}
