import { getAvailableMonths, getMembers, getMeals, getStats } from '@/lib/queries';
import { resolveMonth } from '@/lib/scope';
import { monthLabel, money, num } from '@/lib/shared';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';
import MonthBar from '@/components/MonthBar';
import MealsEditor from '@/components/MealsEditor';

export const dynamic = 'force-dynamic';

export default async function MealsPage({ searchParams }: { searchParams: { m?: string } }) {
  const lang = getLang();
  const t = (text: string) => tr(lang, text);
  const month = await resolveMonth(searchParams.m);

  let error = '';
  let months: string[] = [];
  let members: { id: number; name: string }[] = [];
  let initial: Record<string, { lunch: number; dinner: number }> = {};
  let totalBazar = 0;
  let totalMeals = 0;

  try {
    const [memberList, meals, stats, available] = await Promise.all([
      getMembers(),
      getMeals(month),
      getStats(month),
      getAvailableMonths(),
    ]);
    members = memberList.map((m) => ({ id: m.id, name: m.name }));
    for (const row of meals) {
      initial[`${row.date}:${row.memberId}`] = { lunch: row.lunch, dinner: row.dinner };
    }
    totalBazar = stats.totalBazar;
    totalMeals = stats.totalMeals;
    months = available;
  } catch (err: any) {
    error = err?.message || 'ডাটা লোড হচ্ছে না:';
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('দৈনিক মিল')}</h1>
          <p>
            {monthLabel(month, lang)} · {t('মোট মিল')} {num(totalMeals)} · {t('মোট বাজার খরচ')}{' '}
            {money(totalBazar)}
          </p>
        </div>
        <MonthBar month={month} months={months} />
      </div>

      {error ? (
        <div className="error-box">
          <strong>{t('ডাটা লোড হচ্ছে না:')}</strong> {error}
        </div>
      ) : null}

      <MealsEditor month={month} members={members} initial={initial} totalBazar={totalBazar} />

      <p className="small muted" style={{ marginTop: 14 }}>
        {t('টিপস: দুপুর/রাত ঘরে ০, ১, ১.৫ বা ২ লিখতে পারবে।')}
      </p>
    </>
  );
}
