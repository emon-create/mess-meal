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
import { money, num, monthLabel, BN_MONTHS } from '@/lib/shared';
import MonthBar from '@/components/MonthBar';

export const dynamic = 'force-dynamic';

function BalanceBadge({ value }: { value: number }) {
  if (Math.abs(value) < 0.01) return <span className="badge badge-zero">হিসাব সমান</span>;
  if (value > 0) return <span className="badge badge-pos">পাবে {money(value)}</span>;
  return <span className="badge badge-neg">দিতে হবে {money(-value)}</span>;
}

export default async function DashboardPage({
  searchParams,
}: {
  searchParams: { m?: string };
}) {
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
    error = err?.message || 'ডাটা লোড করা যায়নি';
  }

  const maxMeals = Math.max(1, ...stats.perMember.map((m) => m.meals));
  const fund = stats.totalDeposit - stats.totalBazar;
  const [year] = month.split('-');

  return (
    <>
      <div className="page-head">
        <div>
          <h1>ড্যাশবোর্ড</h1>
          <p>
            {monthLabel(month)} · {stats.memberCount} জন সদস্য · {expenseCount} টি বাজার এন্ট্রি ·{' '}
            {depositCount} টি জমা
          </p>
        </div>
        <MonthBar month={month} months={months} />
      </div>

      {error ? (
        <div className="error-box">
          <strong>ডাটা লোড হচ্ছে না:</strong> {error}
          <div style={{ marginTop: 6 }}>
            Vercel-এ <code>DATABASE_URL</code> সেট করা আছে কি না দেখুন (README-র ৩ নম্বর ধাপ)।
          </div>
        </div>
      ) : null}

      <div className="kpi-grid">
        <div className="kpi">
          <div className="kpi-label">মোট বাজার খরচ</div>
          <div className="kpi-value">{money(stats.totalBazar)}</div>
          <div className="kpi-sub">{BN_MONTHS[Number(month.slice(5, 7)) - 1]} মাসে</div>
        </div>
        <div className="kpi alt">
          <div className="kpi-label">মোট মিল</div>
          <div className="kpi-value">{num(stats.totalMeals)}</div>
          <div className="kpi-sub">সবার মিল যোগফল</div>
        </div>
        <div className="kpi alt2">
          <div className="kpi-label">মিল রেট</div>
          <div className="kpi-value">{money(stats.mealRate)}</div>
          <div className="kpi-sub">প্রতি মিলের খরচ</div>
        </div>
        <div className="kpi alt3">
          <div className="kpi-label">মোট জমা</div>
          <div className="kpi-value">{money(stats.totalDeposit)}</div>
          <div className="kpi-sub">সদস্যদের জমা</div>
        </div>
      </div>

      <div className="grid-2">
        <section className="card">
          <div className="card-head">
            <h2>
              সদস্যদের হিসাব <span className="hint">Member summary</span>
            </h2>
            <Link href={`/meals?m=${month}`} className="btn btn-sm">
              মিল লিখুন
            </Link>
          </div>
          {stats.perMember.length === 0 ? (
            <div className="empty">
              এখনো কোনো সদস্য নেই।{' '}
              <Link href="/settings" style={{ color: 'var(--brand)', fontWeight: 600 }}>
                সেটিংস থেকে সদস্য যোগ করুন
              </Link>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>সদস্য</th>
                    <th className="num">মিল</th>
                    <th className="num">মিল খরচ</th>
                    <th className="num">জমা</th>
                    <th className="hide-sm num">বাজার</th>
                    <th>ব্যালেন্স</th>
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
                    <td>সর্বমোট</td>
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
          <section className="card">
            <div className="card-head">
              <h2>
                মেস তহবিল <span className="hint">Fund</span>
              </h2>
            </div>
            <div className="card-pad" style={{ display: 'grid', gap: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">মোট জমা</span>
                <strong>{money(stats.totalDeposit)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span className="muted">মোট বাজার খরচ</span>
                <strong>{money(stats.totalBazar)}</strong>
              </div>
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  borderTop: '1px dashed var(--line)',
                  paddingTop: 10,
                }}
              >
                <span className="muted">{fund >= 0 ? 'হাতে আছে' : 'ঘাটতি'}</span>
                <strong style={{ color: fund >= 0 ? 'var(--pos)' : 'var(--neg)' }}>
                  {money(Math.abs(fund))}
                </strong>
              </div>
              <div className="small muted" style={{ lineHeight: 1.5 }}>
                মিল রেট = মোট বাজার খরচ ÷ মোট মিল = {money(stats.totalBazar)} ÷ {num(stats.totalMeals)} ={' '}
                <strong>{money(stats.mealRate)}</strong>
                <br />
                প্রতিটি সদস্যের মিল খরচ = তার মিল × মিল রেট। জমা থেকে খরচ বাদ দিলে ব্যালেন্স পাওয়া যায়।
              </div>
            </div>
          </section>

          <section className="card">
            <div className="card-head">
              <h2>
                কে কত মিল খেয়েছে <span className="hint">{year}</span>
              </h2>
            </div>
            <div className="card-pad" style={{ display: 'grid', gap: 12 }}>
              {stats.perMember.length === 0 ? (
                <div className="empty" style={{ padding: 0 }}>
                  কোনো তথ্য নেই
                </div>
              ) : (
                stats.perMember.map((m) => (
                  <div key={m.id} style={{ display: 'grid', gap: 4 }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between' }} className="small">
                      <span style={{ fontWeight: 600 }}>{m.name}</span>
                      <span className="muted">{num(m.meals)} মিল</span>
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
