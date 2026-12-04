import Link from 'next/link';
import {
  buildStats,
  getDeposits,
  getExpenses,
  getMeals,
  getMembers,
  getAvailableMonths,
} from '@/lib/queries';
import { resolveMonth } from '@/lib/scope';
import { money, num, monthLabel } from '@/lib/shared';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';
import MonthBar from '@/components/MonthBar';
import KpiCard from '@/components/KpiCard';

export const dynamic = 'force-dynamic';

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { m?: string };
}) {
  const lang = getLang();
  const t = (text: string) => tr(lang, text);
  const month = await resolveMonth(searchParams.m);

  let error = '';
  let months: string[] = [];
  let stats = buildStats(month, [], [], [], []);
  let expenseCount = 0;
  let depositCount = 0;

  try {
    const [members, meals, expenses, deposits, available] = await Promise.all([
      getMembers(),
      getMeals(month),
      getExpenses(month),
      getDeposits(month),
      getAvailableMonths(),
    ]);
    stats = buildStats(month, members, meals, expenses, deposits);
    expenseCount = expenses.length;
    depositCount = deposits.length;
    months = available;
  } catch (err: any) {
    error = err?.message || 'ডাটা লোড হচ্ছে না:';
  }

  const maxMeals = Math.max(1, ...stats.perMember.map((m) => m.meals));
  const fund = stats.totalDeposit - stats.totalBazar;
  const monthName = monthLabel(month, lang);

  function BalanceBadge({ value }: { value: number }) {
    if (Math.abs(value) < 0.01)
      return <span className="badge badge-zero">{t('হিসাব সমান')}</span>;
    if (value > 0)
      return (
        <span className="badge badge-pos">
          {t('পাবে')} {money(value)}
        </span>
      );
    return (
      <span className="badge badge-neg">
        {t('দিতে হবে')} {money(-value)}
      </span>
    );
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('ড্যাশবোর্ড')}</h1>
          <p>
            {monthName} · {stats.memberCount} {t('জন সদস্য')} · {expenseCount} {t('টি বাজার')} ·{' '}
            {depositCount} {t('টি জমা')}
          </p>
        </div>
        <MonthBar month={month} months={months} />
      </div>

      {error ? (
        <div className="error-box">
          <strong>{t('ডাটা লোড হচ্ছে না:')}</strong> {error}
        </div>
      ) : null}

      <div className="kpi-grid">
        <KpiCard index={0} label={t('মোট বাজার খরচ')} value={money(stats.totalBazar)} sub={monthName} />
        <KpiCard index={1} label={t('মোট মিল')} value={num(stats.totalMeals)} sub={t('সবার মিল যোগফল')} />
        <KpiCard index={2} label={t('মিল রেট')} value={money(stats.mealRate)} sub={t('প্রতি মিলের খরচ')} />
        <KpiCard index={3} label={t('মোট জমা')} value={money(stats.totalDeposit)} sub={t('সদস্যদের জমা')} />
      </div>

      <div className="grid-2">
        <section className="card lift rise" style={{ ['--d' as string]: 4 } as React.CSSProperties}>
          <div className="card-head">
            <h2>
              {t('সদস্যদের হিসাব')} <span className="hint">Member summary</span>
            </h2>
            <Link href={`/meals?m=${month}`} className="btn btn-sm">
              {t('মিল লিখুন')}
            </Link>
          </div>
          {stats.perMember.length === 0 ? (
            <div className="empty">
              {t('এখনো কোনো সদস্য নেই।')}{' '}
              <Link href="/settings" style={{ color: 'var(--brand)', fontWeight: 600 }}>
                {t('সেটিংস থেকে সদস্য যোগ করুন')}
              </Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>{t('সদস্য')}</th>
                    <th className="num">{t('মিল')}</th>
                    <th className="num">{t('মিল খরচ')}</th>
                    <th className="num">{t('জমা')}</th>
                    <th className="hide-sm num">{t('বাজার')}</th>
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
                      <td className="hide-sm num muted">{money(m.bazarPaid)}</td>
                      <td>
                        <BalanceBadge value={m.balance} />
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
                    <td className="hide-sm num">
                      {money(stats.perMember.reduce((s, m) => s + m.bazarPaid, 0))}
                    </td>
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
                {t('মেস তহবিল')} <span className="hint">Fund</span>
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
              <div className="small muted" style={{ lineHeight: 1.6 }}>
                {t('মিল রেট')} = {t('মোট বাজার খরচ')} ÷ {t('মোট মিল')} = {money(stats.totalBazar)} ÷{' '}
                {num(stats.totalMeals)} = <strong style={{ color: 'var(--brand)' }}>{money(stats.mealRate)}</strong>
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
                    <div
                      style={{ display: 'flex', justifyContent: 'space-between' }}
                      className="small"
                    >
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
    </>
  );
}
