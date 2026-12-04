'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { monthLabel } from '@/lib/shared';

type Member = { id: number; name: string };

export default function SettingsClient({ members, month }: { members: Member[]; month: string }) {
  const router = useRouter();
  const [draft, setDraft] = useState<Record<number, string>>(
    Object.fromEntries(members.map((m) => [m.id, m.name]))
  );
  const [newName, setNewName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function flash(text: string) {
    setMessage(text);
    setError('');
    setTimeout(() => setMessage(''), 2500);
  }

  async function addMember(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setBusy(true);
    const res = await fetch('/api/members', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    setBusy(false);
    if (res.ok) {
      setNewName('');
      flash('সদস্য যোগ হয়েছে');
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      setError(data.error || 'যোগ করা যায়নি');
    }
  }

  async function rename(id: number) {
    const name = (draft[id] || '').trim();
    if (!name) return;
    const res = await fetch(`/api/members/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name }),
    });
    if (res.ok) {
      flash('নাম বদলানো হয়েছে');
      router.refresh();
    } else setError('নাম বদলানো যায়নি');
  }

  async function removeMember(m: Member) {
    if (
      !confirm(
        `${m.name}-কে মুছে ফেলবে? তার সব মিল ও জমার তথ্যও মুছে যাবে। এটা ফেরানো যাবে না।`
      )
    )
      return;
    const res = await fetch(`/api/members/${m.id}`, { method: 'DELETE' });
    if (res.ok) {
      flash('সদস্য মুছে ফেলা হয়েছে');
      router.refresh();
    } else setError('মুছে ফেলা যায়নি');
  }

  async function restore(file: File) {
    if (!confirm('ব্যাকআপ ফাইল থেকে সব ডাটা বদলে যাবে। নিশ্চিত?')) return;
    try {
      const text = await file.text();
      const payload = JSON.parse(text);
      const res = await fetch('/api/backup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        flash('রিস্টোর সম্পন্ন হয়েছে');
        router.refresh();
      } else {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'রিস্টোর হয়নি');
      }
    } catch {
      setError('ফাইলটি পড়া যায়নি — সঠিক JSON ব্যাকআপ ফাইল দাও');
    }
  }

  async function reset(scope: 'month' | 'all') {
    const label = scope === 'month' ? `${monthLabel(month)} মাসের` : 'সব';
    if (!confirm(`${label} মিল, বাজার ও জমার তথ্য মুছে যাবে। নিশ্চিত?`)) return;
    const res = await fetch('/api/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope, month }),
    });
    if (res.ok) {
      flash('ডাটা ক্লিয়ার হয়েছে');
      router.refresh();
    } else setError('ক্লিয়ার করা যায়নি');
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    router.replace('/login');
  }

  return (
    <div className="stack">
      {message ? (
        <div
          className="card card-pad"
          style={{ background: 'var(--pos-soft)', borderColor: '#cdebd6', color: 'var(--pos)' }}
        >
          {message}
        </div>
      ) : null}
      {error ? <div className="error-box">{error}</div> : null}

      <section className="card">
        <div className="card-head">
          <h2>
            সদস্য তালিকা <span className="hint">Members</span>
          </h2>
          <span className="small muted">{members.length} জন</span>
        </div>
        <div>
          {members.map((m) => (
            <div
              key={m.id}
              className="member-row"
              style={{ gridTemplateColumns: '28px 1fr auto auto' }}
            >
              <span className="small muted">#{m.id}</span>
              <input
                className="input"
                value={draft[m.id] ?? m.name}
                onChange={(e) => setDraft({ ...draft, [m.id]: e.target.value })}
                onBlur={() => {
                  if ((draft[m.id] || '').trim() && draft[m.id] !== m.name) rename(m.id);
                }}
              />
              <button type="button" className="btn btn-sm" onClick={() => rename(m.id)}>
                সেভ
              </button>
              <button type="button" className="btn btn-sm btn-danger" onClick={() => removeMember(m)}>
                মুছুন
              </button>
            </div>
          ))}
          {members.length === 0 ? <div className="empty">এখনো কোনো সদস্য নেই।</div> : null}
        </div>
        <form className="card-pad" onSubmit={addMember} style={{ borderTop: '1px solid var(--line)' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder="নতুন সদস্যের নাম"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={busy || !newName.trim()}>
              যোগ করো
            </button>
          </div>
        </form>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>
            ব্যাকআপ ও রিস্টোর <span className="hint">Backup</span>
          </h2>
        </div>
        <div className="card-pad" style={{ display: 'grid', gap: 12 }}>
          <p className="small muted" style={{ margin: 0 }}>
            সব ডাটা ডাটাবেসে সেভ থাকে। তবু মাঝে মাঝে ব্যাকআপ নামিয়ে রাখলে নিরাপদ।
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a className="btn" href="/api/backup" download>
              ব্যাকআপ ডাউনলোড (JSON)
            </a>
            <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
              ব্যাকআপ থেকে রিস্টোর
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              style={{ display: 'none' }}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) restore(file);
                e.target.value = '';
              }}
            />
          </div>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>
            ডাটা ক্লিয়ার <span className="hint">Danger zone</span>
          </h2>
        </div>
        <div className="card-pad" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button type="button" className="btn btn-danger" onClick={() => reset('month')}>
            {monthLabel(month)} মাসের ডাটা মুছুন
          </button>
          <button type="button" className="btn btn-danger" onClick={() => reset('all')}>
            সব ডাটা মুছুন
          </button>
        </div>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>
            পিন ও লগআউট <span className="hint">Security</span>
          </h2>
        </div>
        <div className="card-pad" style={{ display: 'grid', gap: 10 }}>
          <p className="small muted" style={{ margin: 0 }}>
            সাইটে ঢোকার পিন Vercel-এর <code>APP_PIN</code> environment variable-এ থাকে। পিন বদলাতে
            Vercel → Settings → Environment Variables-এ গিয়ে <code>APP_PIN</code> বদলাও, তারপর
            Redeploy করো — তখন সবাইকে নতুন পিন দিয়ে আবার ঢুকতে হবে।
          </p>
          <div>
            <button type="button" className="btn" onClick={logout}>
              লগআউট
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
