import { NextResponse } from 'next/server';
import { setMeal } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function PUT(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'bad request' }, { status: 400 });

    const date = String(body.date || '');
    const memberId = Number(body.memberId);
    const lunch = Number(body.lunch ?? 0);
    const dinner = Number(body.dinner ?? 0);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'তারিখ ঠিক নেই' }, { status: 400 });
    }
    if (!Number.isInteger(memberId) || memberId <= 0) {
      return NextResponse.json({ error: 'সদস্য ঠিক নেই' }, { status: 400 });
    }
    if (![lunch, dinner].every((n) => Number.isFinite(n) && n >= 0 && n <= 20)) {
      return NextResponse.json({ error: 'মিলের সংখ্যা ০ থেকে ২০ এর মধ্যে দিন' }, { status: 400 });
    }

    await setMeal(date, memberId, lunch, dinner);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'সেভ করা যায়নি' }, { status: 500 });
  }
}
