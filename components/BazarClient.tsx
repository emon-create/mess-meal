'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { todayISO, formatDate, money } from '@/lib/shared';
import { useUi } from '@/lib/ui';

type Member = { id: number; name: string };
type Expense = {
  id: number;
  date: string;
  description: string;
  paidBy: number | null;
  payerName: string | null;
  amount: number;
};

export default function BazarClient({
  month,
  members,
  rows,
  total,
}: {
  month: string;
  members: Member[];
  rows: Expense[];
  total: number;
}) {
  const router = useRouter();
  const { lang, t } = useUi();
  const [date, setDate] = useState(() => {
    const today = todayISO();
    return today.startsWith(month) ? today : `${month}-01`;
  });
  const [description, setDescription] = useState('');
  const [paidBy, setPaidBy] = useState<string>('');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          date,
          description,
          paidBy: paidBy ? Number(paidBy) : null,
          amount: Number(amount),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
        return;
      }
      setDescription('');
      setAmount('');
      router.refresh();
    } catch {
      setError('কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm(`${t('মুছুন')}?`)) return;
    const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    if (res.ok) router.refresh();
    else setError('কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
  }

  return (
    <div className="stack">
      <section className="card lift rise">
        <div className="card-head">
          <h2>
            {t('নতুন বাজার যোগ করো')} <span className="hint">Add expense</span>
          </h2>
        </div>
        <form className="card-pad form-grid" onSubmit={submit}>
          <div className="field">
            <label>{t('তারিখ')}</label>
            <input
              className="input"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="field">
            <label>{t('বিবরণ')}</label>
            <input
              className="input"
              placeholder={t('যেমন: চাল, ডাল, মাছ')}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="field">
            <label>{t('কে বাজার করেছে')}</label>
            <select className="select" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
              <option value="">{t('— বেছে নাও —')}</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>{t('টাকার পরিমাণ')} (৳)</label>
            <div style={{ display: 'flex', gap: 8 }}>
              <input
                className="input"
                type="number"
                min="1"
                step="0.01"
                placeholder="0"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
              />
              <button className="btn btn-primary" type="submit" disabled={busy}>
                {busy ? '…' : t('যোগ')}
              </button>
            </div>
          </div>
        </form>
        {error ? (
          <div className="error-box" style={{ margin: '0 18px 18px' }}>
            {t(error)}
          </div>
        ) : null}
      </section>

      <section className="card lift rise" style={{ ['--d' as string]: 1 } as React.CSSProperties}>
        <div className="card-head">
          <h2>
            {t('বাজারের তালিকা')} <span className="hint">Expense list</span>
          </h2>
          <strong style={{ color: 'var(--brand)' }}>{money(total)}</strong>
        </div>
        {rows.length === 0 ? (
          <div className="empty">{t('এই মাসে এখনো কোনো বাজার খরচ যোগ করা হয়নি।')}</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>{t('তারিখ')}</th>
                  <th>{t('বিবরণ')}</th>
                  <th>{t('কে বাজার করেছে')}</th>
                  <th className="num">{t('টাকা')}</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="muted">{formatDate(r.date, lang)}</td>
                    <td>{r.description || '—'}</td>
                    <td>{r.payerName || '—'}</td>
                    <td className="num" style={{ fontWeight: 600 }}>
                      {money(r.amount)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button
                        type="button"
                        className="btn btn-sm btn-danger"
                        onClick={() => remove(r.id)}
                      >
                        {t('মুছুন')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3}>{t('মোট বাজার খরচ')}</td>
                  <td className="num">{money(total)}</td>
                  <td />
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
