import { NextResponse } from 'next/server';
import { exportAll, importAll } from '@/lib/queries';

export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const data = await exportAll();
    return new NextResponse(JSON.stringify(data, null, 2), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="mess-backup-${new Date()
          .toISOString()
          .slice(0, 10)}.json"`,
      },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'ব্যাকআপ নেওয়া যায়নি' }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json().catch(() => null);
    if (!body || !Array.isArray(body.members)) {
      return NextResponse.json({ error: 'ফাইলটি ঠিক নেই' }, { status: 400 });
    }
    await importAll(body);
    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'রিস্টোর করা যায়নি' }, { status: 500 });
  }
}
