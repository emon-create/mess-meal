import { getMembers } from '@/lib/queries';
import { resolveMonth } from '@/lib/scope';
import { monthLabel } from '@/lib/shared';
import { getLang } from '@/lib/server-lang';
import { tr } from '@/lib/dict';
import SettingsClient from '@/components/SettingsClient';

export const dynamic = 'force-dynamic';

export default async function SettingsPage({ searchParams }: { searchParams: { m?: string } }) {
  const lang = getLang();
  const t = (text: string) => tr(lang, text);
  const month = await resolveMonth(searchParams.m);

  let error = '';
  let members: { id: number; name: string }[] = [];

  try {
    const list = await getMembers();
    members = list.map((m) => ({ id: m.id, name: m.name }));
  } catch (err: any) {
    error = err?.message || 'ডাটা লোড হচ্ছে না:';
  }

  return (
    <>
      <div className="page-head">
        <div>
          <h1>{t('সেটিংস')}</h1>
          <p>
            {monthLabel(month, lang)} · {members.length} {t('জন সদস্য')}
          </p>
        </div>
      </div>

      {error ? (
        <div className="error-box">
          <strong>{t('ডাটা লোড হচ্ছে না:')}</strong> {error}
        </div>
      ) : null}

      <SettingsClient members={members} month={month} />
    </>
  );
}
