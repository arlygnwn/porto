import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';

export function formatDatePeriod(
    dateStr: string | null | undefined,
    locale: Locale = DEFAULT_LOCALE
): string {
    const t = getDictionary(locale).date;
    if (!dateStr) return t.present;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return t.present;

    // Use UTC methods to prevent local timezone shifts (e.g., UTC midnight becoming the previous evening locally)
    const month = t.months[date.getUTCMonth()];
    const year = date.getUTCFullYear();

    return `${month} ${year}`;
}

export function formatDateYearOnly(
    dateStr: string | null | undefined,
    locale: Locale = DEFAULT_LOCALE
): string {
    const t = getDictionary(locale).date;
    if (!dateStr) return t.present;
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return t.present;
    return String(date.getUTCFullYear());
}

/**
 * Formats a human-readable tenure duration such as "1 yr 4 mos" or "8 mos".
 */
export function formatDurationLabel(
    startDateStr: string | null | undefined,
    endDateStr: string | null | undefined,
    locale: Locale = DEFAULT_LOCALE
): string | null {
    if (!startDateStr) return null;
    const start = new Date(startDateStr);
    if (isNaN(start.getTime())) return null;

    const end = endDateStr ? new Date(endDateStr) : new Date();
    if (isNaN(end.getTime())) return null;

    const totalMonths = Math.max(
        1,
        (end.getUTCFullYear() - start.getUTCFullYear()) * 12 +
            (end.getUTCMonth() - start.getUTCMonth()) +
            1
    );

    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const t = getDictionary(locale).date;

    if (years > 0 && months > 0) {
        return `${years} ${years === 1 ? t.yr : t.yrs} ${months} ${months === 1 ? t.mo : t.mos}`;
    }
    if (years > 0) {
        return `${years} ${years === 1 ? t.yr : t.yrs}`;
    }
    return `${months} ${months === 1 ? t.mo : t.mos}`;
}

/**
 * Merges overlapping experience date ranges and computes total professional experience.
 */
export function calculateTotalExperience(
    experiences: Array<{ startDate?: string | null; endDate?: string | null; start_date?: string | null; end_date?: string | null }>,
    locale: Locale = DEFAULT_LOCALE
): { years: number; months: number; label: string } {
    if (!experiences || experiences.length === 0) {
        return { years: 0, months: 0, label: 'Backend Engineer' };
    }

    const now = Date.now();
    const intervals: Array<[number, number]> = [];

    for (const exp of experiences) {
        const rawStart = exp.startDate ?? exp.start_date;
        const rawEnd = exp.endDate ?? exp.end_date;
        if (!rawStart) continue;

        const startMs = new Date(rawStart).getTime();
        if (isNaN(startMs)) continue;

        const parsedEnd = rawEnd ? new Date(rawEnd).getTime() : now;
        const endMs = isNaN(parsedEnd) ? now : Math.max(startMs, parsedEnd);
        intervals.push([startMs, endMs]);
    }

    if (intervals.length === 0) {
        return { years: 0, months: 0, label: 'Backend Engineer' };
    }

    intervals.sort((a, b) => a[0] - b[0]);
    const merged: Array<[number, number]> = [intervals[0]];

    for (let i = 1; i < intervals.length; i++) {
        const [start, end] = intervals[i];
        const last = merged[merged.length - 1];
        if (start <= last[1]) {
            last[1] = Math.max(last[1], end);
        } else {
            merged.push([start, end]);
        }
    }

    const totalMs = merged.reduce((sum, [s, e]) => sum + Math.max(0, e - s), 0);
    const totalMonths = Math.max(1, Math.round(totalMs / (1000 * 60 * 60 * 24 * 30.4375)));
    const years = Math.floor(totalMonths / 12);
    const months = totalMonths % 12;
    const t = getDictionary(locale).date;

    if (years >= 1) {
        return {
            years,
            months: totalMonths,
            label: months >= 6 ? `${years}.5+ ${t.years}` : `${years}+ ${years === 1 ? t.year : t.years}`
        };
    }

    return {
        years: 0,
        months: totalMonths,
        label: `${totalMonths} ${totalMonths === 1 ? t.month : t.monthsWord}`
    };
}
