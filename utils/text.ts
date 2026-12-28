import { sanitizeHttpUrl } from './url';
import type { ProfileData, SkillItem } from '@/types/portfolio';

/**
 * Parses a multi-line or bulleted text block into an optional lead-in sentence and clean bullet items.
 */
export function parseDescriptionLines(text: unknown): { leadIn: string | null; bullets: string[] } {
    if (typeof text !== 'string') return { leadIn: null, bullets: [] };
    const rawLines = text
        .split(/\r?\n/)
        .flatMap((line) => {
            const trimmed = line.trim();
            if (!trimmed) return [];
            if ((trimmed.match(/[•●▪◦‣]/g)?.length ?? 0) >= 2) {
                return trimmed
                    .split(/(?=[•●▪◦‣])/)
                    .map((part) => part.trim())
                    .filter(Boolean);
            }
            return [trimmed];
        });

    if (rawLines.length === 0) return { leadIn: null, bullets: [] };

    const stripBullet = (line: string) => {
        if (/^[•●▪◦‣]/.test(line)) return line.replace(/^[•●▪◦‣]+\s*/, '').trim();
        return line.replace(/^[-*]\s+/, '').trim();
    };

    const hasExplicitBullets = rawLines.slice(1).some((line) => /^(?:[•●▪◦‣]|[-*]\s)/.test(line));
    if (rawLines.length > 1 && rawLines[0].endsWith(':') && hasExplicitBullets) {
        return {
            leadIn: rawLines[0],
            bullets: rawLines.slice(1).map(stripBullet).filter(Boolean),
        };
    }

    if (rawLines.length === 1 && (rawLines[0].match(/[•●▪◦‣]/g)?.length ?? 0) >= 2) {
        const splitBullets = rawLines[0]
            .split(/[•●▪◦‣]+/)
            .map((part) => part.trim())
            .filter(Boolean);
        return { leadIn: null, bullets: splitBullets };
    }

    return {
        leadIn: null,
        bullets: rawLines.map(stripBullet).filter(Boolean),
    };
}

/**
 * Normalizes an achievements field (JSON array, JSON string, or null) into a clean string array.
 */
export function parseAchievements(raw: unknown): string[] {
    if (!raw) return [];
    if (Array.isArray(raw)) {
        return raw.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof raw === 'string') {
        const trimmed = raw.trim();
        if (!trimmed) return [];
        try {
            const parsed = JSON.parse(trimmed);
            if (Array.isArray(parsed)) {
                return parsed.map((item) => String(item).trim()).filter(Boolean);
            }
        } catch {
            // Fall through to line-based parsing
        }
        return parseDescriptionLines(trimmed).bullets;
    }
    return [];
}

export interface ExtractedProfileLinks {
    email: string | null;
    phoneRaw: string | null;
    phoneDigits: string;
    github: string | null;
    linkedin: string | null;
    calendar: string | null;
    websites: string[];
}

/**
 * Extracts and sanitizes recruiter-critical links (GitHub, LinkedIn, Email, WhatsApp, Calendar) from a profile record.
 */
export function extractProfileLinks(myProfile: ProfileData | null | undefined): ExtractedProfileLinks {
    const emailRaw = typeof myProfile?.email === 'string' ? myProfile.email.trim() : '';
    const email = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailRaw) ? emailRaw : null;

    const phoneRaw = myProfile?.no_hp ? String(myProfile.no_hp).trim() : null;
    const phoneDigits = phoneRaw ? phoneRaw.replace(/[^0-9]/g, '') : '';

    let github: string | null = null;
    let linkedin: string | null = null;
    const websites: string[] = [];

    const candidateKeys: Array<keyof Pick<ProfileData, 'link_1' | 'link_2' | 'link_3' | 'social_1' | 'social_2' | 'social_3'>> = [
        'link_1', 'link_2', 'link_3', 'social_1', 'social_2', 'social_3'
    ];
    for (const key of candidateKeys) {
        const rawVal = myProfile?.[key];
        if (!rawVal || typeof rawVal !== 'string') continue;
        const trimmed = rawVal.trim();
        if (!trimmed) continue;
        const lower = trimmed.toLowerCase();

        if (lower.includes('github')) {
            const withBase = trimmed.startsWith('http') ? trimmed : `https://github.com/${trimmed.replace(/^@/, '')}`;
            const safe = sanitizeHttpUrl(withBase);
            if (safe && !github) github = safe;
            continue;
        }
        if (lower.includes('linkedin')) {
            const withBase = trimmed.startsWith('http') ? trimmed : `https://linkedin.com/in/${trimmed.replace(/^@/, '')}`;
            const safe = sanitizeHttpUrl(withBase);
            if (safe && !linkedin) linkedin = safe;
            continue;
        }

        const safe = sanitizeHttpUrl(trimmed);
        if (safe && !websites.includes(safe)) {
            websites.push(safe);
        }
    }

    const calendar = sanitizeHttpUrl(myProfile?.calendar_url);

    return {
        email,
        phoneRaw,
        phoneDigits,
        github,
        linkedin,
        calendar,
        websites,
    };
}

