"use client";

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
    ArrowLeft,
    Award,
    BookOpen,
    CheckCircle2,
    ClipboardList,
    Download,
    ExternalLink,
    FileText,
    Globe,
    Lock,
    Mail,
    MapPin,
    Phone,
    ZoomIn,
    ZoomOut,
} from 'lucide-react';
import { formatDatePeriod } from '@/utils/date';
import {
    copyTextToClipboard,
    extractProfileLinks,
    getBackendCategoryPriority,
    parseDescriptionLines,
    resolveCandidateNames,
    selectPrioritizedBackendSkills,
} from '@/utils/text';
import { sanitizeHttpUrl } from '@/utils/url';
import { useAppContext } from '@/providers/AppProvider';
import { LOCALES, localizePath, setLocaleCookie, switchLocalePath, type Locale } from '@/lib/i18n/config';
import type {
    CertificationItem,
    EducationItem,
    ExperienceItem,
    ProfileData,
    ProjectItem,
    SkillItem,
} from '@/types/portfolio';

function GithubIcon({ size = 12, className = "" }: { size?: number; className?: string }) {
    return (
        <svg
            width={size}
            height={size}
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className={className}
            aria-hidden="true"
        >
            <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
            <path d="M9 18c-4.51 2-5-2-7-2" />
        </svg>
    );
}

function formatDisplayUrl(url: string): string {
    return url.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
}

