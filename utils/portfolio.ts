import type { SupabaseClient } from '@supabase/supabase-js';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';
import { calculateTotalExperience, formatDatePeriod, formatDurationLabel } from './date';
import { parseAchievements } from './text';
import type {
    CertificationItem,
    CommissionCmsData,
    CommissionFaqItem,
    CommissionOptionItem,
    CommissionServiceItem,
    EducationItem,
    EngineeringPrincipleItem,
    ExperienceItem,
    NavMenuItem,
    ProcessedPortfolioData,
    ProfileData,
    ProjectItem,
    SiteSettingItem,
    SkillItem,
} from '@/types/portfolio';

interface RawExperienceRow {
    id: string;
    profile_id?: string;
    start_date?: string | null;
    end_date?: string | null;
    company_nm: string;
    job_nm: string;
    job_desc?: string | null;
    employment_type?: string | null;
    location?: string | null;
    achievements?: unknown;
    translations?: Record<string, Record<string, unknown>> | null;
}

interface RawProjectRow {
    id: string;
    experience_id?: string | null;
    education_id?: string | null;
    project_nm?: string | null;
    project_desc?: string | null;
    standalone_date?: string | null;
    summary?: string | null;
    metrics?: string | null;
    impact?: string | null;
    architecture?: string | null;
    architecture_img_url?: string | null;
    repo_url?: string | null;
    demo_url?: string | null;
    api_docs_url?: string | null;
    is_private_repo?: boolean | null;
    is_featured?: boolean | null;
    rank?: number | string | null;
    category?: string | null;
    translations?: Record<string, Record<string, unknown>> | null;
}

interface RawProjectSkillRow {
    project_id: string;
    skill_id: string;
}

interface RawPortfolioData {
    profileData: ProfileData | null;
    eduData: EducationItem[] | null;
    expData: RawExperienceRow[] | null;
    rawProjData: RawProjectRow[] | null;
    skillsData: SkillItem[] | null;
    pSkillsData: RawProjectSkillRow[] | null;
    certData?: CertificationItem[] | null;
    locale?: Locale;
}

interface QueryResult<T> {
    data: T | null;
    error: { code?: string; message?: string } | null;
}

/**
 * Transforms raw relational database data from Supabase into nested structures
 * suitable for the UI components. It links projects to experiences and educations,
 * maps skill names to project-skills, computes experience durations, and formats dates.
 */
