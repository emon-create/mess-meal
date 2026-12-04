import Link from 'next/link';
import {
  buildStats,
  getAvailableMonths,
  getDeposits,
  getExpenses,
  getMeals,
  getMembers,
} from '@/lib/queries';
import { resolveMonth } from '@/lib/scope';
import { formatDate, money, monthLabel, num } from '@/lib/shared';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';
import MonthBar from '@/components/MonthBar';
import { LangSwitch, ThemeToggle } from '@/components/Controls';
import ShareLink from '@/components/ShareLink';

export const dynamic = 'force-dynamic';

export const metadata = {
  title: 'মেস মিল হিসাব — পাবলিক ভিউ | Mess Meal',
  robots: { index: false, follow: false },
};

export default async function PublicPage({ searchParams }: { searchParams: { m?: string } }) {
  const lang = getLang();
  const t = (text: string) => tr(lang, text);
  const month = await resolveMonth(searchParams.m);

  let error = '';
  let months: string[] = [];
  let stats = buildStats(month, [], [], [], []);
  let expenses: Awaited<ReturnType<typeof getExpenses>> = [];
  let deposits: Awaited<ReturnType<typeof getDeposits>> = [];

  try {
    const [members, meals, expenseRows, depositRows, available] = await Promise.all([
      getMembers(),
      getMeals(month),
      getExpenses(month),
      getDeposits(month),
      getAvailableMonths(),
    ]);
    stats = buildStats(month, members, meals, expenseRows, depositRows);
    expenses = expenseRows;
    deposits = depositRows;
    months = available;
  } catch (err: any) {
    error = err?.message || 'ডাটা লোড হচ্ছে না:';
  }

  const maxMeals = Math.max(1, ...stats.perMember.map((m) => m.meals));
  const fund = stats.totalDeposit - stats.totalBazar;
  const monthName = monthLabel(month, lang);

  return (
    <>
      <header className="topbar public-topbar">
        <div className="topbar-inner">
          <div className="brand">
            <span className="brand-mark">ম</span>
            <span>
              {t('মেস মিল হিসাব')}
              <small className="sub">{t('পাবলিক ভিউ — শুধু দেখা যাবে')}</small>
            </span>
          </div>
          <div className="controls">
            <LangSwitch />
            <ThemeToggle />
            <Link href="/login" className="btn btn-sm btn-primary">
              {t('লগইন করে এডিট করুন')}
            </Link>
          </div>
        </div>
      </header>

      <main className="container">
        <div className="page-head">
          <div>
            <h1>{t('ড্যাশবোর্ড')}</h1>
            <p>
              {monthName} · {stats.memberCount} {t('জন সদস্য')} · {expenses.length} {t('টি বাজার')} ·{' '}
              {deposits.length} {t('টি জমা')}
            </p>
          </div>
          <div className="public-actions">
            <MonthBar month={month} months={months} />
            <ShareLink />
          </div>
        </div>

        <div className="notice">
          <span className="dot" />
          {t('এটি পাবলিক ভিউ। কেউ লগইন ছাড়াই হিসাব দেখতে পারবে, কিন্তু কিছু বদলাতে পারবে না।')}
        </div>

        {error ? (
          <div className="error-box">
            <strong>{t('ডাটা লোড হচ্ছে না:')}</strong> {error}
          </div>
        ) : null}

        <div className="kpi-grid">
          <div className="kpi rise" style={{ ['--d' as string]: 0 } as React.CSSProperties}>
            <div className="kpi-label">{t('মোট বাজার খরচ')}</div>
            <div className="kpi-value">{money(stats.totalBazar)}</div>
            <div className="kpi-sub">{monthName}</div>
          </div>
          <div className="kpi rise" style={{ ['--d' as string]: 1 } as React.CSSProperties}>
            <div className="kpi-label">{t('মোট মিল')}</div>
            <div className="kpi-value">{num(stats.totalMeals)}</div>
            <div className="kpi-sub">{t('সবার মিল যোগফল')}</div>
          </div>
          <div className="kpi rise" style={{ ['--d' as string]: 2 } as React.CSSProperties}>
            <div className="kpi-label">{t('মিল রেট')}</div>
            <div className="kpi-value">{money(stats.mealRate)}</div>
            <div className="kpi-sub">{t('প্রতি মিলের খরচ')}</div>
          </div>
          <div className="kpi rise" style={{ ['--d' as string]: 3 } as React.CSSProperties}>
            <div className="kpi-label">{t('মোট জমা')}</div>
            <div className="kpi-value">{money(stats.totalDeposit)}</div>
            <div className="kpi-sub">{t('সদস্যদের জমা')}</div>
          </div>
        </div>

        <div className="grid-2">
          <section className="card lift rise" style={{ ['--d' as string]: 4 } as React.CSSProperties}>
            <div className="card-head">
              <h2>
                {t('সদস্যদের হিসাব')} <span className="hint">{monthName}</span>
              </h2>
            </div>
            {stats.perMember.length === 0 ? (
              <div className="empty">{t('এখনো কোনো সদস্য নেই।')}</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t('সদস্য')}</th>
                      <th className="num">{t('মিল')}</th>
                      <th className="num">{t('মিল খরচ')}</th>
                      <th className="num">{t('জমা')}</th>
                      <th>{t('ব্যালেন্স')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {stats.perMember.map((m) => (
                      <tr key={m.id}>
                        <td style={{ fontWeight: 600 }}>{m.name}</td>
                        <td className="num">{num(m.meals)}</td>
                        <td className="num">{money(m.mealCost)}</td>
                        <td className="num">{money(m.deposit)}</td>
                        <td>
                          {Math.abs(m.balance) < 0.01 ? (
                            <span className="badge badge-zero">{t('হিসাব সমান')}</span>
                          ) : m.balance > 0 ? (
                            <span className="badge badge-pos">
                              {t('পাবে')} {money(m.balance)}
                            </span>
                          ) : (
                            <span className="badge badge-neg">
                              {t('দিতে হবে')} {money(-m.balance)}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr>
                      <td>{t('সর্বমোট')}</td>
                      <td className="num">{num(stats.totalMeals)}</td>
                      <td className="num">{money(stats.totalMeals * stats.mealRate)}</td>
                      <td className="num">{money(stats.totalDeposit)}</td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            )}
          </section>

          <div className="stack">
            <section className="card lift rise" style={{ ['--d' as string]: 5 } as React.CSSProperties}>
              <div className="card-head">
                <h2>
                  {t('মেস তহবিল')} <span className="hint">{fund >= 0 ? t('হাতে আছে') : t('ঘাটতি')}</span>
                </h2>
              </div>
              <div className="card-pad" style={{ display: 'grid', gap: 11 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="muted">{t('মোট জমা')}</span>
                  <strong>{money(stats.totalDeposit)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                  <span className="muted">{t('মোট বাজার খরচ')}</span>
                  <strong>{money(stats.totalBazar)}</strong>
                </div>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    borderTop: '1px dashed var(--line)',
                    paddingTop: 11,
                  }}
                >
                  <span className="muted">{fund >= 0 ? t('হাতে আছে') : t('ঘাটতি')}</span>
                  <strong style={{ color: fund >= 0 ? 'var(--pos)' : 'var(--neg)', fontSize: 17 }}>
                    {money(Math.abs(fund))}
                  </strong>
                </div>
              </div>
            </section>

            <section className="card lift rise" style={{ ['--d' as string]: 6 } as React.CSSProperties}>
              <div className="card-head">
                <h2>
                  {t('কে কত মিল খেয়েছে')} <span className="hint">{monthName}</span>
                </h2>
              </div>
              <div className="card-pad" style={{ display: 'grid', gap: 13 }}>
                {stats.perMember.length === 0 ? (
                  <div className="empty" style={{ padding: 0 }}>
                    {t('কোনো তথ্য নেই')}
                  </div>
                ) : (
                  stats.perMember.map((m) => (
                    <div key={m.id} style={{ display: 'grid', gap: 5 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between' }} className="small">
                        <span style={{ fontWeight: 600 }}>{m.name}</span>
                        <span className="muted">
                          {num(m.meals)} {t('মিল')}
                        </span>
                      </div>
                      <div className="bar-track">
                        <div
                          className="bar-fill"
                          style={{ width: `${Math.round((m.meals / maxMeals) * 100)}%` }}
                        />
                      </div>
                    </div>
                  ))
                )}
              </div>
            </section>
          </div>
        </div>

        <div className="grid-2">
          <section className="card lift rise" style={{ ['--d' as string]: 7 } as React.CSSProperties}>
            <div className="card-head">
              <h2>
                {t('বাজার তালিকা')} <span className="hint">{money(stats.totalBazar)}</span>
              </h2>
            </div>
            {expenses.length === 0 ? (
              <div className="empty">{t('এই মাসে এখনো কোনো বাজার খরচ যোগ করা হয়নি।')}</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t('তারিখ')}</th>
                      <th>{t('বিবরণ')}</th>
                      <th>{t('কে দিয়েছে')}</th>
                      <th className="num">{t('টাকা')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {expenses.map((e) => (
                      <tr key={e.id}>
                        <td className="muted">{formatDate(e.date, lang)}</td>
                        <td>{e.description || '—'}</td>
                        <td className="muted">{e.payerName || '—'}</td>
                        <td className="num">{money(e.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="card lift rise" style={{ ['--d' as string]: 8 } as React.CSSProperties}>
            <div className="card-head">
              <h2>
                {t('জমার তালিকা')} <span className="hint">{money(stats.totalDeposit)}</span>
              </h2>
            </div>
            {deposits.length === 0 ? (
              <div className="empty">{t('এই মাসে কোনো জমা নেই।')}</div>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>{t('তারিখ')}</th>
                      <th>{t('সদস্য')}</th>
                      <th className="num">{t('টাকা')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {deposits.map((d) => (
                      <tr key={d.id}>
                        <td className="muted">{formatDate(d.date, lang)}</td>
                        <td>{d.memberName}</td>
                        <td className="num">{money(d.amount)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>

        <p className="small muted" style={{ textAlign: 'center', marginTop: 22 }}>
          {t('মেস মিল হিসাব')} · {t('পাবলিক ভিউ — শুধু দেখা যাবে')}
        </p>
      </main>
    </>
  );
}
