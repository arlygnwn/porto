import { cookies, headers } from 'next/headers';
import { redirect } from 'next/navigation';
import {
    detectLocaleFromHeader,
    isValidLocale,
    LOCALE_COOKIE,
    localizePath,
} from './config';

/**
 * Redirects an unprefixed route (`/`, `/commission`, `/resume`) to `/en/...` or `/id/...`
 * using the `NEXT_LOCALE` cookie or the `Accept-Language` request header.
 * Runs in a Server Component to avoid the OpenNext Cloudflare
 * middleware cookie-parser bug (`Cannot read properties of undefined (reading 'parse')`).
 */
export async function redirectToPreferredLocale(basePath: string): Promise<never> {
    const cookieStore = await cookies();
    const cookieLocale = cookieStore.get(LOCALE_COOKIE)?.value;

    let targetLocale = isValidLocale(cookieLocale) ? cookieLocale : null;

    if (!targetLocale) {
        const headerStore = await headers();
        targetLocale = detectLocaleFromHeader(headerStore.get('accept-language'));
    }

    redirect(localizePath(basePath, targetLocale));
}
