import React from 'react';
import { FileDown, Sparkles, Mail, MapPin, Briefcase, Clock } from 'lucide-react';
import { extractProfileLinks, resolveCandidateNames, selectPrioritizedBackendSkills } from '@/utils/text';
import { useAppContext } from '@/providers/AppProvider';
import { localizePath } from '@/lib/i18n/config';
import type { ProfileData, SiteSettingItem, SkillItem } from '@/types/portfolio';

function GithubSvg({ className = "w-4 h-4" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
    );
}

function LinkedinSvg({ className = "w-4 h-4" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
            <path d="M19 0h-14c-2.76 0-5 2.24-5 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5v-14c0-2.76-2.24-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.765s.784-1.765 1.75-1.765 1.75.79 1.75 1.765-.784 1.765-1.75 1.765zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.766c1.397-2.567 5.016-2.74 5.016 1.438v5.796z" />
        </svg>
    );
}

interface HeroProps {
    isDarkMode: boolean;
    isDatabaseOnline: boolean;
    myProfile?: ProfileData | null;
    skills?: SkillItem[];
    totalExperienceLabel?: string;
    heroSetting?: SiteSettingItem | null;
    onOpenRecruiterModal?: () => void;
    onSkillClick?: (skillName: string) => void;
}

export default function Hero({
    isDarkMode,
    myProfile,
    skills = [],
    totalExperienceLabel,
    heroSetting,
    onOpenRecruiterModal,
    onSkillClick
}: HeroProps) {
    const { locale, dict } = useAppContext();
    const t = dict.hero;
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';
    const resumeHref = localizePath('/resume', locale);
    const availabilityText =
        myProfile?.current_status ||
        myProfile?.availability ||
        t.defaultAvailability;

    const { fullName, shortName, hasDistinctShortName } = resolveCandidateNames(myProfile, 'Arly');
    const candidateRole = myProfile?.job || t.defaultRole;
    const locationText = myProfile?.location || 'Indonesia';
    const workModeText = myProfile?.work_mode || 'Remote / Hybrid';
    const noticePeriodText = myProfile?.notice_period || null;

    const links = extractProfileLinks(myProfile);
    const coreSkills = selectPrioritizedBackendSkills(skills, 6);

    return (
        <section id="home" className="w-full min-h-[78svh] sm:min-h-[80vh] flex flex-col justify-center items-center px-4 sm:px-6 pt-24 md:pt-28 pb-10 sm:pb-12 relative overflow-hidden">
            <div className="space-y-5 sm:space-y-6 max-w-4xl text-center z-10">
                {/* Single Status Pill + Crisp Identity Eyebrow */}
                <div className="flex flex-col items-center gap-3">
                    <div className={`inline-flex items-center gap-2 px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full text-xs font-semibold border transition-colors ${
                        isDarkMode
                            ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                            : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    }`}>
                        <span className="relative flex h-2 w-2">
                            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                        </span>
                        <span>{availabilityText}</span>
                    </div>

                    <p className={`text-xs sm:text-sm font-bold tracking-wider uppercase ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                        {fullName}
                        {hasDistinctShortName && (
                            <span className={`font-medium normal-case tracking-normal ml-1.5 ${textMuted}`}>
                                ({shortName})
                            </span>
                        )}
                        <span className={isDarkMode ? 'text-zinc-600 mx-1.5' : 'text-zinc-400 mx-1.5'}>—</span>
                        {candidateRole}
                    </p>
                </div>

                {/* Instant-Readable Value Proposition (t = 0ms) */}
                <h1 className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                    {heroSetting?.title || t.defaultTitle}
                </h1>

                <p className={`text-sm sm:text-base lg:text-lg max-w-2xl mx-auto leading-relaxed font-normal ${textMuted}`}>
                    {myProfile?.summary?.trim() ||
                        heroSetting?.subtitle ||
                        t.defaultSubtitle}
                </p>

                {/* Clean Inline Metadata Strip (Typography over Pill Boxes) */}
                <div className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-xs sm:text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    {totalExperienceLabel && (
                        <span className="inline-flex items-center gap-1.5">
                            <Briefcase size={14} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                            <span>{totalExperienceLabel} {t.expSuffix}</span>
                        </span>
                    )}
                    {totalExperienceLabel && <span className={isDarkMode ? 'text-zinc-700' : 'text-zinc-300'} aria-hidden="true">·</span>}
                    <span className="inline-flex items-center gap-1.5">
                        <MapPin size={14} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                        <span>{locationText} ({workModeText})</span>
                    </span>
                    {noticePeriodText && (
                        <>
                            <span className={isDarkMode ? 'text-zinc-700' : 'text-zinc-300'} aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1.5">
                                <Clock size={14} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                <span>{noticePeriodText}</span>
                            </span>
                        </>
                    )}
                </div>

                {/* Primary Backend Stack Strip */}
                {coreSkills.length > 0 && (
                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-0.5">
                        <span className={`hidden sm:inline text-xs font-medium mr-1 ${textMuted}`}>
                            {t.coreStack}
                        </span>
                        {coreSkills.map((skill) => (
                            <button
                                key={skill.id || skill.skill_nm}
                                type="button"
                                onClick={() => onSkillClick?.(skill.skill_nm)}
                                className={`px-2.5 py-1 rounded-md font-mono text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'bg-violet-500/10 border-violet-500/25 text-violet-300 hover:bg-violet-500/20 hover:border-violet-400/50'
                                        : 'bg-violet-50 border-violet-200 text-violet-800 hover:bg-violet-100 hover:border-violet-300'
                                }`}
                                title={`${t.filterProjectsTitle} ${skill.skill_nm}`}
                            >
                                {skill.skill_nm}
                            </button>
                        ))}
                    </div>
                )}

                {/* Strict 2-Button CTA Hierarchy */}
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <a
                        href={resumeHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`text-xs sm:text-sm font-bold px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl inline-flex items-center gap-2 shadow-sm text-white cursor-pointer transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
                            isDarkMode
                                ? 'bg-violet-600 hover:bg-violet-500 focus-visible:ring-offset-zinc-950'
                                : 'bg-violet-700 hover:bg-violet-600 focus-visible:ring-offset-zinc-50'
                        }`}
                        aria-label={t.downloadCvAria}
                    >
                        <FileDown size={15} />
                        <span>{t.downloadCv}</span>
                    </a>

                    {onOpenRecruiterModal && (
                        <button
                            type="button"
                            onClick={onOpenRecruiterModal}
                            className={`text-xs sm:text-sm font-bold px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl inline-flex items-center gap-2 border transition-colors active:scale-[0.98] shadow-xs cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 ${
                                isDarkMode
                                    ? 'bg-zinc-900 border-zinc-700 text-zinc-100 hover:bg-zinc-800 hover:border-zinc-600 focus-visible:ring-offset-zinc-950'
                                    : 'bg-white border-zinc-300 text-zinc-900 hover:bg-zinc-100 hover:border-zinc-400 focus-visible:ring-offset-zinc-50'
                            }`}
                        >
                            <Sparkles size={15} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                            <span>{t.recruiterView}</span>
                        </button>
                    )}
                </div>

                {/* Borderless Ghost Verification Links (GitHub, LinkedIn, Email) */}
                {(links.github || links.linkedin || links.email) && (
                    <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-1 text-xs sm:text-sm font-medium">
                        {links.github && (
                            <a
                                href={links.github}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 transition-colors rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'text-zinc-400 hover:text-violet-300'
                                        : 'text-zinc-600 hover:text-violet-700'
                                }`}
                            >
                                <GithubSvg className="w-4 h-4" />
                                <span>GitHub</span>
                            </a>
                        )}
                        {links.linkedin && (
                            <a
                                href={links.linkedin}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-1.5 transition-colors rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'text-zinc-400 hover:text-violet-300'
                                        : 'text-zinc-600 hover:text-violet-700'
                                }`}
                            >
                                <LinkedinSvg className="w-4 h-4" />
                                <span>LinkedIn</span>
                            </a>
                        )}
                        {links.email && (
                            <a
                                href={`mailto:${links.email}?subject=Backend%20Developer%20Opportunity`}
                                className={`inline-flex items-center gap-1.5 transition-colors rounded-md px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'text-zinc-400 hover:text-violet-300'
                                        : 'text-zinc-600 hover:text-violet-700'
                                }`}
                            >
                                <Mail size={14} />
                                <span>{links.email}</span>
                            </a>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
}
