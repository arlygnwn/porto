import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    FileDown,
    Mail,
    Phone,
    Check,
    Copy,
    MapPin,
    GraduationCap,
    Sparkles,
    ArrowUpRight,
    Briefcase,
    ClipboardList,
    Calendar
} from 'lucide-react';
import { copyTextToClipboard, extractProfileLinks, resolveCandidateNames, selectPrioritizedBackendSkills } from '@/utils/text';
import { useAppContext } from '@/providers/AppProvider';
import { localizePath } from '@/lib/i18n/config';
import type { EducationItem, ExperienceItem, ProfileData, ProjectItem, SkillItem } from '@/types/portfolio';

function GithubSvg({ className = "w-3.5 h-3.5" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
            <path d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.531 1.032 1.531 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
        </svg>
    );
}

function LinkedinSvg({ className = "w-3.5 h-3.5" }: { className?: string }) {
    return (
        <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true">
            <path d="M19 0h-14c-2.76 0-5 2.24-5 5v14c0 2.76 2.24 5 5 5h14c2.76 0 5-2.24 5-5v-14c0-2.76-2.24-5-5-5zm-11 19h-3v-11h3v11zm-1.5-12.268c-.966 0-1.75-.79-1.75-1.765s.784-1.765 1.75-1.765 1.75.79 1.75 1.765-.784 1.765-1.75 1.765zm13.5 12.268h-3v-5.604c0-3.368-4-3.113-4 0v5.604h-3v-11h3v1.766c1.397-2.567 5.016-2.74 5.016 1.438v5.796z" />
        </svg>
    );
}

interface RecruiterQuickViewModalProps {
    isOpen: boolean;
    onClose: () => void;
    isDarkMode: boolean;
    myProfile: ProfileData | null;
    skills: SkillItem[];
    experiences?: ExperienceItem[];
    projectLibrary: ProjectItem[];
    educations: EducationItem[];
    totalExperienceLabel?: string;
    onProjectClick?: (projectId: string) => void;
}

