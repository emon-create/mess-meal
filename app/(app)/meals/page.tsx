import Link from 'next/link';
import { getAvailableMonths, getMembers, getMeals, getStats } from '@/lib/queries';
import { resolveMonth } from '@/lib/scope';
import { monthLabel, money, num } from '@/lib/shared';
import MonthBar from '@/components/MonthBar';
import MealsEditor from '@/components/MealsEditor';

export const dynamic = 'force-dynamic';

export default async function MealsPage({ searchParams }: { searchParams: { m?: string } }) {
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
    error = err?.message || 'ডাটা লোড করা যায়নি';
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>দৈনিক মিল</h1>
          <p>
            {monthLabel(month)} · মোট মিল {num(totalMeals)} · বাজার খরচ {money(totalBazar)}
          </p>
        </div>
        <MonthBar month={month} months={months} />
      </div>

      {error ? (
        <div className="error-box">
          <strong>ডাটা লোড হচ্ছে না:</strong> {error}
        </div>
      ) : null}

      <MealsEditor month={month} members={members} initial={initial} totalBazar={totalBazar} />

      <p className="small muted" style={{ marginTop: 12 }}>
        টিপস: দুপুর/রাত 칸ে ০, ১, ১.৫ বা ২ লিখতে পারবে (অর্ধেক মিল = ০.৫)। লেখার সাথে সাথেই নিজে থেকে সেভ হয়।
        মাসের সব দিন একসাথে দেখতে “মাসের টেবিল” বেছে নাও।{' '}
        <Link href="/bazar" style={{ color: 'var(--brand)', fontWeight: 600 }}>
          বাজার খরচ যোগ করো
        </Link>
      </p>
    </>
  );
}
