'use client';

import { usePathname, useRouter } from 'next/navigation';
import { monthLabel, shiftMonth, currentMonth } from '@/lib/shared';

export default function MonthBar({ month, months }: { month: string; months: string[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const list = months.includes(month) ? months : [month, ...months];

  const go = (m: string) => router.push(`${pathname}?m=${m}`);

  return (
    <div className="monthbar">
      <button type="button" aria-label="আগের মাস" onClick={() => go(shiftMonth(month, -1))}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M15 5l-7 7 7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      <select value={month} onChange={(e) => go(e.target.value)} aria-label="মাস নির্বাচন">
        {list.map((m) => (
          <option key={m} value={m}>
            {monthLabel(m)}
          </option>
        ))}
      </select>
      <button type="button" aria-label="পরের মাস" onClick={() => go(shiftMonth(month, 1))}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
          <path d="M9 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>
      {month !== currentMonth() ? (
        <button type="button" className="btn btn-sm" onClick={() => go(currentMonth())}>
          এই মাস
        </button>
      ) : null}
    </div>
  );
}