export function processPortfolioData({
    profileData,
    eduData,
    expData,
    rawProjData,
    skillsData,
    pSkillsData,
    certData = [],
    locale = DEFAULT_LOCALE
}: RawPortfolioData): ProcessedPortfolioData {
    let processedProjects: ProjectItem[] = [];

    // Create a map of skill ID -> Skill Name for fast O(1) lookups
    const skillsMap = new Map(skillsData?.map(s => [s.id, s.skill_nm]));
    const skillProjectCounts: Record<string, number> = {};

    if (rawProjData) {
        // Filter out any projects linked to another user's experience or education
        const scopedProjects = rawProjData.filter((proj) => {
            if (proj.experience_id) {
                return expData?.some(e => e.id === proj.experience_id);
            }
            if (proj.education_id) {
                return eduData?.some(e => e.id === proj.education_id);
            }
            return true;
        });

        processedProjects = scopedProjects.map((proj) => {
            const linkedExp = proj.experience_id ? expData?.find(e => e.id === proj.experience_id) : undefined;
            const linkedEdu = !linkedExp && proj.education_id ? eduData?.find(e => e.id === proj.education_id) : undefined;

            const companyName = linkedExp
                ? linkedExp.company_nm
                : (linkedEdu ? linkedEdu.institution : "Independent Project");

            const computedPeriod = linkedExp
                ? `${formatDatePeriod(linkedExp.start_date, locale)} — ${formatDatePeriod(linkedExp.end_date, locale)}`
                : (linkedEdu
                    ? `${formatDatePeriod(linkedEdu.start_date, locale)} — ${formatDatePeriod(linkedEdu.end_date, locale)}`
                    : formatDatePeriod(proj.standalone_date, locale));

            const dateForSort = linkedExp
                ? linkedExp.start_date
                : (linkedEdu ? linkedEdu.start_date : proj.standalone_date);

            const linkedSkills = pSkillsData
                ? pSkillsData
                    .filter((ps) => ps.project_id === proj.id)
                    .map((ps) => skillsMap.get(ps.skill_id))
                    .filter((name): name is string => Boolean(name))
                : [];

            for (const skillName of linkedSkills) {
                skillProjectCounts[skillName] = (skillProjectCounts[skillName] || 0) + 1;
            }

            const parsedRank =
                proj.rank !== null && proj.rank !== undefined && String(proj.rank).trim() !== '' && Number.isFinite(Number(proj.rank))
                    ? Number(proj.rank)
                    : null;

            return {
                id: proj.id,
                name: proj.project_nm || "Untitled Project",
                company: companyName,
                period: computedPeriod,
                summary: proj.summary || null,
                details: proj.project_desc || "No Description",
                architecture: proj.architecture || null,
                architecture_img_url: proj.architecture_img_url || null,
                tech: linkedSkills.length > 0 ? linkedSkills : ["No Skill Added"],
                experience_id: proj.experience_id || null,
                education_id: proj.education_id || null,
                repo_url: proj.repo_url || null,
                demo_url: proj.demo_url || null,
                api_docs_url: proj.api_docs_url || null,
                is_private_repo: Boolean(proj.is_private_repo),
                is_featured: Boolean(proj.is_featured),
                rank: parsedRank,
                category: proj.category || null,
                metrics: proj.metrics || proj.impact || null,
                _dateForSort: dateForSort || null
            };
        });

        // Sort projects:
        // 1. Explicit rank ascending (1, 2, 3...) so each type can have its own rank 1, 2, 3...
        // 2. Type priority tie-breaker when ranks match (Professional -> Standalone -> Academic)
        // 3. Featured first
        // 4. Newest date first
        const getProjectTypePriority = (proj: ProjectItem): number => {
            if (proj.education_id) return 2; // Academic (takes precedence when both experience_id & education_id are set)
            if (proj.experience_id) return 0; // Professional
            return 1; // Standalone
        };

        processedProjects.sort((a, b) => {
            const aHasRank = typeof a.rank === 'number' && Number.isFinite(a.rank);
            const bHasRank = typeof b.rank === 'number' && Number.isFinite(b.rank);
            if (aHasRank && bHasRank) {
                if (a.rank !== b.rank) {
                    return (a.rank as number) - (b.rank as number);
                }
                const typeDiff = getProjectTypePriority(a) - getProjectTypePriority(b);
                if (typeDiff !== 0) {
                    return typeDiff;
                }
            } else if (aHasRank !== bHasRank) {
                return aHasRank ? -1 : 1;
            }
            if (Boolean(a.is_featured) !== Boolean(b.is_featured)) {
                return a.is_featured ? -1 : 1;
            }
            if (!a._dateForSort && !b._dateForSort) {
                return getProjectTypePriority(a) - getProjectTypePriority(b);
            }
            if (!a._dateForSort) return 1;
            if (!b._dateForSort) return -1;
            return new Date(b._dateForSort).getTime() - new Date(a._dateForSort).getTime();
        });
    }

    let parsedExperiences: ExperienceItem[] = [];
    if (expData) {
        parsedExperiences = expData.map(exp => {
            const linked = processedProjects.filter(p => p.experience_id === exp.id);
            const aggregatedTech = Array.from(
                new Set(
                    linked
                        .flatMap(p => (Array.isArray(p.tech) ? p.tech : []))
                        .filter((t: string) => t && t !== 'No Skill Added')
                )
            );

            return {
                id: exp.id,
                startDate: exp.start_date || null,
                endDate: exp.end_date || null,
                period: `${formatDatePeriod(exp.start_date, locale)} — ${formatDatePeriod(exp.end_date, locale)}`,
                durationLabel: formatDurationLabel(exp.start_date, exp.end_date, locale),
                role: exp.job_nm,
                company: exp.company_nm,
                employmentType: exp.employment_type || null,
                location: exp.location || null,
                description: exp.job_desc || null,
                achievements: parseAchievements(exp.achievements),
                tech: aggregatedTech,
                linkedProjects: linked.map(p => p.id)
            };
        });
    }

    let parsedEducations: EducationItem[] = [];
    if (eduData) {
        parsedEducations = eduData.map(edu => ({
            ...edu,
            linkedProjects: processedProjects
                .filter(p => p.education_id === edu.id)
                .map(p => p.id)
        }));
    }

    const parsedCertifications: CertificationItem[] = Array.isArray(certData)
        ? certData.map((cert) => ({
            id: cert.id,
            name: cert.name,
            issuer: cert.issuer,
            issued_date: cert.issued_date || null,
            credential_id: cert.credential_id || null,
            credential_url: cert.credential_url || null,
        }))
        : [];

    const expStats = calculateTotalExperience(parsedExperiences, locale);

    return {
        myProfile: profileData,
        experiences: parsedExperiences,
        educations: parsedEducations,
        projectLibrary: processedProjects,
        skills: skillsData || [],
        certifications: parsedCertifications,
        skillProjectCounts,
        totalExperienceYears: expStats.years,
        totalExperienceLabel: expStats.label,
    };
}

