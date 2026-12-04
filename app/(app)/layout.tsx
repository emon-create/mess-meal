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
