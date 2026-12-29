export const LOCALES = ['en', 'id'] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = 'en';

export const LOCALE_COOKIE = 'NEXT_LOCALE';

/**
 * Persists the user's preferred locale in a browser cookie (with Secure flag on HTTPS).
 */
export function setLocaleCookie(targetLocale: Locale): void {
    if (typeof document === 'undefined') return;
    const secureAttr = typeof window !== 'undefined' && window.location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${LOCALE_COOKIE}=${targetLocale}; path=/; max-age=31536000; SameSite=Lax${secureAttr}`;
}

export function isValidLocale(value: string | null | undefined): value is Locale {
    return Boolean(value && (LOCALES as readonly string[]).includes(value));
}

export function resolveLocale(value: string | null | undefined): Locale {
    return isValidLocale(value) ? value : DEFAULT_LOCALE;
}

/**
 * Removes a leading `/en` or `/id` locale prefix from a pathname.
 * Examples:
 * - `/en` -> `/`
 * - `/id/commission` -> `/commission`
 * - `/commission` -> `/commission`
 */
export function stripLocalePrefix(pathname: string | null | undefined): string {
    if (!pathname) return '/';
    const match = pathname.match(/^\/(en|id)(?=\/|$)/);
    if (!match) return pathname;
    const stripped = pathname.slice(match[0].length);
    return stripped || '/';
}

/**
 * Prefixes an internal path with the given locale.
 * Leaves external URLs, mailto/tel links, and bare hashes untouched.
 */
export function localizePath(path: string, locale: Locale): string {
    if (!path) return `/${locale}`;
    if (/^(https?:|mailto:|tel:|#)/i.test(path)) {
        return path;
    }

    const normalized = path.startsWith('/') ? path : `/${path}`;
    const [pathAndQuery, hash] = normalized.split('#');
    const [rawPathname, query] = pathAndQuery.split('?');

    const basePathname = stripLocalePrefix(rawPathname);
    const localizedPathname = basePathname === '/' ? `/${locale}` : `/${locale}${basePathname}`;

    return `${localizedPathname}${query ? `?${query}` : ''}${hash ? `#${hash}` : ''}`;
}

/**
 * Replaces the locale segment in a pathname with `targetLocale`.
 */
export function switchLocalePath(pathname: string | null | undefined, targetLocale: Locale): string {
    const basePathname = stripLocalePrefix(pathname);
    return basePathname === '/' ? `/${targetLocale}` : `/${targetLocale}${basePathname}`;
}

/**
 * Detects preferred locale from an HTTP `Accept-Language` header.
 */
export function detectLocaleFromHeader(acceptLanguage: string | null | undefined): Locale {
    if (!acceptLanguage) return DEFAULT_LOCALE;

    const candidates = acceptLanguage
        .split(',')
        .map((part) => {
            const [rawTag, ...params] = part.trim().split(';');
            const qParam = params.find((p) => p.trim().startsWith('q='));
            const q = qParam ? parseFloat(qParam.trim().slice(2)) : 1;
            return {
                tag: rawTag.trim().toLowerCase(),
                q: Number.isFinite(q) ? q : 0,
            };
        })
        .sort((a, b) => b.q - a.q);

    for (const { tag } of candidates) {
        if (tag === 'id' || tag.startsWith('id-') || tag === 'in' || tag.startsWith('in-')) {
            return 'id';
        }
        if (tag === 'en' || tag.startsWith('en-')) {
            return 'en';
        }
    }

    return DEFAULT_LOCALE;
}
