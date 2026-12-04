import { NextRequest, NextResponse } from 'next/server';

const COOKIE_NAME = 'mess_auth';

async function sha256(text: string): Promise<string> {
  const data = new TextEncoder().encode(text);
  const digest = await crypto.subtle.digest('SHA-256', data);
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const pin = process.env.APP_PIN || '';

  // পিন সেট না থাকলে (যেমন লোকাল ডেভেলপে) সাইট খোলা থাকে
  if (!pin) return NextResponse.next();

  // লগইন API আর লগইন পেজ সবসময় খোলা থাকবে (নাহলে রিডাইরেক্ট লুপ হয়)
  if (pathname === '/api/login') return NextResponse.next();

  // পাবলিক ভিউ — পিন ছাড়াই সবাই দেখতে পারবে (শুধু পড়ার জন্য)
  if (pathname === '/public' || pathname.startsWith('/public/')) return NextResponse.next();

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const expected = await sha256(pin);
  const authed = !!token && token === expected;

  if (pathname === '/login') {
    if (!authed) return NextResponse.next();
    const home = req.nextUrl.clone();
    home.pathname = '/';
    home.search = '';
    return NextResponse.redirect(home);
  }

  if (authed) return NextResponse.next();

  if (pathname.startsWith('/api/')) {
    return NextResponse.json({ error: 'unauthorized' }, { status: 401 });
  }

  const url = req.nextUrl.clone();
  url.pathname = '/login';
  url.search = pathname === '/' ? '' : `?next=${encodeURIComponent(pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|ico|webp|txt)$).*)'],
};
