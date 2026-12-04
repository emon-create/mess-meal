import { Suspense } from 'react';
import Link from 'next/link';
import { TopNav, BottomNav } from '@/components/Nav';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="topbar">
        <div className="topbar-inner">
          <Link href="/" className="brand">
            <span className="brand-mark">ম</span>
            <span>
              মেস মিল হিসাব
              <small>Mess Meal Manager</small>
            </span>
          </Link>
          <Suspense fallback={null}>
            <TopNav />
          </Suspense>
        </div>
      </header>
      <main className="container">{children}</main>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </>
  );
}