/**
 * Races a promise against a timeout and always clears the timer on settle.
 * Returns `null` if the timeout elapses before the promise resolves.
 */
export async function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T | null> {
    let timeoutId: ReturnType<typeof setTimeout> | undefined;
    const timeoutPromise = new Promise<null>((resolve) => {
        timeoutId = setTimeout(() => resolve(null), ms);
    });
    try {
        return await Promise.race([promise, timeoutPromise]);
    } finally {
        if (timeoutId) clearTimeout(timeoutId);
    }
}

// Remember tables that don't have optional migration columns yet (with a short TTL so newly run migrations are picked up without restarting)
const BASELINE_CACHE_TTL_MS = 60_000;
const baselineOnlyTables = new Map<string, number>();

function isBaselineCached(key: string): boolean {
    const expiresAt = baselineOnlyTables.get(key);
    if (!expiresAt) return false;
    if (Date.now() > expiresAt) {
        baselineOnlyTables.delete(key);
        return false;
    }
    return true;
}

function markBaselineCached(key: string): void {
    baselineOnlyTables.set(key, Date.now() + BASELINE_CACHE_TTL_MS);
}

/**
 * Applies locale-specific overrides from a row's `translations` JSONB column.
 * Falls back to base (English) fields whenever a translated value is absent or empty.
 */
function applyRowTranslation<T>(row: T, locale: Locale): T {
    if (!row || typeof row !== 'object' || locale === DEFAULT_LOCALE) {
        return row;
    }

    const record = row as Record<string, unknown>;
    const rawTranslations = record.translations;
    if (!rawTranslations || typeof rawTranslations !== 'object' || Array.isArray(rawTranslations)) {
        return row;
    }

    const localeOverrides = (rawTranslations as Record<string, unknown>)[locale];
    if (!localeOverrides || typeof localeOverrides !== 'object' || Array.isArray(localeOverrides)) {
        return row;
    }

    const merged: Record<string, unknown> = { ...record };
    for (const [key, value] of Object.entries(localeOverrides as Record<string, unknown>)) {
        if (key === 'id' || key === 'profile_id' || key === 'translations' || value === null || value === undefined) {
            continue;
        }
        if (typeof value === 'string') {
            if (value.trim() !== '') {
                merged[key] = value;
            }
        } else if (Array.isArray(value)) {
            if (value.length > 0) {
                merged[key] = value;
            }
        } else if (typeof value === 'object') {
            const baseVal = merged[key];
            if (baseVal && typeof baseVal === 'object' && !Array.isArray(baseVal)) {
                merged[key] = { ...(baseVal as Record<string, unknown>), ...(value as Record<string, unknown>) };
            } else {
                merged[key] = value;
            }
        } else {
            merged[key] = value;
        }
    }

    return merged as T;
}

