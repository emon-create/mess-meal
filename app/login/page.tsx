import { Suspense } from 'react';
import LoginForm from '@/components/LoginForm';

export const dynamic = 'force-dynamic';

export default function LoginPage() {
  return (
    <div className="login-wrap">
      <div className="login-card">
        <div className="brand" style={{ marginBottom: 18 }}>
          <span className="brand-mark">ম</span>
          <span>
            মেস মিল হিসাব
            <small>Mess Meal Manager</small>
          </span>
        </div>
        <h1 style={{ fontSize: 18 }}>পিন দিয়ে ঢুকুন</h1>
        <p className="muted small" style={{ marginTop: 6, marginBottom: 16 }}>
          মেসের সবাই একই পিন ব্যবহার করবে। পিন না জানলে মেস ম্যানেজারের কাছে জিজ্ঞেস করুন।
        </p>
        <Suspense fallback={null}>
          <LoginForm />
        </Suspense>
      </div>
    </div>
  );
}