function ExperienceDescription({ description, textClassName }: { description: unknown; textClassName: string }) {
    if (typeof description !== 'string' || !description.trim()) return null;

    const { leadIn, bullets } = parseDescriptionLines(description);
    if (bullets.length === 0 && !leadIn) return null;

    const hasExplicitBullet = /^(?:[•●▪◦‣]|[-*]\s)/.test(description.trim()) || /[•●▪◦‣]/.test(description);
    const renderAsList = bullets.length > 1 || Boolean(leadIn) || hasExplicitBullet;

    if (!renderAsList) {
        return (
            <p className={`leading-relaxed text-justify ${textClassName}`}>
                {bullets[0]}
            </p>
        );
    }

    return (
        <div className={`leading-relaxed text-justify ${textClassName}`}>
            {leadIn && <p className="mb-1">{leadIn}</p>}
            {bullets.length > 0 && (
                <ul className="list-disc list-outside pl-4 space-y-0.5">
                    {bullets.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                            {item}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

function ProjectDescription({ details, textClassName }: { details: unknown; textClassName: string }) {
    const { leadIn, bullets } = parseDescriptionLines(details);

    if (bullets.length === 0 && !leadIn) return null;

    if (bullets.length === 1 && !leadIn && bullets[0] === "No Description") {
        return <p className={`mt-1 leading-relaxed text-justify ${textClassName}`}>{bullets[0]}</p>;
    }

    return (
        <div className={`mt-1 leading-relaxed text-justify ${textClassName}`}>
            {leadIn && <p className="mb-1">{leadIn}</p>}
            {bullets.length > 0 && (
                <ul className="list-disc list-outside pl-4 space-y-0.5">
                    {bullets.map((item, idx) => (
                        <li key={idx} className="leading-relaxed">
                            {item}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}

interface ProjectLinksProps {
    repoUrl: string | null;
    apiDocsUrl: string | null;
    demoUrl: string | null;
    isPrivateRepo?: boolean;
    labels: {
        sourceCode: string;
        apiDocs: string;
        liveDemo: string;
        ndaNote: string;
    };
}

function ProjectLinks({ repoUrl, apiDocsUrl, demoUrl, isPrivateRepo, labels }: ProjectLinksProps) {
    if (!repoUrl && !apiDocsUrl && !demoUrl && !isPrivateRepo) return null;

    return (
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px]">
            {repoUrl && (
                <a
                    href={repoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-700 print:text-zinc-900 hover:underline font-semibold"
                >
                    <GithubIcon size={11} className="print:hidden" />
                    <span>{labels.sourceCode}</span>
                </a>
            )}
            {!repoUrl && isPrivateRepo && (
                <span className="inline-flex items-center gap-1 text-zinc-500 print:text-zinc-700 font-medium">
                    <Lock size={10} className="print:hidden" />
                    <span>{labels.ndaNote}</span>
                </span>
            )}
            {apiDocsUrl && (
                <a
                    href={apiDocsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-700 print:text-zinc-900 hover:underline font-semibold"
                >
                    <BookOpen size={11} className="print:hidden" />
                    <span>{labels.apiDocs}</span>
                </a>
            )}
            {demoUrl && (
                <a
                    href={demoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-indigo-700 print:text-zinc-900 hover:underline font-semibold"
                >
                    <ExternalLink size={11} className="print:hidden" />
                    <span>{labels.liveDemo}</span>
                </a>
            )}
        </div>
    );
}

interface ResumeViewProps {
    initialProfile: ProfileData | null;
    initialExperiences: ExperienceItem[];
    initialEducations: EducationItem[];
    initialProjectLibrary: ProjectItem[];
    initialSkills: SkillItem[];
    initialCertifications?: CertificationItem[];
    totalExperienceLabel?: string;
}

export default function ResumeView({
    initialProfile,
    initialExperiences,
    initialEducations,
    initialProjectLibrary,
    initialSkills,
    initialCertifications = [],
    totalExperienceLabel = '',
}: ResumeViewProps) {
    const { locale, dict } = useAppContext();
    const t = dict.resume;
    const pathname = usePathname();
    const router = useRouter();
    const homeHref = localizePath('/', locale);
    const [copiedLink, setCopiedLink] = useState(false);
    const [copiedBrief, setCopiedBrief] = useState(false);
    const [zoomLevel, setZoomLevel] = useState<number>(100);
    // Default to single-column Compact ATS for clean ATS parser compatibility
    const [activeLayout, setActiveLayout] = useState<'compact' | 'gutter'>('compact');

    const handleLanguageSwitch = (targetLocale: Locale) => {
        if (targetLocale === locale) return;
        setLocaleCookie(targetLocale);
        router.push(switchLocalePath(pathname, targetLocale));
    };

    // Profile data mapping with fallback defaults
    const profile: ProfileData = initialProfile || {
        name: "Arly",
        job: "Senior Backend Developer & Systems Specialist",
        location: "Indonesia",
        email: "contact@arly.dev",
        no_hp: "+62 812 3456 7890",
        current_status: "Open to Backend Developer Roles",
        availability: "Open to Full-Time Backend Roles",
        work_mode: "Remote / Hybrid",
        link_1: "https://github.com",
        link_2: "https://linkedin.com",
    };

    const { fullName, shortName, hasDistinctShortName } = resolveCandidateNames(profile, 'Arly');
    const extractedLinks = useMemo(() => extractProfileLinks(profile), [profile]);
    const portfolioUrl = extractedLinks.websites[0] || 'https://arly.tigaempat.com';
    const safeName = (fullName || "full_name").toLowerCase().trim().replace(/[^a-z0-9]+/g, '_');
    const pdfFileName = `${safeName}_cv`;

    // Keep browser tab and document title strictly set to full_name_cv
    // This instructs the browser's "Save as PDF" engine to pre-fill the filename as full_name_cv.pdf
    useEffect(() => {
        document.title = pdfFileName;
    }, [pdfFileName]);

    const handleDownloadPdf = () => {
        document.title = pdfFileName;
        window.print();
    };

    const experiences: ExperienceItem[] = initialExperiences && initialExperiences.length > 0 ? initialExperiences : [
        {
            role: "Senior Backend Engineer",
            company: "Enterprise Cloud Systems",
            period: "2023 — Present",
            description: "Architected high-throughput microservices and relational database optimizations. Directed migration of legacy monolith to containerized Docker workloads.",
            achievements: [
                "Reduced p99 API response latency by 45% through PostgreSQL query index optimization and Redis multi-tier caching.",
                "Engineered asynchronous worker queue processing 50,000+ daily events with 99.99% message delivery reliability.",
                "Maintained 99.95% production uptime across distributed multi-region cluster deployments."
            ],
            linkedProjects: []
        },
        {
            role: "Backend & Systems Specialist",
            company: "Distributed Tech Solutions",
            period: "2021 — 2023",
            description: "Engineered scalable REST and GraphQL APIs, designed normalized relational database schemas, and managed automated CI/CD deployment pipelines.",
            achievements: [
                "Constructed 25+ production-ready REST & GraphQL endpoints with automated OpenAPI documentation and input validation.",
                "Integrated automated telemetry and structured audit logging via Winston and Prometheus.",
                "Reduced deployment pipeline build times by 35% through multi-stage Docker builds."
            ],
            linkedProjects: []
        }
    ];

    const sortedExperiences = useMemo(() => {
        return [...experiences].sort((a, b) => {
            const aCurrent = !a.endDate ? 1 : 0;
            const bCurrent = !b.endDate ? 1 : 0;
            if (aCurrent !== bCurrent) return bCurrent - aCurrent;
            const aTime = a.startDate ? new Date(a.startDate).getTime() : 0;
            const bTime = b.startDate ? new Date(b.startDate).getTime() : 0;
            if (!aTime && !bTime) return 0;
            return bTime - aTime;
        });
    }, [experiences]);

    const educations: EducationItem[] = initialEducations && initialEducations.length > 0 ? initialEducations : [
        {
            institution: "State University of Technology",
            degree: "Bachelor of Science",
            field_of_study: "Computer Science & Informatics",
            start_date: "2017",
            end_date: "2021",
            gpa: "3.85 / 4.00",
            education_desc: "Focused on Distributed Systems, Advanced Database Management, API Architecture, and Network Security."
        }
    ];

    const allProjects: ProjectItem[] = initialProjectLibrary && initialProjectLibrary.length > 0 ? initialProjectLibrary : [
        {
            id: "p1",
            name: "High-Performance Real-Time Portfolio Platform",
            company: "Independent Engineering",
            period: "2026",
            details: "Full-stack server-rendered web application with Supabase Postgres Realtime synchronization, Edge runtime compatibility on Cloudflare Workers, and sub-100ms cold start performance.",
            tech: ["Next.js", "TypeScript", "PostgreSQL", "Supabase", "Tailwind CSS", "Cloudflare Workers"],
            metrics: "Sub-100ms global p95 latency and automated zero-latency database change propagation.",
            experience_id: null,
            repo_url: "https://github.com",
            demo_url: "https://portfolio.example.com"
        },
        {
            id: "p2",
            name: "Distributed Task & Workflow Orchestration Engine",
            company: "Enterprise Cloud Systems",
            period: "2024",
            details: "Constructed asynchronous background worker queue handling 50,000+ jobs daily with Redis Pub/Sub, automated exponential backoff retries, and comprehensive Winston audit telemetry.",
            tech: ["Node.js", "Redis", "PostgreSQL", "Docker", "Winston"],
            metrics: "Processed 50,000+ daily transactions with 99.99% event delivery reliability.",
            experience_id: "exp1",
            repo_url: "https://github.com",
            demo_url: null
        }
    ];

    // On Resume, show only purely Professional projects (has experience_id and no education_id),
    // ordered by rank (1, 2, 3...) -> featured -> newest (up to 4).
    // If a project has both experience_id and education_id, treat it as Academic and exclude it from Resume.
    // Falls back to allProjects only if no purely professional projects exist.
    const projects = useMemo(() => {
        const professionalProjects = allProjects.filter(
            (proj) => Boolean(proj.experience_id) && !proj.education_id
        );
        const source = professionalProjects.length > 0 ? professionalProjects : allProjects;
        return [...source]
            .sort((a, b) => {
                const aHasRank = typeof a.rank === 'number' && Number.isFinite(a.rank);
                const bHasRank = typeof b.rank === 'number' && Number.isFinite(b.rank);
                if (aHasRank && bHasRank && a.rank !== b.rank) {
                    return (a.rank as number) - (b.rank as number);
                }
                if (aHasRank !== bHasRank) {
                    return aHasRank ? -1 : 1;
                }
                return 0;
            })
            .slice(0, 4);
    }, [allProjects]);

    // Categorized skills for ATS-safe comma-separated rendering and prioritized depth
    const { coreStack, secondaryStack, categorizedSkills } = useMemo(() => {
        const defaultCore = [
            "Spring Boot", "Java", "Git", "MariaDB", "PostgreSQL", "Docker", "REST API"
        ];
        const fallbackSecondary = [
            "Redis", "Supabase", "Cloudflare Workers & Edge", "Microservices Architecture", "CI/CD & DevOps", "Linux & Systems"
        ];

        if (!initialSkills || initialSkills.length === 0) {
            return {
                coreStack: defaultCore,
                secondaryStack: fallbackSecondary,
                categorizedSkills: [
                    { category: t.coreDrivers.replace(/:$/, ''), items: defaultCore },
                    { category: t.infraAndSystems.replace(/:$/, ''), items: fallbackSecondary },
                ],
            };
        }

        const prioritized = selectPrioritizedBackendSkills(initialSkills, 8).map((s) => s.skill_nm);
        const core = prioritized.length > 0 ? prioritized : defaultCore;
        const allNames = initialSkills.map((s) => s.skill_nm).filter(Boolean);
        const secondary = allNames.filter((name) => !core.includes(name));

        const hasCategories = initialSkills.some((s) => typeof s.services === 'string' && s.services.trim().length > 0);
        if (!hasCategories) {
            const groups = [{ category: t.coreDrivers.replace(/:$/, ''), items: core }];
            if (secondary.length > 0) {
                groups.push({ category: t.infraAndSystems.replace(/:$/, ''), items: secondary });
            }
            return { coreStack: core, secondaryStack: secondary, categorizedSkills: groups };
        }

        const map = new Map<string, SkillItem[]>();
        for (const skill of initialSkills) {
            if (!skill?.skill_nm) continue;
            const cat = (skill.services && skill.services.trim()) || t.otherTechnologies;
            const existing = map.get(cat) || [];
            if (!existing.some((item) => item.skill_nm.toLowerCase() === skill.skill_nm.toLowerCase())) {
                existing.push(skill);
                map.set(cat, existing);
            }
        }

        const sortedGroups = Array.from(map.entries())
            .sort(([catA], [catB]) => {
                const prioDiff = getBackendCategoryPriority(catA) - getBackendCategoryPriority(catB);
                if (prioDiff !== 0) return prioDiff;
                return catA.localeCompare(catB);
            })
            .map(([category, items]) => ({
                category,
                items: items
                    .sort((a, b) => {
                        const aCore = a.is_core || String(a.proficiency || '').toLowerCase() === 'core' ? 0 : 1;
                        const bCore = b.is_core || String(b.proficiency || '').toLowerCase() === 'core' ? 0 : 1;
                        if (aCore !== bCore) return aCore - bCore;
                        return a.skill_nm.localeCompare(b.skill_nm);
                    })
                    .map((item) => item.skill_nm),
            }));

        return { coreStack: core, secondaryStack: secondary, categorizedSkills: sortedGroups };
    }, [initialSkills, t.coreDrivers, t.infraAndSystems, t.otherTechnologies]);

    // Derive up to 3 quantified "Selected Impact" highlights for the 6-second HR scan
    const selectedImpactHighlights = useMemo(() => {
        const candidates: string[] = [];
        for (const exp of sortedExperiences) {
            if (Array.isArray(exp.achievements)) {
                for (const item of exp.achievements) {
                    const cleaned = String(item || '').trim();
                    if (cleaned) candidates.push(cleaned);
                }
            }
        }
        for (const proj of projects) {
            const metric = typeof proj.metrics === 'string' ? proj.metrics.trim() : '';
            if (metric) candidates.push(metric);
        }

        const seen = new Set<string>();
        const unique = candidates.filter((text) => {
            const key = text.toLowerCase();
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
        });

        // Float items containing concrete numbers/percentages to the top
        const quantified = unique.filter((text) => /\d/.test(text));
        const qualitative = unique.filter((text) => !/\d/.test(text));
        return [...quantified, ...qualitative].slice(0, 3);
    }, [sortedExperiences, projects]);

    const executiveSummary =
        (typeof profile?.summary === 'string' && profile.summary.trim()) ||
        (typeof profile?.description === 'string' && profile.description.trim()) ||
        t.defaultExecutiveSummary;

    const statusText = profile.current_status || profile.availability || dict.hero.defaultAvailability;
    const noticeText = profile.notice_period || (profile.availability && profile.availability !== statusText ? profile.availability : null);
    const workModeText = profile.work_mode || null;
    const targetRolesText = profile.open_to_roles || null;

    const recruiterLogistics = [
        statusText,
        workModeText ? `${t.workModeLabel} ${workModeText}` : null,
        noticeText ? `${t.noticePeriodLabel} ${noticeText}` : null,
        targetRolesText ? `${t.openToRolesLabel} ${targetRolesText}` : null,
    ].filter(Boolean) as string[];

    const handleCopyLink = async () => {
        const ok = await copyTextToClipboard(window.location.href);
        if (ok) {
            setCopiedLink(true);
            setTimeout(() => setCopiedLink(false), 2000);
        }
    };

    const handleCopyAtsBrief = async () => {
        const lines = [
            `${fullName}${hasDistinctShortName ? ` (${shortName})` : ''} — ${profile.job || dict.hero.defaultRole}${totalExperienceLabel ? ` (${totalExperienceLabel} ${t.expSuffix})` : ''}`,
            recruiterLogistics.length > 0 ? recruiterLogistics.join(' | ') : null,
            profile.location ? `Location: ${profile.location}` : null,
            selectedImpactHighlights.length > 0
                ? `\n${t.selectedImpact}:\n${selectedImpactHighlights.map((item) => `- ${item}`).join('\n')}`
                : null,
            `\n${t.coreTechnologies}:\n${categorizedSkills.map((g) => `- ${g.category}: ${g.items.join(', ')}`).join('\n')}`,
            sortedExperiences.length > 0
                ? `\nRecent Role: ${sortedExperiences[0].role} @ ${sortedExperiences[0].company} (${sortedExperiences[0].period})`
                : null,
            `\nLinks:`,
            extractedLinks.email ? `- Email: ${extractedLinks.email}` : null,
            extractedLinks.github ? `- GitHub: ${extractedLinks.github}` : null,
            extractedLinks.linkedin ? `- LinkedIn: ${extractedLinks.linkedin}` : null,
            `- Portfolio: ${portfolioUrl}`,
            `- Live CV: ${typeof window !== 'undefined' ? window.location.href : `${portfolioUrl}${localizePath('/resume', locale)}`}`,
        ].filter(Boolean);

        const ok = await copyTextToClipboard(lines.join('\n'));
        if (ok) {
            setCopiedBrief(true);
            setTimeout(() => setCopiedBrief(false), 2500);
        }
    };

    const handleZoomIn = () => setZoomLevel((prev) => Math.min(prev + 10, 150));
    const handleZoomOut = () => setZoomLevel((prev) => Math.max(prev - 10, 70));
    const handleResetZoom = () => setZoomLevel(100);

    return (
        <div className="min-h-screen bg-zinc-800 text-zinc-900 font-sans print:bg-white print:text-black">
            {/* ═══════════════════════ PDF VIEWER TOP TOOLBAR (NO-PRINT) ═══════════════════════ */}
            <header className="no-print sticky top-0 z-40 bg-zinc-900/95 backdrop-blur-md border-b border-zinc-700/80 px-4 py-2.5 shadow-lg text-white">
                <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
                    {/* Left: Navigation & Document Status */}
                    <div className="flex items-center gap-3">
                        <Link
                            href={homeHref}
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition-colors py-1.5 px-3 rounded-lg border border-zinc-700 hover:border-zinc-500 bg-zinc-800/80"
                        >
                            <ArrowLeft size={13} />
                            <span>{t.portfolio}</span>
                        </Link>

                        <div className="h-4 w-px bg-zinc-700 hidden sm:block" />

                        <div className="flex items-center gap-2">
                            <FileText size={16} className="text-indigo-400" />
                            <div className="flex flex-col">
                                <span className="text-xs font-bold tracking-tight text-white">
                                    {t.curriculumVitae}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Center: Layout Format & Zoom Controls */}
                    <div className="flex items-center gap-2">
                        {/* Format Switcher — Compact ATS first & default */}
                        <div className="inline-flex rounded-lg border border-zinc-700 p-0.5 bg-zinc-800 text-[11px] font-medium">
                            <button
                                type="button"
                                onClick={() => setActiveLayout('compact')}
                                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${activeLayout === 'compact' ? 'bg-indigo-600 text-white font-bold shadow-xs' : 'text-zinc-400 hover:text-white'}`}
                            >
                                {t.compactAts}
                            </button>
                            <button
                                type="button"
                                onClick={() => setActiveLayout('gutter')}
                                className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${activeLayout === 'gutter' ? 'bg-zinc-700 text-white font-bold shadow-xs' : 'text-zinc-400 hover:text-white'}`}
                            >
                                {t.executiveGutter}
                            </button>
                        </div>

                        {/* Zoom Controls */}
                        <div className="hidden md:flex items-center gap-1 bg-zinc-800 border border-zinc-700 rounded-lg p-0.5 text-xs text-zinc-300">
                            <button type="button" onClick={handleZoomOut} className="p-1 hover:text-white rounded hover:bg-zinc-700 cursor-pointer" title={t.zoomOut}>
                                <ZoomOut size={13} />
                            </button>
                            <button type="button" onClick={handleResetZoom} className="px-1.5 text-[11px] font-mono hover:text-white cursor-pointer" title={t.resetZoom}>
                                {zoomLevel}%
                            </button>
                            <button type="button" onClick={handleZoomIn} className="p-1 hover:text-white rounded hover:bg-zinc-700 cursor-pointer" title={t.zoomIn}>
                                <ZoomIn size={13} />
                            </button>
                        </div>
                    </div>

                    {/* Right: PDF & Recruiter Actions */}
                    <div className="flex items-center gap-2">
                        {/* Language Switcher */}
                        <div
                            role="group"
                            aria-label={dict.nav.switchLanguageAria}
                            className="inline-flex items-center rounded-lg border border-zinc-700 p-0.5 bg-zinc-800 font-mono text-[11px] font-bold"
                        >
                            {LOCALES.map((loc) => (
                                <button
                                    key={loc}
                                    type="button"
                                    onClick={() => handleLanguageSwitch(loc)}
                                    aria-pressed={locale === loc}
                                    className={`px-2 py-1 rounded-md uppercase transition-colors cursor-pointer ${
                                        locale === loc
                                            ? 'bg-indigo-600 text-white'
                                            : 'text-zinc-400 hover:text-white'
                                    }`}
                                >
                                    {loc}
                                </button>
                            ))}
                        </div>

                        <button
                            type="button"
                            onClick={handleCopyAtsBrief}
                            className="hidden md:inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white border border-zinc-700 hover:border-zinc-500 py-1.5 px-3 rounded-lg bg-zinc-800 transition-colors cursor-pointer"
                            title={t.copyAtsText}
                        >
                            {copiedBrief ? <CheckCircle2 size={13} className="text-emerald-400" /> : <ClipboardList size={13} />}
                            <span>{copiedBrief ? t.copiedAtsText : t.copyAtsText}</span>
                        </button>

                        <button
                            type="button"
                            onClick={handleCopyLink}
                            className="hidden sm:inline-flex items-center gap-1.5 text-xs font-medium text-zinc-300 hover:text-white border border-zinc-700 hover:border-zinc-500 py-1.5 px-3 rounded-lg bg-zinc-800 transition-colors cursor-pointer"
                            title={t.shareLink}
                        >
                            {copiedLink ? <CheckCircle2 size={13} className="text-emerald-400" /> : <Globe size={13} />}
                            <span>{copiedLink ? t.copied : t.share}</span>
                        </button>

                        {/* Primary Viewable PDF / Print Trigger */}
                        <button
                            type="button"
                            onClick={handleDownloadPdf}
                            className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/30 py-1.5 px-4 rounded-lg shadow-sm transition-all hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                            title={`${t.downloadPrefix} ${pdfFileName}.pdf`}
                        >
                            <Download size={13} />
                            <span>{t.downloadPrefix} {pdfFileName}.pdf</span>
                        </button>
                    </div>
                </div>

            </header>

            {/* ═══════════════════════ PDF VIEWER CANVAS BACKGROUND ═══════════════════════ */}
            <div className="py-8 px-2 sm:px-6 flex justify-center overflow-x-auto print:p-0 print:m-0 print:overflow-visible">
                {/* ═══════════════════════ PHYSICAL A4 PDF DOCUMENT SHEET ═══════════════════════ */}
                <main
                    style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'top center' }}
                    className="w-full max-w-[210mm] min-h-[297mm] bg-white text-zinc-900 shadow-2xl rounded-sm print:rounded-none print:shadow-none print:m-0 print:max-w-none print:transform-none transition-transform duration-200 p-8 sm:p-11"
                >
                    {activeLayout === 'compact' ? (
                        /* ──────────────────────────────────────────────────────────
                            COMPACT ATS FORMAT (SINGLE-COLUMN, PARSER-SAFE DEFAULT)
                        ────────────────────────────────────────────────────────── */
                        <div className="space-y-5 text-[12.5px] leading-relaxed">
                            {/* CANDIDATE HEADER */}
                            <header className="border-b-2 border-zinc-900 pb-4">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                                    <div>
                                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                                            {fullName}
                                            {hasDistinctShortName && (
                                                <span className="text-sm sm:text-base font-medium text-zinc-500 ml-2">
                                                    ({shortName})
                                                </span>
                                            )}
                                        </h1>
                                        <p className="text-sm sm:text-[15px] font-semibold text-indigo-700 print:text-zinc-900 mt-0.5">
                                            {profile.job || "Backend Developer & Systems Specialist"}
                                            {totalExperienceLabel ? ` · ${totalExperienceLabel} ${t.expSuffix}` : ''}
                                        </p>
                                    </div>

                                    {/* Contact & Proof Links (All preserved in print) */}
                                    <div className="text-[11.5px] space-y-0.5 text-zinc-700 print:text-zinc-900 text-left sm:text-right">
                                        {extractedLinks.email && (
                                            <div>
                                                <a href={`mailto:${extractedLinks.email}`} className="text-indigo-700 print:text-zinc-900 hover:underline font-medium">
                                                    {extractedLinks.email}
                                                </a>
                                            </div>
                                        )}
                                        {(extractedLinks.phoneRaw || profile.location) && (
                                            <div>
                                                {[extractedLinks.phoneRaw, profile.location].filter(Boolean).join(' · ')}
                                            </div>
                                        )}
                                        <div className="flex flex-wrap sm:justify-end gap-x-2.5 gap-y-0.5">
                                            {extractedLinks.github && (
                                                <a href={extractedLinks.github} target="_blank" rel="noopener noreferrer" className="text-indigo-700 print:text-zinc-900 hover:underline">
                                                    {formatDisplayUrl(extractedLinks.github)}
                                                </a>
                                            )}
                                            {extractedLinks.linkedin && (
                                                <a href={extractedLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-indigo-700 print:text-zinc-900 hover:underline">
                                                    {formatDisplayUrl(extractedLinks.linkedin)}
                                                </a>
                                            )}
                                            <a href={portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-700 print:text-zinc-900 hover:underline">
                                                {formatDisplayUrl(portfolioUrl)}
                                            </a>
                                        </div>
                                    </div>
                                </div>

                                {/* Recruiter Logistics Strip (Availability, Work Mode, Notice Period) */}
                                {recruiterLogistics.length > 0 && (
                                    <div className="mt-2.5 pt-2 border-t border-zinc-200 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] font-medium text-zinc-700 print:text-zinc-800">
                                        {recruiterLogistics.map((item, idx) => (
                                            <span key={idx} className={idx === 0 ? 'font-semibold text-emerald-800 print:text-zinc-900' : ''}>
                                                {idx > 0 && <span className="text-zinc-400 mr-3">·</span>}
                                                {item}
                                            </span>
                                        ))}
                                    </div>
                                )}
                            </header>

                            {/* 1. PROFESSIONAL SUMMARY */}
                            <section className="print-break-inside-avoid">
                                <h2 className="text-xs font-bold tracking-wider text-zinc-900 uppercase border-b border-zinc-300 pb-1 mb-2">
                                    {t.professionalSummary}
                                </h2>
                                <p className="text-xs sm:text-[13px] text-zinc-800 leading-relaxed text-justify">
                                    {executiveSummary}
                                </p>
                            </section>

                            {/* 2. SELECTED IMPACT HIGHLIGHTS (6-SECOND HR HOOK, PLAIN TEXT ATS-SAFE) */}
                            {selectedImpactHighlights.length > 0 && (
                                <section className="print-break-inside-avoid">
                                    <h2 className="text-xs font-bold tracking-wider text-zinc-900 uppercase border-b border-zinc-300 pb-1 mb-2">
                                        {t.selectedImpact}
                                    </h2>
                                    <ul className="list-disc list-outside pl-4 space-y-1 text-xs text-zinc-800 text-justify">
                                        {selectedImpactHighlights.map((highlight, idx) => (
                                            <li key={idx} className="leading-relaxed font-medium">
                                                {highlight}
                                            </li>
                                        ))}
                                    </ul>
                                </section>
                            )}

                            {/* 3. CORE TECHNOLOGIES (CATEGORIZED, COMMA-SEPARATED — ZERO ATS CONCATENATION) */}
                            <section className="print-break-inside-avoid">
                                <h2 className="text-xs font-bold tracking-wider text-zinc-900 uppercase border-b border-zinc-300 pb-1 mb-2">
                                    {t.coreTechnologies}
                                </h2>
                                <div className="space-y-1 text-xs text-zinc-800">
                                    {categorizedSkills.map((group) => (
                                        <div key={group.category} className="leading-relaxed">
                                            <span className="font-bold text-zinc-900">{group.category}: </span>
                                            <span>{group.items.join(', ')}</span>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* 4. PROFESSIONAL EXPERIENCE */}
                            <section>
                                <h2 className="text-xs font-bold tracking-wider text-zinc-900 uppercase border-b border-zinc-300 pb-1 mb-2.5">
                                    {t.professionalExperience}
                                </h2>
                                <div className="space-y-4">
                                    {sortedExperiences.map((exp, idx: number) => {
                                        const contextParts = [exp.company, exp.employmentType, exp.location].filter(Boolean);
                                        return (
                                            <div key={exp.id || idx} className="print-break-inside-avoid">
                                                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                                                    <div>
                                                        <h3 className="text-[13.5px] font-bold text-zinc-900">{exp.role}</h3>
                                                        <p className="text-xs font-semibold text-indigo-700 print:text-zinc-800">
                                                            {contextParts.join(' · ')}
                                                        </p>
                                                    </div>
                                                    <span className="text-xs font-mono text-zinc-600 print:text-zinc-800 shrink-0">
                                                        {exp.period}
                                                        {exp.durationLabel ? ` (${exp.durationLabel})` : ''}
                                                    </span>
                                                </div>
                                                <ExperienceDescription
                                                    description={exp.description}
                                                    textClassName="text-xs text-zinc-800 mt-1"
                                                />
                                                {exp.achievements && exp.achievements.length > 0 && (
                                                    <ul className="list-disc list-outside pl-4 mt-1.5 text-xs text-zinc-800 space-y-0.5 text-justify">
                                                        {exp.achievements.map((item: string, i: number) => (
                                                            <li key={i} className="leading-relaxed">{item}</li>
                                                        ))}
                                                    </ul>
                                                )}
                                                {Array.isArray(exp.tech) && exp.tech.length > 0 && (
                                                    <div className="mt-1 text-[11px] text-zinc-600 print:text-zinc-800">
                                                        <span className="font-semibold text-zinc-800">{t.technologiesLabel} </span>
                                                        <span>{exp.tech.join(', ')}</span>
                                                    </div>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* 5. FEATURED PROJECTS & IMPACT */}
                            <section>
                                <h2 className="text-xs font-bold tracking-wider text-zinc-900 uppercase border-b border-zinc-300 pb-1 mb-2.5">
                                    {t.featuredProjectsAndImpact}
                                </h2>
                                <div className="space-y-3.5">
                                    {projects.slice(0, 4).map((proj) => {
                                        const safeRepoUrl = sanitizeHttpUrl(proj.repo_url);
                                        const safeApiDocsUrl = sanitizeHttpUrl(proj.api_docs_url);
                                        const safeDemoUrl = sanitizeHttpUrl(proj.demo_url);
                                        return (
                                            <div key={proj.id} className="print-break-inside-avoid border-l-2 border-indigo-200 print:border-zinc-400 pl-3 py-0.5">
                                                <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-0.5">
                                                    <div className="flex flex-wrap items-baseline gap-x-2">
                                                        <h3 className="text-[13px] font-bold text-zinc-900">{proj.name}</h3>
                                                        {proj.company && (
                                                            <span className="text-[11px] font-medium text-zinc-600">
                                                                · {proj.company}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <span className="text-xs font-mono text-zinc-600 print:text-zinc-800 shrink-0">{proj.period}</span>
                                                </div>

                                                <ProjectDescription details={proj.details} textClassName="text-xs text-zinc-800" />

                                                {proj.metrics && (
                                                    <div className="mt-1 text-xs text-emerald-900 print:text-zinc-900 font-semibold text-justify">
                                                        <span>{t.impactLabel} </span>
                                                        <span>{proj.metrics}</span>
                                                    </div>
                                                )}

                                                <div className="mt-1 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                    {proj.tech && proj.tech.length > 0 && (
                                                        <div className="text-zinc-600 print:text-zinc-800">
                                                            <span className="font-semibold text-zinc-800">{t.technologiesLabel} </span>
                                                            <span>{Array.isArray(proj.tech) ? proj.tech.join(', ') : proj.tech}</span>
                                                        </div>
                                                    )}
                                                    <ProjectLinks
                                                        repoUrl={safeRepoUrl}
                                                        apiDocsUrl={safeApiDocsUrl}
                                                        demoUrl={safeDemoUrl}
                                                        isPrivateRepo={proj.is_private_repo}
                                                        labels={{
                                                            sourceCode: t.sourceCode,
                                                            apiDocs: t.apiDocs,
                                                            liveDemo: t.liveDemo,
                                                            ndaNote: t.ndaNote,
                                                        }}
                                                    />
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* 6. EDUCATION */}
                            <section className="print-break-inside-avoid">
                                <h2 className="text-xs font-bold tracking-wider text-zinc-900 uppercase border-b border-zinc-300 pb-1 mb-2.5">
                                    {t.educationAndCredentials}
                                </h2>
                                <div className="space-y-2.5">
                                    {educations.map((edu, idx: number) => (
                                        <div key={edu.id || idx}>
                                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-baseline gap-0.5">
                                                <h3 className="text-[13px] font-bold text-zinc-900">
                                                    {edu.degree} {t.degreeConnector} {edu.field_of_study}
                                                </h3>
                                                <span className="text-xs font-mono text-zinc-600 print:text-zinc-800 shrink-0">
                                                    {formatDatePeriod(edu.start_date, locale)} — {formatDatePeriod(edu.end_date, locale)}
                                                </span>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-x-3 text-xs">
                                                <span className="font-semibold text-indigo-700 print:text-zinc-800">{edu.institution}</span>
                                                {edu.gpa && (
                                                    <span className="text-zinc-700">
                                                        · {t.gpaLabel} {edu.gpa}
                                                    </span>
                                                )}
                                            </div>
                                            {edu.education_desc && (
                                                <p className="text-xs text-zinc-700 mt-0.5 text-justify">
                                                    <span className="font-semibold text-zinc-800">{t.keyCoursework} </span>
                                                    {edu.education_desc}
                                                </p>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>

                            {/* 7. CERTIFICATIONS (WHEN AVAILABLE) */}
                            {initialCertifications.length > 0 && (
                                <section className="print-break-inside-avoid">
                                    <h2 className="text-xs font-bold tracking-wider text-zinc-900 uppercase border-b border-zinc-300 pb-1 mb-2">
                                        {t.certifications}
                                    </h2>
                                    <div className="space-y-1.5 text-xs">
                                        {initialCertifications.map((cert, idx) => {
                                            const safeCredUrl = sanitizeHttpUrl(cert.credential_url);
                                            return (
                                                <div key={cert.id || idx} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                                                    <div>
                                                        <span className="font-bold text-zinc-900">{cert.name}</span>
                                                        {cert.issuer && (
                                                            <span className="text-zinc-700"> — {cert.issuer}</span>
                                                        )}
                                                        {cert.credential_id && (
                                                            <span className="text-zinc-500 ml-1.5 font-mono text-[11px]">
                                                                ({t.credentialId} {cert.credential_id})
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex items-center gap-2 shrink-0">
                                                        {cert.issued_date && (
                                                            <span className="font-mono text-zinc-600 print:text-zinc-800">
                                                                {formatDatePeriod(cert.issued_date, locale)}
                                                            </span>
                                                        )}
                                                        {safeCredUrl && (
                                                            <a
                                                                href={safeCredUrl}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="text-indigo-700 print:text-zinc-900 hover:underline font-semibold text-[11px]"
                                                            >
                                                                {t.verifyCredential}
                                                            </a>
                                                        )}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </section>
                            )}
                        </div>
                    ) : (
                        /* ──────────────────────────────────────────────────────────
                            EXECUTIVE GUTTER FORMAT (2-COLUMN GUTTER ARCHITECTURE)
                        ────────────────────────────────────────────────────────── */
                        <div className="space-y-6 text-[13px] leading-relaxed">
                            {/* CANDIDATE HEADER */}
                            <header className="border-b-2 border-zinc-900 pb-5 mb-6">
                                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                                    <div>
                                        <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-zinc-900">
                                            {fullName}
                                            {hasDistinctShortName && (
                                                <span className="text-sm sm:text-base font-medium text-zinc-500 ml-2">
                                                    ({shortName})
                                                </span>
                                            )}
                                        </h1>
                                        <p className="text-sm sm:text-base font-semibold text-indigo-700 print:text-zinc-900 mt-0.5">
                                            {profile.job || "Senior Backend Developer & Systems Specialist"}
                                            {totalExperienceLabel ? ` · ${totalExperienceLabel} ${t.expSuffix}` : ''}
                                        </p>
                                        <div className="mt-2 flex flex-wrap items-center gap-2">
                                            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200 print:border-none print:p-0 print:bg-transparent">
                                                <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 print:hidden" />
                                                <span>{statusText}</span>
                                            </div>
                                            {workModeText && (
                                                <span className="text-[11px] font-medium text-zinc-600 print:text-zinc-800">
                                                    · {workModeText}
                                                </span>
                                            )}
                                            {noticeText && (
                                                <span className="text-[11px] font-medium text-zinc-600 print:text-zinc-800">
                                                    · {t.noticePeriodLabel} {noticeText}
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    {/* Contact Information */}
                                    <div className="space-y-1 text-xs text-zinc-600 print:text-zinc-900 text-left sm:text-right">
                                        {extractedLinks.email && (
                                            <div className="flex items-center sm:justify-end gap-1.5">
                                                <Mail size={12} className="text-zinc-400 print:hidden" />
                                                <a href={`mailto:${extractedLinks.email}`} className="text-indigo-600 print:text-zinc-900 hover:underline font-medium">
                                                    {extractedLinks.email}
                                                </a>
                                            </div>
                                        )}
                                        {extractedLinks.phoneRaw && (
                                            <div className="flex items-center sm:justify-end gap-1.5">
                                                <Phone size={12} className="text-zinc-400 print:hidden" />
                                                <span>{extractedLinks.phoneRaw}</span>
                                            </div>
                                        )}
                                        {profile.location && (
                                            <div className="flex items-center sm:justify-end gap-1.5">
                                                <MapPin size={12} className="text-zinc-400 print:hidden" />
                                                <span>{profile.location}</span>
                                            </div>
                                        )}
                                        {extractedLinks.github && (
                                            <div className="flex items-center sm:justify-end gap-1.5">
                                                <GithubIcon size={12} className="text-zinc-400 print:hidden" />
                                                <a href={extractedLinks.github} target="_blank" rel="noopener noreferrer" className="text-indigo-600 print:text-zinc-900 hover:underline">
                                                    {formatDisplayUrl(extractedLinks.github)}
                                                </a>
                                            </div>
                                        )}
                                        {extractedLinks.linkedin && (
                                            <div className="flex items-center sm:justify-end gap-1.5">
                                                <Globe size={12} className="text-zinc-400 print:hidden" />
                                                <a href={extractedLinks.linkedin} target="_blank" rel="noopener noreferrer" className="text-indigo-600 print:text-zinc-900 hover:underline">
                                                    {formatDisplayUrl(extractedLinks.linkedin)}
                                                </a>
                                            </div>
                                        )}
                                        <div className="flex items-center sm:justify-end gap-1.5">
                                            <ExternalLink size={12} className="text-zinc-400 print:hidden" />
                                            <a href={portfolioUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 print:text-zinc-900 hover:underline">
                                                {formatDisplayUrl(portfolioUrl)}
                                            </a>
                                        </div>
                                    </div>
                                </div>
                            </header>

                            {/* 1. EXECUTIVE SUMMARY */}
                            <section className="print-break-inside-avoid">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 border-b border-zinc-200 pb-5">
                                    <div className="md:col-span-4">
                                        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                                            {t.executiveSummary}
                                        </h2>
                                    </div>
                                    <div className="md:col-span-8">
                                        <p className="text-xs sm:text-[13px] text-zinc-700 leading-relaxed text-justify">
                                            {executiveSummary}
                                        </p>
                                    </div>
                                </div>
                            </section>

                            {/* 2. SELECTED IMPACT */}
                            {selectedImpactHighlights.length > 0 && (
                                <section className="print-break-inside-avoid">
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 border-b border-zinc-200 pb-5">
                                        <div className="md:col-span-4">
                                            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                                                {t.selectedImpact}
                                            </h2>
                                            <p className="text-[11px] text-zinc-500 mt-0.5">{t.keyHighlights}</p>
                                        </div>
                                        <div className="md:col-span-8">
                                            <ul className="list-disc list-outside pl-4 space-y-1 text-xs text-zinc-800 text-justify">
                                                {selectedImpactHighlights.map((highlight, idx) => (
                                                    <li key={idx} className="leading-relaxed font-medium">
                                                        {highlight}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </section>
                            )}

                            {/* 3. CORE COMPETENCIES & TECHNICAL STACK */}
                            <section className="print-break-inside-avoid">
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 border-b border-zinc-200 pb-5">
                                    <div className="md:col-span-4">
                                        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                                            {t.coreTechnologies}
                                        </h2>
                                        <p className="text-[11px] text-zinc-500 mt-0.5">{t.categorizedByDepth}</p>
                                    </div>
                                    <div className="md:col-span-8 space-y-3">
                                        {/* Primary Core Stack with ATS-safe hidden commas */}
                                        <div>
                                            <span className="text-xs font-bold text-zinc-900 block mb-1">
                                                {t.primaryDrivers}
                                            </span>
                                            <div className="flex flex-wrap gap-1.5">
                                                {coreStack.map((tech, idx) => (
                                                    <span
                                                        key={tech}
                                                        className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-50 text-indigo-900 border border-indigo-200 print:bg-white print:border-zinc-300"
                                                    >
                                                        {tech}
                                                        {idx < coreStack.length - 1 && (
                                                            <span className="sr-only">, </span>
                                                        )}
                                                    </span>
                                                ))}
                                            </div>
                                        </div>

                                        {/* Secondary / Infrastructure with ATS-safe hidden commas */}
                                        {secondaryStack.length > 0 && (
                                            <div>
                                                <span className="text-xs font-bold text-zinc-900 block mb-1">
                                                    {t.systemsCloudInfra}
                                                </span>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {secondaryStack.map((tech, idx) => (
                                                        <span
                                                            key={tech}
                                                            className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-100 text-zinc-800 border border-zinc-200 print:bg-white"
                                                        >
                                                            {tech}
                                                            {idx < secondaryStack.length - 1 && (
                                                                <span className="sr-only">, </span>
                                                            )}
                                                        </span>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </section>

                            {/* 4. PROFESSIONAL WORK EXPERIENCE */}
                            <section>
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 border-b border-zinc-200 pb-5">
                                    <div className="md:col-span-4">
                                        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                                            {t.workExperience}
                                        </h2>
                                    </div>
                                    <div className="md:col-span-8 space-y-5">
                                        {sortedExperiences.map((exp, idx: number) => {
                                            const contextParts = [exp.company, exp.employmentType, exp.location].filter(Boolean);
                                            return (
                                                <div key={exp.id || idx} className="print-break-inside-avoid">
                                                    <div className="text-xs font-mono font-semibold text-indigo-700 print:text-zinc-800">
                                                        {exp.period}
                                                        {exp.durationLabel ? ` (${exp.durationLabel})` : ''}
                                                    </div>
                                                    <div className="text-sm font-bold text-zinc-900 mt-0.5">
                                                        {exp.role}
                                                    </div>
                                                    <div className="text-xs font-semibold text-zinc-600">
                                                        {contextParts.join(' · ')}
                                                    </div>
                                                    <ExperienceDescription
                                                        description={exp.description}
                                                        textClassName="mt-1.5 text-xs text-zinc-700"
                                                    />

                                                    {/* Key Quantifiable Achievements */}
                                                    {exp.achievements && exp.achievements.length > 0 && (
                                                        <div className="mt-2 pt-1">
                                                            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-800 block mb-1">
                                                                {t.keyAccomplishments}
                                                            </span>
                                                            <ul className="list-disc list-outside pl-4 space-y-1 text-xs text-zinc-700 text-justify">
                                                                {exp.achievements.map((item: string, i: number) => (
                                                                    <li key={i} className="leading-relaxed">
                                                                        <span>{item}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        </div>
                                                    )}

                                                    {Array.isArray(exp.tech) && exp.tech.length > 0 && (
                                                        <div className="mt-1.5 text-[11px] text-zinc-600">
                                                            <span className="font-semibold text-zinc-800">{t.technologiesLabel} </span>
                                                            <span>{exp.tech.join(', ')}</span>
                                                        </div>
                                                    )}
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </section>

                            {/* 5. FEATURED ENGINEERING PROJECTS & IMPACT METRICS */}
                            <section>
                                <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 border-b border-zinc-200 pb-5">
                                    <div className="md:col-span-4">
                                        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                                            {t.projectsAndImpact}
                                        </h2>
                                        <p className="text-[11px] text-zinc-500 mt-0.5">{t.verifiableCodeMetrics}</p>
                                    </div>
                                    <div className="md:col-span-8 space-y-4">
                                        {projects.slice(0, 4).map((proj) => {
                                            const safeRepoUrl = sanitizeHttpUrl(proj.repo_url);
                                            const safeApiDocsUrl = sanitizeHttpUrl(proj.api_docs_url);
                                            const safeDemoUrl = sanitizeHttpUrl(proj.demo_url);
                                            return (
                                                <div key={proj.id} className="print-break-inside-avoid border-l-2 border-indigo-300 pl-3 py-0.5 print:border-zinc-400">
                                                    <div className="flex items-baseline justify-between gap-1">
                                                        <div className="text-xs font-bold text-zinc-900">
                                                            {proj.name}
                                                            {proj.company && (
                                                                <span className="font-medium text-zinc-500 ml-1.5">· {proj.company}</span>
                                                            )}
                                                        </div>
                                                        <span className="text-[11px] font-mono text-zinc-500 shrink-0">{proj.period}</span>
                                                    </div>

                                                    <ProjectDescription details={proj.details} textClassName="text-xs text-zinc-700" />

                                                    {/* Measurable Business & Engineering Impact */}
                                                    {proj.metrics && (
                                                        <div className="mt-1 text-xs text-emerald-900 print:text-zinc-900 font-semibold text-justify bg-emerald-50/80 px-2 py-0.5 rounded border border-emerald-200/60 print:bg-transparent print:border-none print:p-0">
                                                            <span>{t.impactLabel} </span>
                                                            <span>{proj.metrics}</span>
                                                        </div>
                                                    )}

                                                    {/* Stack & Verification Links (Preserved in Print) */}
                                                    <div className="mt-1.5 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                                                        <div className="text-zinc-600 print:text-zinc-800">
                                                            <span className="font-semibold text-zinc-800">{t.technologiesLabel} </span>
                                                            <span>{Array.isArray(proj.tech) ? proj.tech.join(', ') : proj.tech}</span>
                                                        </div>

                                                        <ProjectLinks
                                                            repoUrl={safeRepoUrl}
                                                            apiDocsUrl={safeApiDocsUrl}
                                                            demoUrl={safeDemoUrl}
                                                            isPrivateRepo={proj.is_private_repo}
                                                            labels={{
                                                                sourceCode: t.sourceCode,
                                                                apiDocs: t.apiDocs,
                                                                liveDemo: t.liveDemo,
                                                                ndaNote: t.ndaNote,
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </section>

                            {/* 6. EDUCATION & CREDENTIALS */}
                            <section className="print-break-inside-avoid">
                                <div className={`grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6 ${initialCertifications.length > 0 ? 'border-b border-zinc-200 pb-5' : ''}`}>
                                    <div className="md:col-span-4">
                                        <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900">
                                            {t.educationAndCredentials}
                                        </h2>
                                    </div>
                                    <div className="md:col-span-8 space-y-4">
                                        {educations.map((edu, idx: number) => (
                                            <div key={edu.id || idx}>
                                                <div className="text-xs font-mono font-semibold text-indigo-700 print:text-zinc-800">
                                                    {formatDatePeriod(edu.start_date, locale)} — {formatDatePeriod(edu.end_date, locale)}
                                                </div>
                                                <div className="text-sm font-bold text-zinc-900 mt-0.5">
                                                    {edu.degree} {t.degreeConnector} {edu.field_of_study}
                                                </div>
                                                <div className="text-xs font-semibold text-zinc-600">
                                                    {edu.institution}
                                                </div>
                                                {edu.gpa && (
                                                    <div className="text-xs text-zinc-700 mt-0.5">
                                                        <span className="font-semibold text-zinc-800">{t.cumulativeGpa} </span>
                                                        {edu.gpa}
                                                    </div>
                                                )}
                                                {edu.education_desc && (
                                                    <div className="text-xs text-zinc-600 mt-1 text-justify">
                                                        <span className="font-semibold text-zinc-800">{t.keyCoursework} </span>
                                                        {edu.education_desc}
                                                    </div>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </section>

                            {/* 7. CERTIFICATIONS (WHEN AVAILABLE) */}
                            {initialCertifications.length > 0 && (
                                <section className="print-break-inside-avoid">
                                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 sm:gap-6">
                                        <div className="md:col-span-4">
                                            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-900 flex items-center gap-1.5">
                                                <Award size={13} className="text-indigo-600 print:hidden" />
                                                <span>{t.certifications}</span>
                                            </h2>
                                        </div>
                                        <div className="md:col-span-8 space-y-2.5 text-xs">
                                            {initialCertifications.map((cert, idx) => {
                                                const safeCredUrl = sanitizeHttpUrl(cert.credential_url);
                                                return (
                                                    <div key={cert.id || idx} className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                                                        <div>
                                                            <div className="font-bold text-zinc-900">{cert.name}</div>
                                                            <div className="text-zinc-600">
                                                                {cert.issuer}
                                                                {cert.credential_id && (
                                                                    <span className="font-mono text-[11px] text-zinc-500 ml-1.5">
                                                                        · {t.credentialId} {cert.credential_id}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            {cert.issued_date && (
                                                                <span className="font-mono text-zinc-600 print:text-zinc-800">
                                                                    {formatDatePeriod(cert.issued_date, locale)}
                                                                </span>
                                                            )}
                                                            {safeCredUrl && (
                                                                <a
                                                                    href={safeCredUrl}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                    className="text-indigo-600 print:text-zinc-900 hover:underline font-semibold text-[11px]"
                                                                >
                                                                    {t.verifyCredential}
                                                                </a>
                                                            )}
                                                        </div>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    </div>
                                </section>
                            )}
                        </div>
                    )}
                </main>
            </div>

            {/* Print and A4 Layout Styles Injection */}
            <style jsx global>{`
                @media print {
                    html, body {
                        background: #ffffff !important;
                        color: #000000 !important;
                        scroll-snap-type: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                    }
                    .no-print {
                        display: none !important;
                    }
                    .print-break-inside-avoid {
                        break-inside: avoid !important;
                        page-break-inside: avoid !important;
                    }
                    @page {
                        size: A4;
                        margin: 12mm 14mm;
                    }
                    main {
                        box-shadow: none !important;
                        border: none !important;
                        margin: 0 !important;
                        padding: 0 !important;
                        max-width: 100% !important;
                        transform: none !important;
                    }
                }
            `}</style>
        </div>
    );
}
