import { Suspense } from 'react';
import LoginForm from '@/components/LoginForm';
import { LangSwitch, ThemeToggle } from '@/components/Controls';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  const t = (text: string) => tr(getLang(), text);

  return (
    <div className="login-wrap">
      <div className="login-card rise">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: 20,
          }}
        >
          <div className="brand">
            <span className="brand-mark">ম</span>
            <span>
              {t('মেস মিল হিসাব')}
              <small className="sub">{t('Mess Meal Manager')}</small>
            </span>
          </div>
          <div className="controls">
            <LangSwitch />
            <ThemeToggle />
          </div>
        </div>
        <h1 style={{ fontSize: 20 }}>{t('পিন দিয়ে ঢুকুন')}</h1>
        <p className="muted small" style={{ marginTop: 6, marginBottom: 18 }}>
          {t('মেসের সবাই একই পিন ব্যবহার করবে। পিন না জানলে মেস ম্যানেজারের কাছে জিজ্ঞেস করুন।')}
        </p>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
