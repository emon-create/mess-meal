import { NextResponse } from 'next/server';
import { resetAll, resetMonth } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const scope = String(body?.scope || '');
    const month = String(body?.month || '');

    if (scope === 'month') {
      if (!/^\d{4}-\d{2}$/.test(month)) {
        return NextResponse.json({ error: 'মাস ঠিক নেই' }, { status: 400 });
      }
      await resetMonth(month);
      return NextResponse.json({ ok: true });
    }

    if (scope === 'all') {
      await resetAll();
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'scope ঠিক নেই' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'ক্লিয়ার করা যায়নি' }, { status: 500 });
  }
}
