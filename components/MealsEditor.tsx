'use client';

import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import {
  daysInMonth,
  dayNumber,
  weekdayOf,
  formatDate,
  todayISO,
  num,
  money,
} from '@/lib/shared';
import { useUi } from '@/lib/ui';

type Cell = { lunch: number; dinner: number };
type Member = { id: number; name: string };

function clamp(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(20, Math.round(n * 2) / 2));
}

function Stepper({
  value,
  onChange,
  label,
}: {
  value: number;
  onChange: (next: number) => void;
  label: string;
}) {
  return (
    <div className="stepper">
      <button type="button" onClick={() => onChange(value - 1)} aria-label={`${label} -1`}>
        −
      </button>
      <input
        type="number"
        step="0.5"
        min="0"
        max="20"
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        aria-label={label}
      />
      <button type="button" onClick={() => onChange(value + 1)} aria-label={`${label} +1`}>
        +
      </button>
    </div>
  );
}

export default function MealsEditor({
  month,
  members,
  initial,
  totalBazar,
}: {
  month: string;
  members: Member[];
  initial: Record<string, Cell>;
  totalBazar: number;
}) {
  const { lang, t } = useUi();
  const [cells, setCells] = useState<Record<string, Cell>>(initial);
  const [view, setView] = useState<'month' | 'day'>('month');
  const [day, setDay] = useState(() => {
    const today = todayISO();
    return today.startsWith(month) ? today : `${month}-01`;
  });
  const [pending, setPending] = useState(0);
  const [error, setError] = useState('');
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches) {
      setView('day');
    }
  }, []);

  const dates = useMemo(() => daysInMonth(month), [month]);

  const get = (date: string, id: number): Cell => cells[`${date}:${id}`] || { lunch: 0, dinner: 0 };

  async function save(date: string, id: number, cell: Cell) {
    setPending((p) => p + 1);
    try {
      const res = await fetch('/api/meals', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, memberId: id, lunch: cell.lunch, dinner: cell.dinner }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'সেভ হচ্ছে…');
      } else {
        setError('');
      }
    } catch {
      setError('কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
    } finally {
      setPending((p) => p - 1);
    }
  }

  function setCell(date: string, id: number, patch: Partial<Cell>) {
    const key = `${date}:${id}`;
    const current = get(date, id);
    const next: Cell = {
      lunch: clamp(patch.lunch ?? current.lunch),
      dinner: clamp(patch.dinner ?? current.dinner),
    };
    setCells((prev) => ({ ...prev, [key]: next }));
    if (timers.current[key]) clearTimeout(timers.current[key]);
    timers.current[key] = setTimeout(() => save(date, id, next), 450);
  }

  function fillDay(date: string, field: keyof Cell, value: number) {
    members.forEach((m) => setCell(date, m.id, { [field]: value } as Partial<Cell>));
  }

  const totals = useMemo(() => {
    const map: Record<number, number> = {};
    let grand = 0;
    for (const d of dates) {
      for (const m of members) {
        const c = cells[`${d}:${m.id}`];
        if (!c) continue;
        const total = (c.lunch || 0) + (c.dinner || 0);
        map[m.id] = (map[m.id] || 0) + total;
        grand += total;
      }
    }
    return { map, grand };
  }, [cells, dates, members]);

  const rate = totals.grand > 0 ? totalBazar / totals.grand : 0;

  return (
    <section className="card lift rise">
      <div className="card-head" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="seg">
          <button className={view === 'day' ? 'on' : ''} onClick={() => setView('day')} type="button">
            {t('দিন হিসাবে')}
          </button>
          <button
            className={view === 'month' ? 'on' : ''}
            onClick={() => setView('month')}
            type="button"
          >
            {t('মাসের টেবিল')}
          </button>
        </div>
        <span className="small muted">
          {pending > 0 ? (
            t('সেভ হচ্ছে…')
          ) : error ? (
            <span style={{ color: 'var(--neg)' }}>{t(error)}</span>
          ) : (
            t('সব সেভ আছে')
          )}
        </span>
      </div>

      {members.length === 0 ? (
        <div className="empty">{t('আগে সেটিংস থেকে সদস্য যোগ করুন।')}</div>
      ) : view === 'day' ? (
        <>
          <div className="day-strip">
            {dates.map((d) => {
              const active = d === day;
              const count = members.reduce(
                (sum, m) =>
                  sum + (cells[`${d}:${m.id}`]?.lunch || 0) + (cells[`${d}:${m.id}`]?.dinner || 0),
                0
              );
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  className={`day-chip ${active ? 'active' : ''}`}
                >
                  <span className="wd">{weekdayOf(d, lang)}</span>
                  <span className="dd">{dayNumber(d)}</span>
                  <span className="ct">{count ? num(count) : '—'}</span>
                </button>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap',
              padding: '14px 18px 4px',
            }}
          >
            <div style={{ fontWeight: 700 }}>{formatDate(day, lang)}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'lunch', 1)}>
                {t('সবাই দুপুর ১')}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'dinner', 1)}>
                {t('সবাই রাত ১')}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'lunch', 0)}>
                {t('দুপুর ০')}
              </button>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'dinner', 0)}>
                {t('রাত ০')}
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto auto',
              gap: 8,
              padding: '4px 18px 8px',
              fontSize: 11,
              color: 'var(--muted)',
              fontWeight: 600,
              letterSpacing: '0.03em',
            }}
          >
            <span>{t('সদস্য')}</span>
            <span style={{ textAlign: 'center', width: 106 }}>{t('দুপুর')}</span>
            <span style={{ textAlign: 'center', width: 106 }}>{t('রাত')}</span>
          </div>

          {members.map((m) => {
            const cell = get(day, m.id);
            return (
              <div className="member-row" key={m.id}>
                <span className="member-name">{m.name}</span>
                <Stepper
                  value={cell.lunch}
                  onChange={(v) => setCell(day, m.id, { lunch: v })}
                  label={`${m.name} ${t('দুপুর')}`}
                />
                <Stepper
                  value={cell.dinner}
                  onChange={(v) => setCell(day, m.id, { dinner: v })}
                  label={`${m.name} ${t('রাত')}`}
                />
              </div>
            );
          })}

          <div className="card-pad small muted" style={{ borderTop: '1px solid var(--line-soft)' }}>
            {t('এই মাসে এখন পর্যন্ত মোট মিল')}{' '}
            <strong style={{ color: 'var(--ink)' }}>{num(totals.grand)}</strong> · {t('মিল রেট')}{' '}
            <strong style={{ color: 'var(--brand)' }}>{money(rate)}</strong>
          </div>
        </>
      ) : (
        <div className="table-wrap" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th
                  style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--surface-2)' }}
                >
                  {t('তারিখ')}
                </th>
                {members.map((m) => (
                  <th key={m.id} colSpan={2} style={{ textAlign: 'center' }}>
                    {m.name}
                  </th>
                ))}
                <th className="num">{t('মোট')}</th>
              </tr>
              <tr>
                <th
                  style={{ position: 'sticky', left: 0, zIndex: 2, background: 'var(--surface-2)' }}
                />
                {members.map((m) => (
                  <Fragment key={m.id}>
                    <th className="num" style={{ fontWeight: 500 }}>
                      {t('দুপুর')}
                    </th>
                    <th className="num" style={{ fontWeight: 500 }}>
                      {t('রাত')}
                    </th>
                  </Fragment>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {dates.map((d) => {
                const rowTotal = members.reduce(
                  (sum, m) => sum + get(d, m.id).lunch + get(d, m.id).dinner,
                  0
                );
                return (
                  <tr key={d}>
                    <td
                      style={{
                        position: 'sticky',
                        left: 0,
                        background: d === day ? 'var(--brand-soft)' : 'var(--surface)',
                        fontWeight: 600,
                      }}
                    >
                      <button
                        type="button"
                        onClick={() => {
                          setDay(d);
                          setView('day');
                        }}
                        style={{
                          border: 0,
                          background: 'transparent',
                          cursor: 'pointer',
                          padding: 0,
                          fontWeight: 600,
                          color: 'inherit',
                        }}
                      >
                        {dayNumber(d)} {weekdayOf(d, lang)}
                      </button>
                    </td>
                    {members.map((m) => {
                      const cell = get(d, m.id);
                      return (
                        <Fragment key={m.id}>
                          <td className="num">
                            <input
                              className={`cell-input ${cell.lunch ? 'filled' : ''}`}
                              type="number"
                              step="0.5"
                              min="0"
                              max="20"
                              value={cell.lunch}
                              onChange={(e) => setCell(d, m.id, { lunch: Number(e.target.value) })}
                              aria-label={`${m.name} ${d} ${t('দুপুর')}`}
                            />
                          </td>
                          <td className="num">
                            <input
                              className={`cell-input ${cell.dinner ? 'filled' : ''}`}
                              type="number"
                              step="0.5"
                              min="0"
                              max="20"
                              value={cell.dinner}
                              onChange={(e) => setCell(d, m.id, { dinner: Number(e.target.value) })}
                              aria-label={`${m.name} ${d} ${t('রাত')}`}
                            />
                          </td>
                        </Fragment>
                      );
                    })}
                    <td className="num muted">{rowTotal ? num(rowTotal) : '—'}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot>
              <tr>
                <td>{t('মোট')}</td>
                {members.map((m) => (
                  <td key={m.id} className="num" colSpan={2} style={{ textAlign: 'center' }}>
                    {num(totals.map[m.id] || 0)}
                  </td>
                ))}
                <td className="num">{num(totals.grand)}</td>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </section>
  );
}