/**
 * Safely runs an optional table query. If the table does not exist yet (42P01 / PGRST205),
 * remembers it in `baselineOnlyTables` and returns an empty array so pre-migration schemas stay fast.
 * If a fallback query is provided and a column is missing (42703 / PGRST204), falls back cleanly.
 */
async function selectOptionalTable<T>(
    tableKey: string,
    runQuery: () => PromiseLike<QueryResult<T[]>>,
    runFallbackQuery?: () => PromiseLike<QueryResult<T[]>>
): Promise<T[]> {
    if (isBaselineCached(tableKey)) return [];
    const fallbackKey = `${tableKey}__baseline_cols`;

    const execute = async () => {
        if (runFallbackQuery && isBaselineCached(fallbackKey)) {
            return runFallbackQuery();
        }
        const res = await runQuery();
        if (res.error && runFallbackQuery) {
            const code = String(res.error.code || '');
            const msg = String(res.error.message || '').toLowerCase();
            if (code === '42703' || code === 'PGRST204' || (msg.includes('column') && msg.includes('does not exist'))) {
                markBaselineCached(fallbackKey);
                return runFallbackQuery();
            }
        }
        return res;
    };

    try {
        const res = await execute();
        if (res.error) {
            const code = String(res.error.code || '');
            if (code === '42P01' || code === 'PGRST205') {
                markBaselineCached(tableKey);
            }
            return [];
        }
        return Array.isArray(res.data) ? res.data : [];
    } catch {
        return [];
    }
}

function toStringArray(raw: unknown): string[] {
    if (Array.isArray(raw)) {
        return raw.map((item) => String(item).trim()).filter(Boolean);
    }
    if (typeof raw === 'string') {
        try {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed)) {
                return parsed.map((item) => String(item).trim()).filter(Boolean);
            }
        } catch {
            return raw.split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
        }
    }
    return [];
}

/**
 * Helper that attempts an extended column select and automatically falls back
 * to the baseline schema if optional migration columns do not exist yet (PostgreSQL 42703 / PGRST204).
 */
async function selectWithFallback<T>(
    tableKey: string,
    runExtended: () => PromiseLike<QueryResult<T>>,
    runBaseline: () => PromiseLike<QueryResult<T>>
): Promise<QueryResult<T>> {
    if (isBaselineCached(tableKey)) {
        return runBaseline();
    }

    const res = await runExtended();
    if (!res.error) return res;

    const code = String(res.error?.code || '');
    const msg = String(res.error?.message || '').toLowerCase();
    const isMissingColumn =
        code === '42703' ||
        code === 'PGRST204' ||
        (msg.includes('column') && msg.includes('does not exist'));

    if (isMissingColumn) {
        markBaselineCached(tableKey);
        return runBaseline();
    }
    return res;
}

/**
 * Centralized data fetching layer.
 * Fetches all necessary portfolio data in parallel via Supabase and processes it.
 * Fully compatible with Edge Runtimes (e.g. Cloudflare Pages / Workers) and
 * backwards-compatible with pre-migration Supabase schemas.
 */
