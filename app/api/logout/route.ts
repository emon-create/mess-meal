import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function POST(req: Request) {
  const res = NextResponse.json({ ok: true });
  res.cookies.set('mess_auth', '', { path: '/', maxAge: 0 });
  return res;
}
