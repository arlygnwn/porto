import React, { useState } from 'react';
import { FolderGit2, Briefcase, MapPin, CheckCircle2, ArrowUpRight, ChevronDown, ChevronUp } from 'lucide-react';
import ScrollReveal from '../ScrollReveal';
import { parseDescriptionLines } from '@/utils/text';
import { useAppContext } from '@/providers/AppProvider';
import type { ExperienceItem, ProjectItem, SiteSettingItem } from '@/types/portfolio';

interface ExperienceProps {
    isDarkMode: boolean;
    experiences: ExperienceItem[];
    projectLibrary: ProjectItem[];
    totalExperienceLabel?: string;
    sectionSetting?: SiteSettingItem | null;
    handleProjectClick: (projectId: string) => void;
}

export default function Experience({
    isDarkMode,
    experiences,
    projectLibrary,
    totalExperienceLabel,
    sectionSetting,
    handleProjectClick
}: ExperienceProps) {
    const { dict } = useAppContext();
    const t = dict.experience;
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';
    const [expandedIds, setExpandedIds] = useState<Record<string, boolean>>({});

    const toggleExpand = (key: string) => {
        setExpandedIds((prev) => ({ ...prev, [key]: !prev[key] }));
    };

    // Reverse-chronological order (most recent / active role first) for HR scanning
    const reverseChronological = [...experiences].sort((a, b) => {
        const aCurrent = !a.endDate ? 1 : 0;
        const bCurrent = !b.endDate ? 1 : 0;
        if (aCurrent !== bCurrent) return bCurrent - aCurrent;
        const timeA = a.startDate ? new Date(a.startDate).getTime() : 0;
        const timeB = b.startDate ? new Date(b.startDate).getTime() : 0;
        return timeB - timeA;
    });

    return (
        <section id="experience" className="w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative overflow-hidden">
            {/* Subtle ambient depth */}
            <div className="absolute top-1/2 left-0 w-96 h-96 bg-radial from-violet-600/8 via-transparent to-transparent rounded-full -translate-y-1/2 pointer-events-none" />

            <div className="w-full max-w-6xl mx-auto mb-8 sm:mb-12 flex flex-col sm:flex-row sm:items-end justify-between gap-4 sm:gap-6 relative z-10">
                <ScrollReveal>
                    <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                        {sectionSetting?.title || t.defaultTitle}
                    </h2>
                    <div className={`h-1 w-14 sm:w-16 mt-3 rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                    {sectionSetting?.subtitle && (
                        <p className={`text-sm sm:text-[15px] mt-3 font-normal max-w-2xl ${textMuted}`}>
                            {sectionSetting.subtitle}
                        </p>
                    )}
                </ScrollReveal>

                {experiences.length > 0 && (
                    <div className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border text-xs font-bold self-start sm:self-auto ${
                        isDarkMode
                            ? 'bg-zinc-900/80 border-zinc-800 text-zinc-200'
                            : 'bg-white border-zinc-200 text-zinc-800 shadow-xs'
                    }`}>
                        <Briefcase size={14} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                        <span>
                            {totalExperienceLabel ? `${totalExperienceLabel} ${t.experienceSuffix}` : t.careerTrack}
                        </span>
                        <span className={isDarkMode ? 'text-zinc-600' : 'text-zinc-300'}>·</span>
                        <span className={textMuted}>
                            {experiences.length} {experiences.length === 1 ? t.roleSingular : t.rolePlural}
                        </span>
                    </div>
                )}
            </div>

            {/* Vertical Reverse-Chronological Timeline */}
            <div className="w-full max-w-6xl mx-auto relative z-10">
                {reverseChronological.length > 0 ? (
                    <div className="relative pl-7 sm:pl-10 space-y-6 sm:space-y-8">
                        {/* Continuous vertical rail aligned dead-center with timeline nodes */}
                        <div className={`absolute top-2 bottom-2 left-[9px] sm:left-[11px] w-0.5 ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-300'}`} />

                        {reverseChronological.map((exp, idx) => {
                            const itemKey = exp.id || String(idx);
                            const isCurrentActive = !exp.endDate;
                            const parsedDesc = parseDescriptionLines(exp.description);
                            const explicitAchievements: string[] = Array.isArray(exp.achievements) ? exp.achievements : [];
                            const hasExplicitAchievements = explicitAchievements.length > 0;
                            const inferredBullets = parsedDesc.bullets.length > 1 ? parsedDesc.bullets : [];
                            const isLongPlainDesc = !inferredBullets.length && Boolean(exp.description && exp.description.length > 320);
                            const isExpanded = Boolean(expandedIds[itemKey]);

                            return (
                                <div key={itemKey} className="relative">
                                    {/* Timeline Node Dot: 20px on mobile (center 10px), 24px on sm+ (center 12px) */}
                                    <div
                                        className={`absolute -left-7 sm:-left-10 top-6 w-5 h-5 sm:w-6 sm:h-6 rounded-full border-[3px] z-10 transition-colors ${
                                            isCurrentActive
                                                ? 'bg-violet-600 border-violet-300 shadow-[0_0_14px_rgba(124,58,237,0.5)]'
                                                : isDarkMode
                                                    ? 'bg-zinc-950 border-zinc-700'
                                                    : 'bg-white border-zinc-300'
                                        }`}
                                    />

                                    <ScrollReveal delay={idx * 40}>
                                        <div
                                            className={`p-5 sm:p-7 rounded-2xl sm:rounded-3xl flex flex-col gap-4 sm:gap-5 relative overflow-hidden group border transition-[border-color,box-shadow,background-color] duration-200 ${
                                                isDarkMode
                                                    ? 'bg-zinc-900/80 border-zinc-800/80 hover:border-violet-500/40 hover:bg-zinc-900/95 hover:shadow-[0_10px_28px_rgb(0,0,0,0.35)]'
                                                    : 'bg-white border-zinc-200/90 hover:border-violet-600/35 hover:shadow-[0_10px_28px_rgb(0,0,0,0.06)]'
                                            }`}
                                        >
                                            {/* Header row */}
                                            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4">
                                                <div className="space-y-1">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h3 className={`font-bold text-lg sm:text-xl tracking-tight leading-snug ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                                                            {exp.role}
                                                        </h3>
                                                        {exp.employmentType && (
                                                            <span className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                                                                isDarkMode
                                                                    ? 'bg-zinc-800/80 border-zinc-700 text-zinc-300'
                                                                    : 'bg-zinc-100 border-zinc-200 text-zinc-700'
                                                            }`}>
                                                                {exp.employmentType}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                                                        <p className={`text-xs sm:text-sm font-bold tracking-wider uppercase ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                                            {exp.company}
                                                        </p>
                                                        {exp.location && (
                                                            <span className={`inline-flex items-center gap-1 text-xs font-medium ${textMuted}`}>
                                                                <MapPin size={12} />
                                                                {exp.location}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2 sm:justify-end shrink-0">
                                                    <span className={`font-mono text-xs font-semibold tracking-wide ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                                        {exp.period}
                                                    </span>
                                                    {exp.durationLabel && (
                                                        <span className={`font-mono text-[11px] px-2 py-0.5 rounded-md ${isDarkMode ? 'bg-zinc-800/80 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>
                                                            {exp.durationLabel}
                                                        </span>
                                                    )}
                                                    {isCurrentActive && (
                                                        <div className={`flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border font-mono text-[11px] font-semibold tracking-wide ${
                                                            isDarkMode
                                                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-400'
                                                                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                                                        }`}>
                                                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" /> {t.current}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Description */}
                                            {exp.description && (
                                                inferredBullets.length > 0 ? (
                                                    <div className={`text-sm sm:text-[15px] leading-relaxed text-left space-y-2 max-w-prose ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                                        {parsedDesc.leadIn && <p className="font-medium">{parsedDesc.leadIn}</p>}
                                                        <ul className="space-y-1.5">
                                                            {inferredBullets.map((item, i) => (
                                                                <li key={i} className="flex items-start gap-2">
                                                                    <CheckCircle2 size={15} className={`shrink-0 mt-1 ${isDarkMode ? 'text-violet-400/90' : 'text-violet-700/90'}`} />
                                                                    <span>{item}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2 max-w-prose">
                                                        <p className={`text-sm sm:text-[15px] font-normal leading-relaxed text-left whitespace-pre-line ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'} ${isLongPlainDesc && !isExpanded ? 'line-clamp-5' : ''}`}>
                                                            {exp.description}
                                                        </p>
                                                        {isLongPlainDesc && (
                                                            <button
                                                                type="button"
                                                                onClick={() => toggleExpand(itemKey)}
                                                                className={`inline-flex items-center gap-1 text-xs font-bold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${
                                                                    isDarkMode ? 'text-violet-400 hover:text-violet-300' : 'text-violet-700 hover:text-violet-800'
                                                                }`}
                                                            >
                                                                {isExpanded ? (
                                                                    <><span>{t.showLess}</span><ChevronUp size={14} /></>
                                                                ) : (
                                                                    <><span>{t.showMore}</span><ChevronDown size={14} /></>
                                                                )}
                                                            </button>
                                                        )}
                                                    </div>
                                                )
                                            )}

                                            {/* Structured Key Accomplishments (Left-accented HR Impact Block) */}
                                            {hasExplicitAchievements && (
                                                <div className={`space-y-2 border-l-2 pl-3.5 py-0.5 ${isDarkMode ? 'border-emerald-500/45' : 'border-emerald-600/45'}`}>
                                                    <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-emerald-400' : 'text-emerald-800'}`}>
                                                        {t.keyAccomplishments}
                                                    </h4>
                                                    <ul className={`space-y-1.5 text-sm sm:text-[15px] leading-relaxed text-left max-w-prose ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                                        {explicitAchievements.map((item, i) => (
                                                            <li key={i} className="flex items-start gap-2">
                                                                <CheckCircle2 size={15} className={`shrink-0 mt-1 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`} />
                                                                <span>{item}</span>
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </div>
                                            )}

                                            {/* Tech Stack + Linked Projects Footer */}
                                            {((exp.tech && exp.tech.length > 0) || (exp.linkedProjects && exp.linkedProjects.length > 0)) && (
                                                <div className={`flex flex-col gap-3 pt-4 border-t ${isDarkMode ? 'border-zinc-800/70' : 'border-zinc-200/80'}`}>
                                                    {exp.tech && exp.tech.length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {exp.tech.slice(0, 8).map((t: string) => (
                                                                <span
                                                                    key={t}
                                                                    className={`px-2.5 py-0.5 font-mono text-xs font-medium rounded-md ${
                                                                        isDarkMode
                                                                            ? 'bg-zinc-950/70 border border-zinc-800 text-zinc-400'
                                                                            : 'bg-zinc-50 border border-zinc-200 text-zinc-600'
                                                                    }`}
                                                                >
                                                                    {t}
                                                                </span>
                                                            ))}
                                                        </div>
                                                    )}

                                                    {exp.linkedProjects && exp.linkedProjects.length > 0 && (
                                                        <div className="flex flex-wrap items-center gap-2">
                                                            <span className={`text-[11px] font-bold uppercase tracking-wider ${textMuted}`}>
                                                                {t.systemsDelivered}
                                                            </span>
                                                            {exp.linkedProjects.map((pid: string) => (
                                                                <button
                                                                    type="button"
                                                                    key={pid}
                                                                    onClick={() => handleProjectClick(pid)}
                                                                    className={`text-[11px] font-bold tracking-wide uppercase px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                                        isDarkMode
                                                                            ? 'bg-zinc-800/70 text-zinc-200 hover:bg-violet-500/20 hover:text-violet-300'
                                                                            : 'bg-zinc-100 text-zinc-700 hover:bg-violet-100 hover:text-violet-800'
                                                                    }`}
                                                                >
                                                                    <FolderGit2 size={12} />
                                                                    <span className="truncate max-w-[14rem]">
                                                                        {projectLibrary.find(p => p.id === pid)?.name || t.projectFallback}
                                                                    </span>
                                                                    <ArrowUpRight size={12} className="opacity-70 shrink-0" />
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </div>
                                            )}
                                        </div>
                                    </ScrollReveal>
                                </div>
                            );
                        })}
                    </div>
                ) : (
                    <div className={`border border-dashed rounded-2xl p-12 text-center text-sm ${textMuted} ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                        {t.empty}
                    </div>
                )}
            </div>
        </section>
    );
}
