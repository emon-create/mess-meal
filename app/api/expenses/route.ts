import { NextResponse } from 'next/server';
import { addExpense } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body) return NextResponse.json({ error: 'bad request' }, { status: 400 });

    const date = String(body.date || '');
    const description = String(body.description || '').slice(0, 200);
    const paidBy = body.paidBy ? Number(body.paidBy) : null;
    const amount = Number(body.amount);

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return NextResponse.json({ error: 'তারিখ ঠিক নেই' }, { status: 400 });
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      return NextResponse.json({ error: 'টাকার পরিমাণ দিন' }, { status: 400 });
    }

    await addExpense({ date, description, paidBy, amount });
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'সেভ করা যায়নি' }, { status: 500 });
  }
}
