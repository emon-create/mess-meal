'use client';

import { usePathname, useRouter } from 'next/navigation';
import { monthLabel, shiftMonth, currentMonth } from '@/lib/shared';
import { useUi } from '@/lib/ui';

export default function MonthBar({ month, months }: { month: string; months: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { lang, t } = useUi();
  const list = months.includes(month) ? months : [month, ...months];

  const go = (m: string) => router.push(`${pathname}?m=${m}`);

  return (
    <div className="monthbar">
      <button type="button" aria-label="previous month" onClick={() => go(shiftMonth(month, -1))}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <select value={month} onChange={(e) => go(e.target.value)} aria-label="month">
        {list.map((m) => (
          <option key={m} value={m}>
            {monthLabel(m, lang)}
          </option>
        ))}
      </select>
      <button type="button" aria-label="next month" onClick={() => go(shiftMonth(month, 1))}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {month !== currentMonth() ? (
        <button type="button" className="today-btn" onClick={() => go(currentMonth())}>
          {t('এই মাস')}
        </button>
      ) : null}
    </div>
  );
}
