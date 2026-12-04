'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useUi } from '@/lib/ui';

export default function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const { t } = useUi();
  const [pin, setPin] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const res = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setError(data.error || 'ভুল পিন, আবার চেষ্টা করুন');
        setLoading(false);
        return;
      }
      const next = params.get('next');
      router.replace(next && next.startsWith('/') ? next : '/');
    } catch {
      setError('কিছু একটা সমস্যা হয়েছে, আবার চেষ্টা করুন');
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit}>
      <div className="field">
        <label htmlFor="pin">{t('পিন (PIN)')}</label>
        <input
          id="pin"
          className="input"
          type="password"
          inputMode="numeric"
          autoComplete="current-password"
          placeholder="••••"
          value={pin}
          onChange={(e) => setPin(e.target.value)}
          autoFocus
          style={{ letterSpacing: '0.35em', fontSize: 17, textAlign: 'center' }}
        />
      </div>
      {error ? (
        <div className="error-box" style={{ marginTop: 12, marginBottom: 0 }}>
          {t(error)}
        </div>
      ) : null}
      <button
        type="submit"
        className="btn btn-primary"
        style={{ width: '100%', marginTop: 16 }}
        disabled={loading || pin.length === 0}
      >
        {loading ? t('অপেক্ষা করুন…') : t('ঢুকুন')}
      </button>
    </form>
  );
}