export async function fetchAndProcessPortfolioData(
    supabase: SupabaseClient,
    targetUuid: string,
    locale: Locale = DEFAULT_LOCALE
): Promise<ProcessedPortfolioData> {
    const certPromise: Promise<QueryResult<CertificationItem[]>> = isBaselineCached('certifications')
        ? Promise.resolve({ data: [], error: null })
        : selectWithFallback<CertificationItem[]>(
            'certifications_i18n',
            () => supabase
                .from('certifications')
                .select('id, name, issuer, issued_date, credential_id, credential_url, translations')
                .eq('profile_id', targetUuid)
                .order('issued_date', { ascending: false }),
            () => supabase
                .from('certifications')
                .select('id, name, issuer, issued_date, credential_id, credential_url')
                .eq('profile_id', targetUuid)
                .order('issued_date', { ascending: false })
        )
            .then((r) => {
                if (r.error) {
                    const code = String(r.error.code || '');
                    if (code === '42P01' || code === 'PGRST205') {
                        markBaselineCached('certifications');
                    }
                }
                return { data: (r.data as CertificationItem[] | null) ?? [], error: r.error };
            })
            .catch(() => ({ data: [], error: null }));

    const [
        { data: profileData, error: profileErr },
        { data: eduData, error: eduErr },
        { data: expData, error: expErr },
        { data: rawProjData, error: projErr },
        { data: skillsData, error: skillsErr },
        { data: pSkillsData, error: pSkillsErr },
        certRes,
        rawSettings,
        rawMenus,
        rawPrinciples
    ] = await Promise.all([
        selectWithFallback<ProfileData>(
            'profiles_i18n',
            () => supabase
                .from('profiles')
                .select('id, name, full_name, job, location, email, no_hp, description, prof_pic, current_status, availability, link_1, link_2, link_3, social_1, social_2, social_3, summary, work_mode, notice_period, calendar_url, open_to_roles, translations')
                .eq('id', targetUuid)
                .single(),
            () => selectWithFallback<ProfileData>(
                'profiles',
                () => supabase
                    .from('profiles')
                    .select('id, name, full_name, job, location, email, no_hp, description, prof_pic, current_status, availability, link_1, link_2, link_3, social_1, social_2, social_3, summary, work_mode, notice_period, calendar_url, open_to_roles')
                    .eq('id', targetUuid)
                    .single(),
                () => supabase
                    .from('profiles')
                    .select('id, name, full_name, job, location, email, no_hp, description, prof_pic, current_status, availability, link_1, link_2, link_3, social_1, social_2, social_3')
                    .eq('id', targetUuid)
                    .single()
            )
        ),
        selectWithFallback<EducationItem[]>(
            'educations_i18n',
            () => supabase
                .from('educations')
                .select('id, profile_id, start_date, end_date, institution, degree, field_of_study, gpa, education_desc, translations')
                .eq('profile_id', targetUuid)
                .order('start_date', { ascending: false }),
            () => supabase
                .from('educations')
                .select('id, profile_id, start_date, end_date, institution, degree, field_of_study, gpa, education_desc')
                .eq('profile_id', targetUuid)
                .order('start_date', { ascending: false })
        ),
        selectWithFallback<RawExperienceRow[]>(
            'experiences_i18n',
            () => supabase
                .from('experiences')
                .select('id, profile_id, start_date, end_date, company_nm, job_nm, job_desc, employment_type, location, achievements, translations')
                .eq('profile_id', targetUuid)
                .order('start_date', { ascending: true }),
            () => selectWithFallback<RawExperienceRow[]>(
                'experiences',
                () => supabase
                    .from('experiences')
                    .select('id, profile_id, start_date, end_date, company_nm, job_nm, job_desc, employment_type, location, achievements')
                    .eq('profile_id', targetUuid)
                    .order('start_date', { ascending: true }),
                () => supabase
                    .from('experiences')
                    .select('id, profile_id, start_date, end_date, company_nm, job_nm, job_desc')
                    .eq('profile_id', targetUuid)
                    .order('start_date', { ascending: true })
            )
        ),
        selectWithFallback<RawProjectRow[]>(
            'projects_rank_i18n',
            () => supabase
                .from('projects')
                .select('id, experience_id, education_id, project_nm, project_desc, standalone_date, summary, metrics, architecture, repo_url, demo_url, api_docs_url, architecture_img_url, is_private_repo, is_featured, rank, category, translations'),
            () => selectWithFallback<RawProjectRow[]>(
                'projects_i18n',
                () => supabase
                    .from('projects')
                    .select('id, experience_id, education_id, project_nm, project_desc, standalone_date, summary, metrics, architecture, repo_url, demo_url, api_docs_url, architecture_img_url, is_private_repo, is_featured, category, translations'),
                () => selectWithFallback<RawProjectRow[]>(
                    'projects_rank',
                    () => supabase
                        .from('projects')
                        .select('id, experience_id, education_id, project_nm, project_desc, standalone_date, summary, metrics, architecture, repo_url, demo_url, api_docs_url, architecture_img_url, is_private_repo, is_featured, rank, category'),
                    () => selectWithFallback<RawProjectRow[]>(
                        'projects',
                        () => supabase
                            .from('projects')
                            .select('id, experience_id, education_id, project_nm, project_desc, standalone_date, summary, metrics, architecture, repo_url, demo_url, api_docs_url, architecture_img_url, is_private_repo, is_featured, category'),
                        () => supabase
                            .from('projects')
                            .select('id, experience_id, education_id, project_nm, project_desc, standalone_date')
                    )
                )
            )
        ),
        selectWithFallback<SkillItem[]>(
            'skills_i18n',
            () => supabase
                .from('skills')
                .select('id, skill_nm, icon_url, services, proficiency, is_core, translations'),
            () => selectWithFallback<SkillItem[]>(
                'skills',
                () => supabase
                    .from('skills')
                    .select('id, skill_nm, icon_url, services, proficiency, is_core'),
                () => supabase
                    .from('skills')
                    .select('id, skill_nm, icon_url, services')
            )
        ),
        supabase
            .from('project_skills')
            .select('project_id, skill_id'),
        certPromise,
        selectOptionalTable<SiteSettingItem>(
            'site_settings',
            () => supabase
                .from('site_settings')
                .select('section_key, title, subtitle, badge_text, meta, translations')
                .eq('profile_id', targetUuid),
            () => supabase
                .from('site_settings')
                .select('section_key, title, subtitle, badge_text, meta')
                .eq('profile_id', targetUuid)
        ),
        selectOptionalTable<NavMenuItem>(
            'nav_menus',
            () => supabase
                .from('nav_menus')
                .select('id, label, target_id, path, icon_key, description, sort_order, is_visible, translations')
                .eq('profile_id', targetUuid)
                .eq('is_visible', true)
                .order('sort_order', { ascending: true }),
            () => supabase
                .from('nav_menus')
                .select('id, label, target_id, path, icon_key, description, sort_order, is_visible')
                .eq('profile_id', targetUuid)
                .eq('is_visible', true)
                .order('sort_order', { ascending: true })
        ),
        selectOptionalTable<EngineeringPrincipleItem>(
            'engineering_principles',
            () => supabase
                .from('engineering_principles')
                .select('id, title, description, icon_key, sort_order, translations')
                .eq('profile_id', targetUuid)
                .order('sort_order', { ascending: true }),
            () => supabase
                .from('engineering_principles')
                .select('id, title, description, icon_key, sort_order')
                .eq('profile_id', targetUuid)
                .order('sort_order', { ascending: true })
        )
    ]);

    if (profileErr) { console.error('Profile Error:', profileErr); throw profileErr; }
    if (eduErr) { console.error('Edu Error:', eduErr); throw eduErr; }
    if (expErr) { console.error('Exp Error:', expErr); throw expErr; }
    if (projErr) { console.error('Proj Error:', projErr); throw projErr; }
    if (skillsErr) { console.error('Skills Error:', skillsErr); throw skillsErr; }
    if (pSkillsErr) { console.error('Project Skills Error:', pSkillsErr); throw pSkillsErr; }
    if (!profileData) throw new Error("No profile data found");

    const localizedProfile = applyRowTranslation(profileData, locale);
    const localizedEdus = ((eduData as EducationItem[] | null) ?? []).map((row) => applyRowTranslation(row, locale));
    const localizedExps = (expData ?? []).map((row) => applyRowTranslation(row, locale));
    const localizedProjs = (rawProjData ?? []).map((row) => applyRowTranslation(row, locale));
    const localizedSkills = (skillsData ?? []).map((row) => applyRowTranslation(row, locale));
    const certData = (certRes && !certRes.error && Array.isArray(certRes.data) ? certRes.data : [])
        .map((row) => applyRowTranslation(row, locale));

    const siteSettings: Record<string, SiteSettingItem> = {};
    for (const row of rawSettings) {
        if (row?.section_key) {
            siteSettings[row.section_key] = applyRowTranslation(row, locale);
        }
    }

    const localizedMenus = rawMenus.map((row) => applyRowTranslation(row, locale));
    const localizedPrinciples = rawPrinciples.map((row) => applyRowTranslation(row, locale));

    const processed = processPortfolioData({
        profileData: localizedProfile,
        eduData: localizedEdus,
        expData: localizedExps,
        rawProjData: localizedProjs,
        skillsData: localizedSkills,
        pSkillsData: (pSkillsData as RawProjectSkillRow[] | null) ?? null,
        certData,
        locale
    });

    return {
        ...processed,
        siteSettings,
        navMenus: localizedMenus,
        engineeringPrinciples: localizedPrinciples,
    };
}

