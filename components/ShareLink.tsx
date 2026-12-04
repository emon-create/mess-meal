'use client';

import { useState } from 'react';
import { useUi } from '@/lib/ui';

export default function ShareLink({ path = '/public' }: { path?: string }) {
  const { t } = useUi();
  const [done, setDone] = useState(false);

  async function copy() {
    const url = `${window.location.origin}${path}`;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(url);
      } else {
        const el = document.createElement('textarea');
        el.value = url;
        el.style.position = 'fixed';
        el.style.opacity = '0';
        document.body.appendChild(el);
        el.select();
        document.execCommand('copy');
        document.body.removeChild(el);
      }
      setDone(true);
      setTimeout(() => setDone(false), 2000);
    } catch {
      setDone(false);
    }
  }

  return (
    <button type="button" className={done ? 'btn btn-sm btn-primary' : 'btn btn-sm'} onClick={copy}>
      {done ? t('লিংক কপি হয়েছে') : t('লিংক কপি')}
    </button>
  );
}
