'use client';

import { useRouter } from 'next/navigation';
import { useRef, useState } from 'react';
import { monthLabel } from '@/lib/shared';
import { useUi } from '@/lib/ui';

type Member = { id: number; name: string };

export default function SettingsClient({ members, month }: { members: Member[]; month: string }) {
  const router = useRouter();
  const { lang, t } = useUi();
  const [draft, setDraft] = useState<Record<number, string>>(
    Object.fromEntries(members.map((m) => [m.id, m.name]))
  );
  const [newName, setNewName] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  // ডাটা ক্লিয়ার অংশটা লুকানো থাকে — কোড দিলে খোলে
  const [lockOpen, setLockOpen] = useState(false);
  const [unlocked, setUnlocked] = useState(false);
  const [code, setCode] = useState('');
  const [codeErr, setCodeErr] = useState('');

  function flash(text: string) {
    setMessage(t(text));
    setError('');
    setTimeout(() => setMessage(''), 2500);
  }

  function fail(text: string) {
    setError(t(text));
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
      fail(data.error || 'কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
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
    } else fail('কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
  }

  async function removeMember(m: Member) {
    if (!confirm(`${t('মুছুন')}: ${m.name}?`)) return;
    const res = await fetch(`/api/members/${m.id}`, { method: 'DELETE' });
    if (res.ok) {
      flash('সদস্য মুছে ফেলা হয়েছে');
      router.refresh();
    } else fail('কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
  }

  async function restore(file: File) {
    if (!confirm(t('ব্যাকআপ থেকে রিস্টোর'))) return;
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
        fail(data.error || 'কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
      }
    } catch {
      fail('ফাইলটি পড়া যায়নি — সঠিক JSON ব্যাকআপ ফাইল দাও');
    }
  }

  async function reset(scope: 'month' | 'all') {
    const label = scope === 'month' ? monthLabel(month, lang) : t('সব ডাটা মুছুন');
    if (!confirm(`${label}?`)) return;
    const res = await fetch('/api/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope, month, code }),
    });
    if (res.ok) {
      flash('ডাটা ক্লিয়ার হয়েছে');
      router.refresh();
    } else {
      const data = await res.json().catch(() => ({}));
      fail(data.error || 'কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
    }
  }

  async function unlock(e: React.FormEvent) {
    e.preventDefault();
    const value = code.trim();
    if (!value) return;
    setBusy(true);
    const res = await fetch('/api/reset', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ scope: 'check', code: value }),
    });
    setBusy(false);
    if (res.ok) {
      setUnlocked(true);
      setCodeErr('');
    } else {
      setCodeErr(t('ভুল কোড, আবার চেষ্টা করুন'));
    }
  }

  function relock() {
    setUnlocked(false);
    setLockOpen(false);
    setCode('');
    setCodeErr('');
  }

  async function logout() {
    await fetch('/api/logout', { method: 'POST' });
    router.replace('/login');
  }

  return (
    <div className="stack">
      {message ? <div className="toast fade-in">{message}</div> : null}
      {error ? <div className="error-box">{error}</div> : null}

      <section className="card lift rise">
        <div className="card-head">
          <h2>
            {t('সদস্য তালিকা')} <span className="hint">Members</span>
          </h2>
          <span className="small muted">{members.length}</span>
        </div>
        <div>
          {members.map((m) => (
            <div key={m.id} className="member-row" style={{ gridTemplateColumns: '30px 1fr auto auto' }}>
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
                {t('সেভ')}
              </button>
              <button
                type="button"
                className="btn btn-sm btn-danger"
                onClick={() => removeMember(m)}
              >
                {t('মুছুন')}
              </button>
            </div>
          ))}
          {members.length === 0 ? <div className="empty">{t('এখনো কোনো সদস্য নেই।')}</div> : null}
        </div>
        <form className="card-pad" onSubmit={addMember} style={{ borderTop: '1px solid var(--line-soft)' }}>
          <div style={{ display: 'flex', gap: 8 }}>
            <input
              className="input"
              placeholder={t('নতুন সদস্যের নাম')}
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
            />
            <button className="btn btn-primary" type="submit" disabled={busy || !newName.trim()}>
              {t('যোগ করো')}
            </button>
          </div>
        </form>
      </section>

      <section className="card lift rise" style={{ ['--d' as string]: 1 } as React.CSSProperties}>
        <div className="card-head">
          <h2>
            {t('ব্যাকআপ ও রিস্টোর')} <span className="hint">Backup</span>
          </h2>
        </div>
        <div className="card-pad" style={{ display: 'grid', gap: 12 }}>
          <p className="small muted" style={{ margin: 0 }}>
            {t('সব ডাটা ডাটাবেসে সেভ থাকে। তবু মাঝে মাঝে ব্যাকআপ নামিয়ে রাখলে নিরাপদ।')}
          </p>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <a className="btn" href="/api/backup" download>
              {t('ব্যাকআপ ডাউনলোড (JSON)')}
            </a>
            <button type="button" className="btn" onClick={() => fileRef.current?.click()}>
              {t('ব্যাকআপ থেকে রিস্টোর')}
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

      {/* ডাটা ক্লিয়ার — সাধারণভাবে লুকানো, কোড (২২১১) দিলে খোলে */}
      {unlocked ? (
        <section className="card lift rise" style={{ ['--d' as string]: 2 } as React.CSSProperties}>
          <div className="card-head">
            <h2>
              {t('ডাটা ক্লিয়ার')} <span className="hint">Danger zone</span>
            </h2>
            <button type="button" className="btn btn-sm" onClick={relock}>
              {t('লক করুন')}
            </button>
          </div>
          <div className="card-pad" style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
            <button type="button" className="btn btn-danger" onClick={() => reset('month')}>
              {monthLabel(month, lang)} · {t('ডাটা ক্লিয়ার')}
            </button>
            <button type="button" className="btn btn-danger" onClick={() => reset('all')}>
              {t('সব ডাটা মুছুন')}
            </button>
          </div>
        </section>
      ) : (
        <div className="lock-zone">
          {lockOpen ? (
            <form className="lock-panel fade-in" onSubmit={unlock}>
              <input
                className="input lock-input"
                type="password"
                inputMode="numeric"
                autoComplete="off"
                placeholder={t('কোড')}
                value={code}
                onChange={(e) => {
                  setCode(e.target.value);
                  setCodeErr('');
                }}
                aria-label={t('কোড')}
                autoFocus
              />
              <button type="submit" className="btn btn-sm btn-primary" disabled={busy || !code.trim()}>
                {t('খুলুন')}
              </button>
              {codeErr ? <span className="lock-err">{codeErr}</span> : null}
            </form>
          ) : (
            <button
              type="button"
              className="lock-btn"
              onClick={() => setLockOpen(true)}
              aria-label={t('ডাটা ক্লিয়ার')}
              title={t('ডাটা ক্লিয়ার')}
            >
              <svg
                width="15"
                height="15"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="4.5" y="10.5" width="15" height="9.5" rx="2.5" />
                <path d="M8 10.5V8a4 4 0 0 1 8 0v2.5" />
              </svg>
            </button>
          )}
        </div>
      )}

      <section className="card lift rise" style={{ ['--d' as string]: 3 } as React.CSSProperties}>
        <div className="card-pad">
          <button type="button" className="btn" onClick={logout}>
            {t('লগআউট')}
          </button>
        </div>
      </section>
    </div>
  );
}
