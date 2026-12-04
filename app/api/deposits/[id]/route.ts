import { NextResponse } from 'next/server';
import { deleteDeposit } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    if (!Number.isInteger(id)) return NextResponse.json({ error: 'bad id' }, { status: 400 });
    await deleteDeposit(id);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'ডিলিট করা যায়নি' }, { status: 500 });
  }
}
