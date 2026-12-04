import { getAvailableMonths, getDeposits, getMembers } from '@/lib/queries';
import { resolveMonth } from '@/lib/scope';
import { monthLabel, money } from '@/lib/shared';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';
import MonthBar from '@/components/MonthBar';
import DepositClient from '@/components/DepositClient';

export const dynamic = 'force-dynamic';

export default async function DepositsPage({ searchParams }: { searchParams: { m?: string } }) {
  const lang = getLang();
  const t = (text: string) => tr(lang, text);
  const month = await resolveMonth(searchParams.m);

  let error = '';
  let months: string[] = [];
  let members: { id: number; name: string }[] = [];
  let rows: any[] = [];

  try {
    const [memberList, deposits, available] = await Promise.all([
      getMembers(),
      getDeposits(month),
      getAvailableMonths(),
    ]);
    members = memberList.map((m) => ({ id: m.id, name: m.name }));
    rows = deposits;
    months = available;
  } catch (err: any) {
    error = err?.message || 'ডাটা লোড হচ্ছে না:';
  }

  const total = rows.reduce((s, r) => s + (Number(r.amount) || 0), 0);

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('জমার হিসাব')}</h1>
          <p>
            {monthLabel(month, lang)} · {t('মোট জমা')} {money(total)} · {rows.length} {t('টি জমা')}
          </p>
        </div>
        <MonthBar month={month} months={months} />
      </div>

      {error ? (
        <div className="error-box">
          <strong>{t('ডাটা লোড হচ্ছে না:')}</strong> {error}
        </div>
      ) : null}

      <DepositClient month={month} members={members} rows={rows} total={total} />
    </>
  );
}
