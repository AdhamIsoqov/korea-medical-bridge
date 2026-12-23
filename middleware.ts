import { NextRequest, NextResponse } from 'next/server';
import createMiddleware from 'next-intl/middleware';
import { routing } from './i18n/routing';
import { isValidLocale } from './lib/i18n-helpers';
import { ADMIN_SESSION_COOKIE, verifySessionEdge } from './lib/session-edge';

const intlMiddleware = createMiddleware(routing);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const token = request.cookies.get(ADMIN_SESSION_COOKIE)?.value;
    const session = await verifySessionEdge(token);

    if (pathname === '/admin/login') {
      if (session) {
        return NextResponse.redirect(new URL('/admin', request.url), 307);
      }
      return NextResponse.next();
    }

    if (!session) {
      return NextResponse.redirect(new URL('/admin/login', request.url), 307);
    }

    return NextResponse.next();
  }

  const localeCookie = request.cookies.get('NEXT_LOCALE')?.value;
  if (localeCookie && !isValidLocale(localeCookie)) {
    request.cookies.delete('NEXT_LOCALE');
  }

  // First visit opens in DEFAULT_LOCALE whatever the browser language is;
  // a language the visitor picked earlier (NEXT_LOCALE cookie) still wins.
  request.headers.delete('accept-language');

  return intlMiddleware(request);
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|sitemap\\.xml|robots\\.txt|.*\\..*).*)'],
};
