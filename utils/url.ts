/**
 * Validates and sanitizes HTTP/HTTPS URLs to prevent javascript:, data:, protocol-relative, or malformed URI injection.
 */
export function sanitizeHttpUrl(urlStr: string | null | undefined): string | null {
    if (!urlStr || typeof urlStr !== 'string') return null;
    const trimmed = urlStr.trim();
    if (!trimmed || trimmed.startsWith('//')) return null;

    // Reject any explicit non-HTTP(S) scheme (e.g. javascript:, data:, vbscript:, file:)
    if (/^[a-z][a-z0-9+.-]*:/i.test(trimmed) && !/^https?:\/\//i.test(trimmed)) {
        return null;
    }

    try {
        const withProtocol = /^https?:\/\//i.test(trimmed)
            ? trimmed
            : `https://${trimmed}`;
        const parsed = new URL(withProtocol);
        if (parsed.protocol === 'http:' || parsed.protocol === 'https:') {
            return parsed.toString();
        }
    } catch {
        return null;
    }
    return null;
}

/**
 * Validates a DB-driven navigation path, allowing only safe relative internal paths
 * (starting with a single `/`, not `//`) or sanitized HTTP/HTTPS URLs.
 */
export function sanitizeNavPath(pathStr: string | null | undefined): string | null {
    if (!pathStr || typeof pathStr !== 'string') return null;
    const trimmed = pathStr.trim();
    if (!trimmed) return null;

    // Safe internal path (single leading slash, no protocol-relative `//`, no backslash)
    if (trimmed.startsWith('/') && !trimmed.startsWith('//') && !trimmed.includes('\\')) {
        return trimmed;
    }

    // Otherwise allow only valid http(s) URLs
    if (/^https?:\/\//i.test(trimmed)) {
        return sanitizeHttpUrl(trimmed);
    }

    return null;
}
