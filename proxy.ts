import { NextResponse, type NextRequest } from 'next/server';
import {
    detectLocaleFromHeader,
    isValidLocale,
    LOCALE_COOKIE,
    LOCALES,
} from '@/lib/i18n/config';

const IGNORED_PREFIXES = ['/_next', '/api', '/health'];
const IGNORED_PATHS = new Set(['/robots.txt', '/sitemap.xml', '/favicon.ico']);

export function proxy(request: NextRequest) {
    const { pathname } = request.nextUrl;

    if (
        IGNORED_PATHS.has(pathname) ||
        IGNORED_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)) ||
        /\.[^/]+$/.test(pathname)
    ) {
        return NextResponse.next();
    }

    const firstSegment = pathname.split('/')[1];
    if (LOCALES.includes(firstSegment as (typeof LOCALES)[number])) {
        return NextResponse.next();
    }

    const cookieLocale = request.cookies.get(LOCALE_COOKIE)?.value;
    const targetLocale = isValidLocale(cookieLocale)
        ? cookieLocale
        : detectLocaleFromHeader(request.headers.get('accept-language'));

    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = pathname === '/' ? `/${targetLocale}` : `/${targetLocale}${pathname}`;

    return NextResponse.redirect(redirectUrl);
}

export const config = {
    matcher: ['/((?!_next|api|health|robots\\.txt|sitemap\\.xml|favicon\\.ico|.*\\..*).*)'],
};