/**
 * Fetches dynamic Commission page CMS data (services, timelines, budgets, process steps, FAQs).
 * Degrades cleanly to empty arrays if optional tables have not been migrated yet.
 */
export async function fetchCommissionCmsData(
    supabase: SupabaseClient,
    targetUuid: string,
    locale: Locale = DEFAULT_LOCALE
): Promise<CommissionCmsData> {
    const [rawServices, rawOptions, rawFaqs, rawSettings] = await Promise.all([
        selectOptionalTable<CommissionServiceItem>(
            'commission_services',
            () => supabase
                .from('commission_services')
                .select('id, title, turnaround, description, deliverables, tech, icon_key, sort_order, translations')
                .eq('profile_id', targetUuid)
                .eq('is_active', true)
                .order('sort_order', { ascending: true }),
            () => supabase
                .from('commission_services')
                .select('id, title, turnaround, description, deliverables, tech, icon_key, sort_order')
                .eq('profile_id', targetUuid)
                .eq('is_active', true)
                .order('sort_order', { ascending: true })
        ),
        selectOptionalTable<CommissionOptionItem>(
            'commission_options',
            () => supabase
                .from('commission_options')
                .select('id, option_type, code, label, description, sort_order, translations')
                .eq('profile_id', targetUuid)
                .eq('is_active', true)
                .order('sort_order', { ascending: true }),
            () => supabase
                .from('commission_options')
                .select('id, option_type, code, label, description, sort_order')
                .eq('profile_id', targetUuid)
                .eq('is_active', true)
                .order('sort_order', { ascending: true })
        ),
        selectOptionalTable<CommissionFaqItem>(
            'commission_faqs',
            () => supabase
                .from('commission_faqs')
                .select('id, question, answer, sort_order, translations')
                .eq('profile_id', targetUuid)
                .eq('is_active', true)
                .order('sort_order', { ascending: true }),
            () => supabase
                .from('commission_faqs')
                .select('id, question, answer, sort_order')
                .eq('profile_id', targetUuid)
                .eq('is_active', true)
                .order('sort_order', { ascending: true })
        ),
        selectOptionalTable<SiteSettingItem>(
            'site_settings',
            () => supabase
                .from('site_settings')
                .select('section_key, title, subtitle, badge_text, meta, translations')
                .eq('profile_id', targetUuid)
                .eq('section_key', 'commission_hero'),
            () => supabase
                .from('site_settings')
                .select('section_key, title, subtitle, badge_text, meta')
                .eq('profile_id', targetUuid)
                .eq('section_key', 'commission_hero')
        )
    ]);

    const services: CommissionServiceItem[] = rawServices.map((rawSvc) => {
        const svc = applyRowTranslation(rawSvc, locale);
        return {
            ...svc,
            deliverables: toStringArray(svc.deliverables),
            tech: toStringArray(svc.tech),
        };
    });

    const localizedOptions = rawOptions.map((o) => applyRowTranslation(o, locale));
    const localizedFaqs = rawFaqs.map((f) => applyRowTranslation(f, locale));
    const localizedHeroSetting = rawSettings[0] ? applyRowTranslation(rawSettings[0], locale) : null;

    return {
        services,
        timelines: localizedOptions.filter((o) => o.option_type === 'timeline'),
        budgets: localizedOptions.filter((o) => o.option_type === 'budget'),
        processSteps: localizedOptions.filter((o) => o.option_type === 'process_step'),
        faqs: localizedFaqs,
        heroSetting: localizedHeroSetting,
    };
}
