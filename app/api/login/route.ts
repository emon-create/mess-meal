import { createHash } from 'crypto';
import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const pin = process.env.APP_PIN || '';
  let body: { pin?: string } = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  if (!pin) {
    return NextResponse.json({ ok: true });
  }

  if (!body.pin || body.pin.trim() !== pin) {
    return NextResponse.json({ error: 'ভুল পিন, আবার চেষ্টা করুন' }, { status: 401 });
  }

  const token = createHash('sha256').update(pin).digest('hex');
  const res = NextResponse.json({ ok: true });
  // লোকালে http:// দিয়ে চালালেও কুকি যেন কাজ করে (https হলেই কেবল Secure)
  const proto = req.headers.get('x-forwarded-proto') || new URL(req.url).protocol.replace(':', '');
  res.cookies.set('mess_auth', token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: proto === 'https',
    path: '/',
    maxAge: 60 * 60 * 24 * 60,
  });
  return res;
}
