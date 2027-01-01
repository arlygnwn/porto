import React, { useMemo, useState } from 'react';
import { ArrowUpRight, FolderGit2, Code2, ExternalLink, Lock, TrendingUp, BookOpen, Star } from 'lucide-react';
import ScrollReveal from '../ScrollReveal';
import { sanitizeHttpUrl } from '@/utils/url';
import { useAppContext } from '@/providers/AppProvider';
import type { ProjectItem, SiteSettingItem } from '@/types/portfolio';

interface ProjectsProps {
    isDarkMode: boolean;
    projects: ProjectItem[];
    sectionSetting?: SiteSettingItem | null;
    onProjectClick: (projectId: string) => void;
    onExploreClick: () => void;
}

type ProjectFilter = 'all' | 'professional' | 'standalone' | 'academic';

export default function Projects({
    isDarkMode,
    projects = [],
    sectionSetting,
    onProjectClick,
    onExploreClick
}: ProjectsProps) {
    const { dict } = useAppContext();
    const t = dict.projects;
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';
    const [activeFilter, setActiveFilter] = useState<ProjectFilter>('all');

    const availableFilters = useMemo(() => {
        const hasProf = projects.some((p) => Boolean(p.experience_id) && !p.education_id);
        const hasStandalone = projects.some((p) => !p.experience_id && !p.education_id);
        const hasAcademic = projects.some((p) => Boolean(p.education_id));

        const filters: Array<{ key: ProjectFilter; label: string }> = [{ key: 'all', label: t.filterAll }];
        if (hasProf) filters.push({ key: 'professional', label: t.filterProfessional });
        if (hasStandalone) filters.push({ key: 'standalone', label: t.filterStandalone });
        if (hasAcademic) filters.push({ key: 'academic', label: t.filterAcademic });
        return filters;
    }, [projects, t]);

    const filteredProjects = useMemo(() => {
        if (activeFilter === 'professional') return projects.filter((p) => Boolean(p.experience_id) && !p.education_id);
        if (activeFilter === 'standalone') return projects.filter((p) => !p.experience_id && !p.education_id);
        if (activeFilter === 'academic') return projects.filter((p) => Boolean(p.education_id));
        return projects;
    }, [projects, activeFilter]);

    // Showcase top 6 projects in a balanced 3-column grid (no orphan cards)
    const showcaseProjects = filteredProjects.slice(0, 6);

    return (
        <section
            id="project"
            className="w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative overflow-hidden"
        >
            {/* Header Area */}
            <ScrollReveal className="mb-8 sm:mb-12 flex flex-col md:flex-row md:items-end justify-between gap-4 sm:gap-6 w-full max-w-6xl mx-auto relative z-10">
                <div>
                    <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                        {sectionSetting?.title || t.defaultTitle}
                    </h2>
                    <div className={`h-1 w-14 sm:w-16 mt-3 rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                    {sectionSetting?.subtitle && (
                        <p className={`text-sm sm:text-[15px] mt-3 font-normal max-w-2xl ${textMuted}`}>
                            {sectionSetting.subtitle}
                        </p>
                    )}
                </div>

                {/* Category Filter Pills */}
                {availableFilters.length > 2 && (
                    <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label={t.filterAria}>
                        {availableFilters.map((f) => {
                            const isActive = activeFilter === f.key;
                            return (
                                <button
                                    key={f.key}
                                    type="button"
                                    aria-pressed={isActive}
                                    onClick={() => setActiveFilter(f.key)}
                                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                        isActive
                                            ? (isDarkMode
                                                ? 'bg-violet-600/20 border-violet-500/50 text-violet-300'
                                                : 'bg-violet-700 border-violet-700 text-white')
                                            : (isDarkMode
                                                ? 'bg-zinc-900/80 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700'
                                                : 'bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300')
                                    }`}
                                >
                                    {f.label}
                                </button>
                            );
                        })}
                    </div>
                )}
            </ScrollReveal>

            {/* Uniform 3-Column Grid Area */}
            <div className="relative w-full max-w-6xl mx-auto flex flex-col items-center gap-8 sm:gap-10 z-10">
                <div className="relative grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5 w-full mx-auto">
                    {showcaseProjects.map((project, idx) => {
                        const safeRepo = sanitizeHttpUrl(project.repo_url);
                        const safeApiDocs = sanitizeHttpUrl(project.api_docs_url);
                        const safeDemo = sanitizeHttpUrl(project.demo_url);
                        const showNdaBadge = !safeRepo && (project.is_private_repo || (Boolean(project.experience_id) && !project.education_id));
                        const cardSummary = project.summary || (project.details && project.details !== 'No Description' ? project.details : null);
                        const techList = Array.isArray(project.tech) ? project.tech.filter((t: string) => t !== 'No Skill Added') : [];

                        return (
                            <ScrollReveal
                                key={project.id}
                                delay={idx * 40}
                                role="button"
                                tabIndex={0}
                                aria-label={`${t.inspectCaseStudyPrefix} ${project.name}${t.inspectCaseStudySuffix ? ` ${t.inspectCaseStudySuffix}` : ''}`}
                                onClick={() => onProjectClick(project.id)}
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter' || e.key === ' ') {
                                        e.preventDefault();
                                        onProjectClick(project.id);
                                    }
                                }}
                                className={`border rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden group cursor-pointer
                                    transition-[border-color,box-shadow,background-color,transform] duration-200 hover:-translate-y-0.5
                                    focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500
                                    ${isDarkMode
                                        ? 'bg-zinc-900/80 border-zinc-800/80 hover:border-violet-500/45 hover:bg-zinc-900/95 hover:shadow-[0_10px_28px_rgb(0,0,0,0.4)]'
                                        : 'bg-white border-zinc-200/90 hover:border-violet-600/35 hover:shadow-[0_10px_28px_rgb(0,0,0,0.06)]'
                                    }
                                `}
                            >
                                {/* Subtle ambient hover glow */}
                                <div className={`absolute inset-0 rounded-2xl sm:rounded-3xl opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none -z-10 ${isDarkMode ? 'bg-radial-[at_0%_100%] from-violet-500/10 via-transparent to-transparent' : 'bg-radial-[at_0%_100%] from-violet-600/5 via-transparent to-transparent'}`} />

                                <div className="space-y-3">
                                    <div className="flex items-start justify-between gap-2">
                                        <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                                            <span className={`font-mono text-[11px] font-bold tracking-wider uppercase border px-2.5 py-0.5 rounded-full truncate max-w-48 ${isDarkMode ? 'text-violet-300 bg-violet-500/10 border-violet-500/25' : 'text-violet-800 bg-violet-50 border-violet-200'}`}>
                                                {project.company}
                                            </span>
                                            {project.is_featured && (
                                                <span className={`inline-flex items-center gap-1 font-mono text-[11px] font-semibold uppercase px-2 py-0.5 rounded-full border ${isDarkMode ? 'border-amber-500/30 bg-amber-500/10 text-amber-300' : 'border-amber-300 bg-amber-50 text-amber-800'}`}>
                                                    <Star size={10} className="fill-current" />
                                                    {t.featured}
                                                </span>
                                            )}
                                            {project.category && (
                                                <span className={`font-mono text-[11px] font-medium uppercase px-2 py-0.5 rounded-full border ${isDarkMode ? 'border-zinc-800 text-zinc-400 bg-zinc-950/60' : 'border-zinc-200 text-zinc-600 bg-zinc-50'}`}>
                                                    {project.category}
                                                </span>
                                            )}
                                        </div>
                                        <span className={`font-mono text-xs font-medium shrink-0 mt-0.5 ${textMuted}`}>
                                            {project.period}
                                        </span>
                                    </div>

                                    <h3 className={`text-lg sm:text-xl font-bold tracking-tight leading-snug ${isDarkMode ? 'text-zinc-50 group-hover:text-white' : 'text-zinc-900 group-hover:text-black'} transition-colors duration-200`}>
                                        {project.name}
                                    </h3>

                                    {cardSummary && (
                                        <p className={`text-sm leading-relaxed line-clamp-2 text-left ${textMuted}`}>
                                            {cardSummary}
                                        </p>
                                    )}

                                    {project.metrics && (
                                        <div className={`inline-flex items-start gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold text-left ${
                                            isDarkMode
                                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                        }`}>
                                            <TrendingUp size={13} className="shrink-0 mt-0.5" />
                                            <span className="line-clamp-2">{project.metrics}</span>
                                        </div>
                                    )}
                                </div>

                                <div className={`pt-4 mt-5 border-t flex flex-col gap-3 justify-end ${isDarkMode ? 'border-zinc-800/60' : 'border-zinc-200/80'}`}>
                                    <div className="flex flex-wrap gap-1.5">
                                        {techList.slice(0, 5).map((t: string) => (
                                            <span
                                                key={t}
                                                className={`px-2 py-0.5 font-mono text-[11px] font-medium rounded-md transition-colors ${
                                                    isDarkMode
                                                        ? 'bg-zinc-800/60 text-zinc-300 group-hover:bg-zinc-800'
                                                        : 'bg-zinc-100 text-zinc-700 group-hover:bg-zinc-200/80'
                                                }`}
                                            >
                                                {t}
                                            </span>
                                        ))}
                                        {techList.length > 5 && (
                                            <span className={`px-2 py-0.5 font-mono text-[11px] font-medium rounded-md ${
                                                isDarkMode ? 'bg-zinc-800/40 text-zinc-400' : 'bg-zinc-100 text-zinc-600'
                                            }`}>
                                                +{techList.length - 5}
                                            </span>
                                        )}
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                                        <span className={`font-semibold uppercase tracking-wider flex items-center gap-1 ${isDarkMode ? 'text-violet-400 group-hover:text-violet-300' : 'text-violet-700 group-hover:text-violet-800'}`}>
                                            {t.caseStudy} <ArrowUpRight size={14} />
                                        </span>

                                        <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                                            {safeRepo && (
                                                <a
                                                    href={safeRepo}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isDarkMode
                                                            ? 'border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500/50'
                                                            : 'border-zinc-200 text-zinc-700 hover:text-black hover:border-violet-600/50'
                                                    }`}
                                                >
                                                    <Code2 size={11} />
                                                    <span>{t.code}</span>
                                                </a>
                                            )}
                                            {safeApiDocs && (
                                                <a
                                                    href={safeApiDocs}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isDarkMode
                                                            ? 'border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500/50'
                                                            : 'border-zinc-200 text-zinc-700 hover:text-black hover:border-violet-600/50'
                                                    }`}
                                                >
                                                    <BookOpen size={11} />
                                                    <span>{t.apiDocs}</span>
                                                </a>
                                            )}
                                            {safeDemo && (
                                                <a
                                                    href={safeDemo}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border text-[11px] font-bold uppercase tracking-wider transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isDarkMode
                                                            ? 'border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500/50'
                                                            : 'border-zinc-200 text-zinc-700 hover:text-black hover:border-violet-600/50'
                                                    }`}
                                                >
                                                    <ExternalLink size={11} />
                                                    <span>{t.demo}</span>
                                                </a>
                                            )}
                                            {showNdaBadge && (
                                                <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase tracking-wider ${
                                                    isDarkMode ? 'bg-zinc-800/80 text-zinc-400' : 'bg-zinc-100 text-zinc-600'
                                                }`}>
                                                    <Lock size={11} />
                                                    <span>{t.nda}</span>
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            </ScrollReveal>
                        );
                    })}
                </div>

                {/* Explore More Button */}
                {projects.length > 6 && (
                    <button
                        type="button"
                        onClick={onExploreClick}
                        className={`px-6 py-3 rounded-xl border text-xs font-extrabold tracking-wider uppercase transition-colors active:scale-[0.98] shadow-xs cursor-pointer flex items-center gap-2.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                            isDarkMode
                                ? 'bg-zinc-900 border-zinc-800 text-zinc-100 hover:border-violet-500/40 hover:bg-zinc-800'
                                : 'bg-white border-zinc-200 text-zinc-800 hover:border-violet-600/40 hover:bg-zinc-50'
                        }`}
                    >
                        <FolderGit2 size={16} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                        {t.exploreFullLibrary}
                        <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-100 text-zinc-600'}`}>
                            {projects.length}
                        </span>
                    </button>
                )}
            </div>
        </section>
    );
}