export default function RecruiterQuickViewModal({
    isOpen,
    onClose,
    isDarkMode,
    myProfile,
    skills = [],
    experiences = [],
    projectLibrary = [],
    educations = [],
    totalExperienceLabel,
    onProjectClick
}: RecruiterQuickViewModalProps) {
    const { locale, dict } = useAppContext();
    const t = dict.recruiterModal;
    const [copiedEmail, setCopiedEmail] = useState(false);
    const [copiedBrief, setCopiedBrief] = useState(false);

    // Handle Escape key only while open
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    const resumeHref = localizePath('/resume', locale);
    const links = extractProfileLinks(myProfile);
    const { fullName, shortName, hasDistinctShortName } = resolveCandidateNames(myProfile, 'Arly');
    const email = links.email || myProfile?.email || '';
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';

    const topSkills = selectPrioritizedBackendSkills(skills, 8);
    const topProjects = projectLibrary.slice(0, 3);
    const latestEdu = educations[0];

    const recentExperiences = [...experiences]
        .sort((a, b) => {
            const aCurrent = !a.endDate ? 1 : 0;
            const bCurrent = !b.endDate ? 1 : 0;
            if (aCurrent !== bCurrent) return bCurrent - aCurrent;
            const aTime = a.startDate ? new Date(a.startDate).getTime() : 0;
            const bTime = b.startDate ? new Date(b.startDate).getTime() : 0;
            return bTime - aTime;
        })
        .slice(0, 2);

    const handleCopyEmail = async (e: React.MouseEvent) => {
        e.stopPropagation();
        if (!email) return;
        const ok = await copyTextToClipboard(email);
        if (ok) {
            setCopiedEmail(true);
            setTimeout(() => setCopiedEmail(false), 2000);
        }
    };

    const handleCopyBrief = async (e: React.MouseEvent) => {
        e.stopPropagation();

        const origin = typeof window !== 'undefined' ? window.location.origin : 'https://arly.tigaempat.com';
        const briefLines = [
            `${t.briefCandidate}: ${fullName}${hasDistinctShortName ? ` (${t.briefPreferred}: ${shortName})` : ''} — ${myProfile?.job || 'Backend Developer'}`,
            totalExperienceLabel ? `${t.briefExperience}: ${totalExperienceLabel}` : null,
            `${t.briefLocationMode}: ${myProfile?.location || 'Indonesia'}${myProfile?.work_mode ? ` (${myProfile.work_mode})` : ''}`,
            `${t.briefStatus}: ${myProfile?.current_status || myProfile?.availability || dict.hero.defaultAvailability}`,
            myProfile?.notice_period ? `${t.briefNoticePeriod}: ${myProfile.notice_period}` : null,
            topSkills.length > 0 ? `${t.briefCoreStack}: ${topSkills.map((s) => s.skill_nm).join(', ')}` : null,
            recentExperiences.length > 0
                ? `${t.briefRecentRole}: ${recentExperiences[0].role} ${t.briefAt} ${recentExperiences[0].company} (${recentExperiences[0].period})`
                : null,
            topProjects.length > 0
                ? `${t.briefKeyProjects}: ${topProjects.map((p) => `${p.name}${p.metrics ? ` [${p.metrics}]` : ''}`).join(' | ')}`
                : null,
            `${t.briefPortfolio}: ${origin}${localizePath('/', locale)}`,
            `${t.briefResume}: ${origin}${resumeHref}`,
            email ? `Email: ${email}` : null,
            links.github ? `GitHub: ${links.github}` : null,
            links.linkedin ? `LinkedIn: ${links.linkedin}` : null,
        ].filter(Boolean);

        const ok = await copyTextToClipboard(briefLines.join('\n'));
        if (ok) {
            setCopiedBrief(true);
            setTimeout(() => setCopiedBrief(false), 2500);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={(e) => {
                        if (e.target === e.currentTarget) onClose();
                    }}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 backdrop-blur-md bg-black/60 cursor-pointer overflow-y-auto"
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="recruiter-quick-view-title"
                        initial={{ scale: 0.96, y: 16, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.96, y: 16, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className={`w-full max-w-3xl border rounded-2xl sm:rounded-3xl p-5 sm:p-6 md:p-7 cursor-default relative overflow-hidden backdrop-blur-2xl shadow-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] flex flex-col ${
                            isDarkMode
                                ? 'bg-zinc-900/95 border-zinc-800 text-zinc-100'
                                : 'bg-white/95 border-zinc-200 text-zinc-900'
                        }`}
                    >
                        {/* Background glow orb */}
                        <div className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-[100px] -z-10 pointer-events-none ${
                            isDarkMode ? 'bg-violet-600/10' : 'bg-violet-600/5'
                        }`} />

                        {/* Sticky Modal Header */}
                        <div className={`flex items-start justify-between pb-3.5 sm:pb-4 border-b shrink-0 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                            <div>
                                <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[11px] font-bold tracking-wider uppercase border ${
                                    isDarkMode
                                        ? 'bg-violet-500/10 border-violet-500/25 text-violet-300'
                                        : 'bg-violet-50 border-violet-200 text-violet-700'
                                }`}>
                                    <Sparkles size={12} />
                                    {t.badge}
                                </div>
                                <div className="flex flex-wrap items-baseline gap-2 mt-2">
                                    <h2 id="recruiter-quick-view-title" className="text-xl sm:text-2xl md:text-3xl font-extrabold tracking-tight">
                                        {fullName}
                                    </h2>
                                    {hasDistinctShortName && (
                                        <span className={`font-mono text-xs font-semibold ${textMuted}`}>
                                            ({shortName})
                                        </span>
                                    )}
                                </div>
                                <p className={`text-xs sm:text-sm font-bold ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                    {myProfile?.job || "Backend Developer"}
                                    {totalExperienceLabel ? ` · ${totalExperienceLabel} ${t.expSuffix}` : ''}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={onClose}
                                className={`p-2 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800'
                                        : 'border-zinc-200 text-zinc-600 hover:text-black hover:bg-zinc-100'
                                }`}
                                aria-label={t.closeModal}
                            >
                                <X size={16} />
                            </button>
                        </div>

                        {/* Scrollable Content Body */}
                        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll space-y-4 sm:space-y-5 pt-4 pb-2 pr-1.5">

                            {/* Availability & Location Status */}
                            <div className={`flex flex-wrap items-center justify-between gap-3 p-3.5 sm:p-4 rounded-xl border text-xs font-semibold ${
                                isDarkMode
                                    ? 'bg-emerald-500/10 border-emerald-500/20'
                                    : 'bg-emerald-50/80 border-emerald-200'
                            }`}>
                                <div className="flex items-center gap-2">
                                    <span className="relative flex h-2 w-2">
                                        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                        <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                    </span>
                                    <span className={isDarkMode ? 'text-emerald-300' : 'text-emerald-800'}>
                                        {myProfile?.current_status || myProfile?.availability || "Open to Backend Developer Roles"}
                                    </span>
                                </div>
                                <div className={`flex flex-wrap items-center gap-3 ${textMuted}`}>
                                    <span className="flex items-center gap-1.5">
                                        <MapPin size={14} />
                                        <span>
                                            {myProfile?.location || "Indonesia"}
                                            {myProfile?.work_mode ? ` · ${myProfile.work_mode}` : ' · Remote / Hybrid'}
                                        </span>
                                    </span>
                                    {myProfile?.notice_period && (
                                        <span className={`font-mono text-[11px] px-2 py-0.5 rounded-md border ${
                                            isDarkMode
                                                ? 'border-emerald-500/25 text-emerald-300'
                                                : 'border-emerald-300 text-emerald-800'
                                        }`}>
                                            {myProfile.notice_period}
                                        </span>
                                    )}
                                </div>
                            </div>

                            {/* Primary Recruiter Action Buttons */}
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <a
                                    href={resumeHref}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl text-xs font-bold tracking-wider uppercase text-white shadow-sm transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                        isDarkMode
                                            ? 'bg-violet-600 hover:bg-violet-500'
                                            : 'bg-violet-700 hover:bg-violet-600'
                                    }`}
                                >
                                    <FileDown size={15} />
                                    {t.resumePdf}
                                </a>

                                <button
                                    type="button"
                                    onClick={handleCopyBrief}
                                    className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                        isDarkMode
                                            ? 'bg-zinc-800/80 border-zinc-700 text-zinc-200 hover:bg-zinc-700'
                                            : 'bg-zinc-100 border-zinc-300 text-zinc-800 hover:bg-zinc-200'
                                    }`}
                                >
                                    {copiedBrief ? <Check size={15} className="text-emerald-500" /> : <ClipboardList size={15} />}
                                    <span>{copiedBrief ? t.copiedForAts : t.copyBrief}</span>
                                </button>

                                {email && (
                                    <button
                                        type="button"
                                        onClick={handleCopyEmail}
                                        className={`flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl border text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode
                                                ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                                                : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100'
                                        }`}
                                    >
                                        {copiedEmail ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                                        <span>{copiedEmail ? t.emailCopied : t.copyEmail}</span>
                                    </button>
                                )}
                            </div>

                            {/* Direct Reach Channels */}
                            <div className="flex flex-wrap gap-2 text-xs">
                                {email && (
                                    <a
                                        href={`mailto:${email}?subject=Backend%20Developer%20Opportunity`}
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode ? 'border-zinc-800 hover:border-violet-500/40 text-zinc-300' : 'border-zinc-200 hover:border-violet-600/40 text-zinc-700'
                                        }`}
                                    >
                                        <Mail size={13} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                        <span>{email}</span>
                                    </a>
                                )}
                                {links.github && (
                                    <a
                                        href={links.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode ? 'border-zinc-800 hover:border-violet-500/40 text-zinc-300' : 'border-zinc-200 hover:border-violet-600/40 text-zinc-700'
                                        }`}
                                    >
                                        <GithubSvg />
                                        <span>GitHub</span>
                                    </a>
                                )}
                                {links.linkedin && (
                                    <a
                                        href={links.linkedin}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode ? 'border-zinc-800 hover:border-violet-500/40 text-zinc-300' : 'border-zinc-200 hover:border-violet-600/40 text-zinc-700'
                                        }`}
                                    >
                                        <LinkedinSvg />
                                        <span>LinkedIn</span>
                                    </a>
                                )}
                                {links.phoneDigits && (
                                    <a
                                        href={`https://wa.me/${links.phoneDigits}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode ? 'border-zinc-800 hover:border-emerald-500/40 text-zinc-300' : 'border-zinc-200 hover:border-emerald-500/40 text-zinc-700'
                                        }`}
                                    >
                                        <Phone size={13} className="text-emerald-500" />
                                        <span>WhatsApp</span>
                                    </a>
                                )}
                                {links.calendar && (
                                    <a
                                        href={links.calendar}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode ? 'border-violet-500/40 bg-violet-500/10 text-violet-300 hover:bg-violet-500/20' : 'border-violet-300 bg-violet-50 text-violet-800 hover:bg-violet-100'
                                        }`}
                                    >
                                        <Calendar size={13} />
                                        <span>{t.scheduleCall}</span>
                                    </a>
                                )}
                            </div>

                            {/* Backend-Prioritized Core Tech Stack */}
                            {topSkills.length > 0 && (
                                <div className="space-y-2">
                                    <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                        {t.coreStackHeading}
                                    </h4>
                                    <div className="flex flex-wrap gap-1.5">
                                        {topSkills.map((s, idx) => (
                                            <span
                                                key={s.id || idx}
                                                className={`px-2.5 py-1 text-xs font-mono font-semibold rounded-md border ${
                                                    isDarkMode
                                                        ? 'bg-zinc-950/60 border-zinc-800 text-zinc-300'
                                                        : 'bg-zinc-100 border-zinc-200 text-zinc-700'
                                                }`}
                                            >
                                                {s.skill_nm}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Recent Work Experience */}
                            {recentExperiences.length > 0 && (
                                <div className="space-y-2.5">
                                    <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                        {t.recentExperienceHeading}
                                    </h4>
                                    <div className="space-y-2">
                                        {recentExperiences.map((exp, idx) => (
                                            <div
                                                key={exp.id || idx}
                                                className={`p-3.5 rounded-xl border flex items-start gap-3 text-xs ${
                                                    isDarkMode ? 'border-zinc-800 bg-zinc-950/40' : 'border-zinc-200 bg-zinc-50/70'
                                                }`}
                                            >
                                                <div className={`p-2 rounded-lg border shrink-0 ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-violet-400' : 'bg-zinc-100 border-zinc-200 text-violet-700'}`}>
                                                    <Briefcase size={14} />
                                                </div>
                                                <div className="min-w-0 flex-1">
                                                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                                                        <p className="font-bold text-sm">
                                                            {exp.role} <span className={textMuted}>@ {exp.company}</span>
                                                        </p>
                                                        <span className={`font-mono text-xs ${textMuted}`}>{exp.period}</span>
                                                    </div>
                                                    {exp.description && (
                                                        <p className={`mt-1 line-clamp-2 ${textMuted}`}>{exp.description}</p>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Key Projects Highlight */}
                            {topProjects.length > 0 && (
                                <div className="space-y-2.5">
                                    <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                        {t.notableProjectsHeading}
                                    </h4>
                                    <div className="space-y-2">
                                        {topProjects.map((p) => (
                                            <button
                                                type="button"
                                                key={p.id}
                                                onClick={() => {
                                                    if (onProjectClick) {
                                                        onClose();
                                                        onProjectClick(p.id);
                                                    }
                                                }}
                                                className={`w-full text-left p-3.5 rounded-xl border transition-colors cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-2 group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                    isDarkMode
                                                        ? 'bg-zinc-950/40 border-zinc-800/80 hover:border-violet-500/45 hover:bg-zinc-800/40'
                                                        : 'bg-zinc-50/80 border-zinc-200 hover:border-violet-600/40 hover:bg-zinc-100/80'
                                                }`}
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex flex-wrap items-center gap-2">
                                                        <h5 className={`text-sm font-bold transition-colors ${isDarkMode ? 'group-hover:text-violet-300' : 'group-hover:text-violet-700'}`}>
                                                            {p.name}
                                                        </h5>
                                                        <span className={`text-[11px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full border ${
                                                            isDarkMode ? 'border-zinc-800 text-zinc-400' : 'border-zinc-200 text-zinc-600'
                                                        }`}>
                                                            {p.company}
                                                        </span>
                                                    </div>
                                                    <p className={`text-xs mt-1 line-clamp-1 ${textMuted}`}>
                                                        {p.metrics || p.summary || p.details}
                                                    </p>
                                                </div>
                                                <span className={`text-xs font-semibold flex items-center gap-1 shrink-0 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                                    {t.inspect} <ArrowUpRight size={13} />
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Education Highlight */}
                            {latestEdu && (
                                <div className={`p-3.5 rounded-xl border flex items-center gap-3 text-xs ${isDarkMode ? 'border-zinc-800 bg-zinc-950/30' : 'border-zinc-200 bg-zinc-50/70'}`}>
                                    <div className={`p-2 rounded-lg border ${isDarkMode ? 'bg-zinc-800 border-zinc-700 text-violet-400' : 'bg-zinc-100 border-zinc-200 text-violet-700'}`}>
                                        <GraduationCap size={16} />
                                    </div>
                                    <div className="flex-1">
                                        <p className="font-bold">{latestEdu.degree} {t.degreeConnector} {latestEdu.field_of_study}</p>
                                        <p className={textMuted}>{latestEdu.institution} {latestEdu.gpa && `• ${t.gpaLabel} ${latestEdu.gpa}`}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
