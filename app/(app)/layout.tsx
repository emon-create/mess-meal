import { Suspense } from 'react';
import Link from 'next/link';
import { TopNav, BottomNav } from '@/components/Nav';
import { LangSwitch, ThemeToggle } from '@/components/Controls';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const t = (text: string) => tr(getLang(), text);

  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">ম</span>
            <span>
              {t('মেস মিল হিসাব')}
              <small className="sub">{t('Mess Meal Manager')}</small>
            </span>
          </Link>
          <Suspense fallback={null}>
            <TopNav />
          </Suspense>
          <div className="controls">
            <Link
              href="/public"
              target="_blank"
              rel="noreferrer"
              className="icon-btn"
              title={t('পাবলিক ভিউ')}
              aria-label={t('পাবলিক ভিউ')}
            >
              <svg
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
                <circle cx="12" cy="12" r="2.6" />
              </svg>
            </Link>
            <LangSwitch />
            <ThemeToggle />
          </div>
        </div>
      </header>
      <main className="container">{children}</main>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </>
  );
}
