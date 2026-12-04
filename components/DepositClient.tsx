'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { todayISO, formatDate, money } from '@/lib/shared';

type Member = { id: number; name: string };
type Deposit = { id: number; date: string; memberId: number; memberName: string; amount: number };

export default function DepositClient({
  month,
  members,
  rows,
  total,
}: {
  month: string;
  members: Member[];
  rows: Deposit[];
  total: number;
}) {
  const router = useRouter();
  const [date, setDate] = useState(() => {
    const t = todayISO();
    return t.startsWith(month) ? t : `${month}-01`;
  });
  const [memberId, setMemberId] = useState<string>(members[0] ? String(members[0].id) : '');
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await fetch('/api/deposits', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, memberId: Number(memberId), amount: Number(amount) }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'সেভ হয়নি');
        return;
      }
      setAmount('');
      router.refresh();
    } catch {
      setError('ইন্টারনেট সমস্যা — আবার চেষ্টা করুন');
    } finally {
      setBusy(false);
    }
  }

  async function remove(id: number) {
    if (!confirm('এই জমাটি মুছে ফেলবে?')) return;
    const res = await fetch(`/api/deposits/${id}`, { method: 'DELETE' });
    if (res.ok) router.refresh();
    else setError('মুছে ফেলা যায়নি');
  }

  return (
    <div className="stack">
      <section className="card">
        <div className="card-head">
          <h2>
            নতুন জমা <span className="hint">Add deposit</span>
          </h2>
        </div>
        <form className="card-pad form-grid" onSubmit={submit}>
          <div className="field">
            <label>তারিখ</label>
            <input className="input" type="date" value={date} onChange={(e) => setDate(e.target.value)} required />
          </div>
          <div className="field">
            <label>সদস্য</label>
            <select className="select" value={memberId} onChange={(e) => setMemberId(e.target.value)} required>
              {members.length === 0 ? <option value="">সদস্য নেই</option> : null}
              {members.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.name}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label>টাকার পরিমাণ (৳)</label>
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
          </div>
          <div className="field">
            <label>&nbsp;</label>
            <button className="btn btn-primary" type="submit" disabled={busy || !memberId}>
              {busy ? '…' : 'জমা যোগ করো'}
            </button>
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
            জমার তালিকা <span className="hint">Deposit list</span>
          </h2>
          <strong style={{ color: 'var(--brand-dark)' }}>{money(total)}</strong>
        </div>
        {rows.length === 0 ? (
          <div className="empty">এই মাসে কোনো জমা নেই।</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>তারিখ</th>
                  <th>সদস্য</th>
                  <th className="num">টাকা</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.id}>
                    <td className="muted">{formatDate(r.date)}</td>
                    <td style={{ fontWeight: 600 }}>{r.memberName}</td>
                    <td className="num">{money(r.amount)}</td>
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
                  <td colSpan={2}>মোট জমা</td>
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
