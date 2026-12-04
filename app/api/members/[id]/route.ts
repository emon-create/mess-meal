import { NextResponse } from 'next/server';
import { deleteMember, renameMember } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function PATCH(req: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    const body = await req.json().catch(() => null);
    const name = String(body?.name || '').trim();
    if (!Number.isInteger(id)) return NextResponse.json({ error: 'bad id' }, { status: 400 });
    if (!name) return NextResponse.json({ error: 'নাম দিন' }, { status: 400 });
    await renameMember(id, name);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'সেভ করা যায়নি' }, { status: 500 });
  }
}

export async function DELETE(_req: Request, { params }: { params: { id: string } }) {
  try {
    const id = Number(params.id);
    if (!Number.isInteger(id)) return NextResponse.json({ error: 'bad id' }, { status: 400 });
    await deleteMember(id);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'ডিলিট করা যায়নি' }, { status: 500 });
  }
}
