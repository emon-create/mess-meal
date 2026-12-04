import { getAvailableMonths, getExpenses, getMembers } from '@/lib/queries';
import { resolveMonth } from '@/lib/scope';
import { monthLabel, money } from '@/lib/shared';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';
import MonthBar from '@/components/MonthBar';
import BazarClient from '@/components/BazarClient';

export const dynamic = 'force-dynamic';

export default async function BazarPage({ searchParams }: { searchParams: { m?: string } }) {
  const lang = getLang();
  const t = (text: string) => tr(lang, text);
  const month = await resolveMonth(searchParams.m);

  let error = '';
  let months: string[] = [];
  let members: { id: number; name: string }[] = [];
  let rows: any[] = [];

  try {
    const [memberList, expenses, available] = await Promise.all([
      getMembers(),
      getExpenses(month),
      getAvailableMonths(),
    ]);
    members = memberList.map((m) => ({ id: m.id, name: m.name }));
    rows = expenses;
    months = available;
  } catch (err: any) {
    error = err?.message || 'ডাটা লোড হচ্ছে না:';
  }

  const total = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('বাজার খরচ')}</h1>
          <p>
            {monthLabel(month, lang)} · {t('মোট')} {money(total)} · {rows.length} {t('টি বাজার')}
          </p>
        </div>
        <MonthBar month={month} months={months} />
      </div>

      {error ? (
        <div className="error-box">
          <strong>{t('ডাটা লোড হচ্ছে না:')}</strong> {error}
        </div>
      ) : null}

      <BazarClient month={month} members={members} rows={rows} total={total} />
    </>
  );
}
