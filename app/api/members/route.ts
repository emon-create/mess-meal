import { NextResponse } from 'next/server';
import { addMember } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    const name = String(body?.name || '').trim();
    if (!name) return NextResponse.json({ error: 'নাম দিন' }, { status: 400 });
    if (name.length > 40) return NextResponse.json({ error: 'নাম অনেক বড়' }, { status: 400 });
    const member = await addMember(name);
    return NextResponse.json({ ok: true, member });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'সেভ করা যায়নি' }, { status: 500 });
  }
}