/**
 * Scores a skill category so Backend, Database, DevOps, and Networking appear first for Backend Developer recruiters.
 */
export function getBackendCategoryPriority(category: string): number {
    const cat = (category || '').toLowerCase();
    if (cat.includes('backend') || cat.includes('api') || cat.includes('server')) return 1;
    if (cat.includes('database') || cat.includes('storage') || cat.includes('sql') || cat.includes('cache')) return 2;
    if (cat.includes('devops') || cat.includes('cloud') || cat.includes('ci/cd') || cat.includes('container')) return 3;
    if (cat.includes('network') || cat.includes('linux') || cat.includes('security') || cat.includes('system')) return 4;
    if (cat.includes('tool')) return 5;
    if (cat.includes('frontend') || cat.includes('web') || cat.includes('ui')) return 6;
    if (cat.includes('mobile') || cat.includes('android') || cat.includes('ios')) return 7;
    return 8;
}

export interface CandidateNames {
    /** Formal / legal full name (falls back to short name or default) */
    fullName: string;
    /** Short / brand handle (falls back to full name or default) */
    shortName: string;
    /** True when both full_name and name exist and differ (case-insensitive) */
    hasDistinctShortName: boolean;
}

/**
 * Resolves formal full_name and short brand name from a ProfileData record
 * so UI components can display both cleanly without duplication.
 */
export function resolveCandidateNames(
    profile: ProfileData | null | undefined,
    fallback = 'Arly'
): CandidateNames {
    const rawFull = typeof profile?.full_name === 'string' ? profile.full_name.trim() : '';
    const rawShort = typeof profile?.name === 'string' ? profile.name.trim() : '';

    const fullName = rawFull || rawShort || fallback;
    const shortName = rawShort || rawFull || fallback;
    const hasDistinctShortName =
        Boolean(rawFull) &&
        Boolean(rawShort) &&
        rawFull.toLowerCase() !== rawShort.toLowerCase();

    return { fullName, shortName, hasDistinctShortName };
}

/**
 * Copies text to the clipboard using the modern Clipboard API when available
 * (secure contexts), with an automatic textarea + execCommand fallback for
 * non-HTTPS local/LAN environments or restricted browsers.
 */
export async function copyTextToClipboard(text: string): Promise<boolean> {
    if (!text) return false;

    if (typeof navigator !== 'undefined' && navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        try {
            await navigator.clipboard.writeText(text);
            return true;
        } catch {
            // Fall through to legacy textarea fallback
        }
    }

    if (typeof document === 'undefined') return false;

    try {
        const textarea = document.createElement('textarea');
        textarea.value = text;
        textarea.setAttribute('readonly', '');
        textarea.style.position = 'fixed';
        textarea.style.top = '-9999px';
        textarea.style.left = '-9999px';
        textarea.style.opacity = '0';
        document.body.appendChild(textarea);
        textarea.focus();
        textarea.select();
        textarea.setSelectionRange(0, textarea.value.length);
        const copied = document.execCommand('copy');
        document.body.removeChild(textarea);
        return copied;
    } catch {
        return false;
    }
}

/**
 * Returns backend-prioritized core skills for Hero, RecruiterQuickViewModal, and ResumeView.
 */
export function selectPrioritizedBackendSkills(skills: SkillItem[], maxCount = 8): SkillItem[] {
    if (!Array.isArray(skills) || skills.length === 0) return [];
    return [...skills]
        .sort((a, b) => {
            const aCore = a?.is_core || String(a?.proficiency || '').toLowerCase() === 'core' ? 0 : 1;
            const bCore = b?.is_core || String(b?.proficiency || '').toLowerCase() === 'core' ? 0 : 1;
            if (aCore !== bCore) return aCore - bCore;

            const aPrio = getBackendCategoryPriority(a?.services || '');
            const bPrio = getBackendCategoryPriority(b?.services || '');
            if (aPrio !== bPrio) return aPrio - bPrio;

            return String(a?.skill_nm || '').localeCompare(String(b?.skill_nm || ''));
        })
        .slice(0, maxCount);
}
