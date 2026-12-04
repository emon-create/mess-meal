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
  monthLabel,
} from '@/lib/shared';

type Cell = { lunch: number; dinner: number };
type Member = { id: number; name: string };

function clamp(n: number): number {
  if (!Number.isFinite(n)) return 0;
  return Math.max(0, Math.min(20, Math.round(n * 2) / 2));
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
  const [cells, setCells] = useState<Record<string, Cell>>(initial);
  const [view, setView] = useState<'month' | 'day'>('month');
  const [day, setDay] = useState(() => {
    const t = todayISO();
    return t.startsWith(month) ? t : `${month}-01`;
  });
  const [pending, setPending] = useState(0);
  const [error, setError] = useState('');
  const timers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => {
    if (typeof window !== 'undefined' && window.matchMedia('(max-width: 680px)').matches) {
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
        setError(data.error || 'সেভ হয়নি');
      } else {
        setError('');
      }
    } catch {
      setError('ইন্টারনেট সমস্যা — সেভ হয়নি, আবার চেষ্টা করুন');
    } finally {
      setPending((p) => p - 1);
    }
  }

  function setCell(date: string, id: number, patch: Partial<Cell>) {
    const k = `${date}:${id}`;
    const current = get(date, id);
    const next: Cell = {
      lunch: clamp(patch.lunch ?? current.lunch),
      dinner: clamp(patch.dinner ?? current.dinner),
    };
    setCells((prev) => ({ ...prev, [k]: next }));
    if (timers.current[k]) clearTimeout(timers.current[k]);
    timers.current[k] = setTimeout(() => save(date, id, next), 450);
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
        const t = (c.lunch || 0) + (c.dinner || 0);
        map[m.id] = (map[m.id] || 0) + t;
        grand += t;
      }
    }
    return { map, grand };
  }, [cells, dates, members]);

  const rate = totals.grand > 0 ? totalBazar / totals.grand : 0;

  return (
    <section className="card">
      <div className="card-head" style={{ flexWrap: 'wrap', gap: 10 }}>
        <div className="seg">
          <button className={view === 'day' ? 'on' : ''} onClick={() => setView('day')} type="button">
            দিন হিসাবে
          </button>
          <button className={view === 'month' ? 'on' : ''} onClick={() => setView('month')} type="button">
            মাসের টেবিল
          </button>
        </div>
        <span className="small muted">
          {pending > 0 ? 'সেভ হচ্ছে…' : error ? <span style={{ color: 'var(--neg)' }}>{error}</span> : 'সব সেভ আছে'}
        </span>
      </div>

      {members.length === 0 ? (
        <div className="empty">আগে সেটিংস থেকে সদস্য যোগ করুন।</div>
      ) : view === 'day' ? (
        <>
          <div
            style={{
              display: 'flex',
              gap: 6,
              overflowX: 'auto',
              padding: '10px 12px',
              borderBottom: '1px solid var(--line)',
            }}
          >
            {dates.map((d) => {
              const active = d === day;
              const c = members.reduce(
                (s, m) => s + (cells[`${d}:${m.id}`]?.lunch || 0) + (cells[`${d}:${m.id}`]?.dinner || 0),
                0
              );
              return (
                <button
                  key={d}
                  type="button"
                  onClick={() => setDay(d)}
                  style={{
                    flex: '0 0 auto',
                    width: 50,
                    border: `1px solid ${active ? 'var(--brand)' : 'var(--line)'}`,
                    background: active ? 'var(--brand)' : c > 0 ? 'var(--brand-soft)' : '#fff',
                    color: active ? '#fff' : 'var(--ink)',
                    borderRadius: 12,
                    padding: '6px 0',
                    cursor: 'pointer',
                    lineHeight: 1.15,
                  }}
                >
                  <span style={{ display: 'block', fontSize: 10, opacity: 0.8 }}>{weekdayOf(d)}</span>
                  <span style={{ display: 'block', fontSize: 15, fontWeight: 700 }}>{dayNumber(d)}</span>
                  <span style={{ display: 'block', fontSize: 10, opacity: 0.75 }}>{c ? num(c) : '—'}</span>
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
              padding: '12px 16px 4px',
            }}
          >
            <div style={{ fontWeight: 600 }}>{formatDate(day)}</div>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'lunch', 1)}>
                সবাই দুপুর ১
              </button>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'dinner', 1)}>
                সবাই রাত ১
              </button>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'lunch', 0)}>
                দুপুর ০
              </button>
              <button type="button" className="btn btn-sm" onClick={() => fillDay(day, 'dinner', 0)}>
                রাত ০
              </button>
            </div>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto auto',
              gap: 8,
              padding: '4px 16px 8px',
              fontSize: 11,
              color: 'var(--muted)',
              fontWeight: 600,
            }}
          >
            <span>সদস্য</span>
            <span style={{ textAlign: 'center', width: 108 }}>দুপুর</span>
            <span style={{ textAlign: 'center', width: 108 }}>রাত</span>
          </div>

          {members.map((m) => {
            const c = get(day, m.id);
            return (
              <div className="member-row" key={m.id}>
                <span className="member-name">{m.name}</span>
                <div className={`stepper ${c.lunch ? 'saved' : ''}`}>
                  <button type="button" onClick={() => setCell(day, m.id, { lunch: c.lunch - 1 })}>
                    −
                  </button>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="20"
                    value={c.lunch}
                    onChange={(e) => setCell(day, m.id, { lunch: Number(e.target.value) })}
                    aria-label={`${m.name} দুপুর`}
                  />
                  <button type="button" onClick={() => setCell(day, m.id, { lunch: c.lunch + 1 })}>
                    +
                  </button>
                </div>
                <div className={`stepper ${c.dinner ? 'saved' : ''}`}>
                  <button type="button" onClick={() => setCell(day, m.id, { dinner: c.dinner - 1 })}>
                    −
                  </button>
                  <input
                    type="number"
                    step="0.5"
                    min="0"
                    max="20"
                    value={c.dinner}
                    onChange={(e) => setCell(day, m.id, { dinner: Number(e.target.value) })}
                    aria-label={`${m.name} রাত`}
                  />
                  <button type="button" onClick={() => setCell(day, m.id, { dinner: c.dinner + 1 })}>
                    +
                  </button>
                </div>
              </div>
            );
          })}

          <div className="card-pad small muted" style={{ borderTop: '1px solid var(--line)' }}>
            এই মাসে এখন পর্যন্ত মোট মিল <strong>{num(totals.grand)}</strong> · মিল রেট{' '}
            <strong>{money(rate)}</strong>
          </div>
        </>
      ) : (
        <div className="table-wrap" style={{ maxHeight: '70vh', overflowY: 'auto' }}>
          <table>
            <thead>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 2, background: '#fafbfc' }}>তারিখ</th>
                {members.map((m) => (
                  <th key={m.id} colSpan={2} style={{ textAlign: 'center' }}>
                    {m.name}
                  </th>
                ))}
                <th className="num">মোট</th>
              </tr>
              <tr>
                <th style={{ position: 'sticky', left: 0, zIndex: 2, background: '#fafbfc' }} />
                {members.map((m) => (
                  <Fragment key={m.id}>
                    <th className="num" style={{ fontWeight: 500 }}>
                      দুপুর
                    </th>
                    <th className="num" style={{ fontWeight: 500 }}>
                      রাত
                    </th>
                  </Fragment>
                ))}
                <th />
              </tr>
            </thead>
            <tbody>
              {dates.map((d) => {
                const rowTotal = members.reduce(
                  (s, m) => s + get(d, m.id).lunch + get(d, m.id).dinner,
                  0
                );
                return (
                  <tr key={d}>
                    <td
                      style={{
                        position: 'sticky',
                        left: 0,
                        background: d === day ? 'var(--brand-soft)' : '#fff',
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
                        {dayNumber(d)} {weekdayOf(d)}
                      </button>
                    </td>
                    {members.map((m) => {
                      const c = get(d, m.id);
                      return (
                        <Fragment key={m.id}>
                          <td key={`${d}-${m.id}-l`} className="num">
                            <input
                              className={`cell-input ${c.lunch ? 'filled' : ''}`}
                              type="number"
                              step="0.5"
                              min="0"
                              max="20"
                              value={c.lunch}
                              onChange={(e) => setCell(d, m.id, { lunch: Number(e.target.value) })}
                              aria-label={`${m.name} ${d} দুপুর`}
                            />
                          </td>
                          <td key={`${d}-${m.id}-d`} className="num">
                            <input
                              className={`cell-input ${c.dinner ? 'filled' : ''}`}
                              type="number"
                              step="0.5"
                              min="0"
                              max="20"
                              value={c.dinner}
                              onChange={(e) => setCell(d, m.id, { dinner: Number(e.target.value) })}
                              aria-label={`${m.name} ${d} রাত`}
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
                <td>মোট</td>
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


