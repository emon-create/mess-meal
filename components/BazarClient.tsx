'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { todayISO, formatDate, money } from '@/lib/shared';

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
  const [date, setDate] = useState(() => {
    const t = todayISO();
    return t.startsWith(month) ? t : `${month}-01`;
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
        setError(data.error || 'সেভ হয়নি');
        return;
      }
      setDescription('');
      setAmount('');
      router.refresh();
    } catch {
      setError('ইন্টারনেট সমস্যা — আবার চেষ্টা করুন');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm('এই খরচটি মুছে ফেলবে?')) return;
    const res = await fetch(`/api/expenses/${id}`, { method: 'DELETE' });
    if (res.ok) router.refresh();
    else setError('মুছে ফেলা যায়নি');
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="card-head">
          <h2>
            নতুন বাজার যোগ করো <span className="hint">Add expense</span>
          </h2>
        </div>
        <form className="card-pad form-grid" onSubmit={submit}>
          <div className="field">
            <label>তারিখ</label>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="field">
            <label>বিবরণ</label>
            <input
              className="input"
              placeholder="যেমন: চাল, ডাল, মাছ"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <div className="field">
            <label>কে বাজার করেছে</label>
            <select className="select" value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
              <option value="">— বেছে নাও —</option>
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>টাকার পরিমাণ (৳)</label>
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
                {busy ? '…' : 'যোগ'}
              </button>
            </div>
          </div>
        </form>
        {error ? (
          <div className="error-box" style={{ margin: '0 16px 16px' }}>
            {error}
          </div>
        ) : null}
      </section>

      <section className="card">
        <div className="card-head">
          <h2>
            বাজারের তালিকা <span className="hint">Expense list</span>
          </h2>
          <strong style={{ color: 'var(--brand-dark)' }}>{money(total)}</strong>
        </div>
        {rows.length === 0 ? (
          <div className="empty">এই মাসে এখনো কোনো বাজার খরচ যোগ করা হয়নি।</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>তারিখ</th>
                  <th>বিবরণ</th>
                  <th>কে করেছে</th>
                  <th className="num">টাকা</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="muted">{formatDate(r.date)}</td>
                    <td>{r.description || '—'}</td>
                    <td>{r.payerName || '—'}</td>
                    <td className="num" style={{ fontWeight: 600 }}>
                      {money(r.amount)}
                    </td>
                    <td style={{ textAlign: 'right' }}>
                      <button type="button" className="btn btn-sm btn-danger" onClick={() => remove(r.id)}>
                        মুছুন
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr>
                  <td colSpan={3}>মোট বাজার খরচ</td>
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
