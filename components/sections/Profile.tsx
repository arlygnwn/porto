import React, { useEffect, useState } from 'react';
import {
    FolderGit2,
    MapPin,
    ArrowUpRight,
    GraduationCap,
    X,
    ZoomIn,
    Award,
    Briefcase,
    Clock,
    ShieldCheck,
    Database,
    Workflow,
    Server,
    Code2
} from 'lucide-react';
import { formatDatePeriod } from '@/utils/date';
import { sanitizeHttpUrl } from '@/utils/url';
import { resolveCandidateNames } from '@/utils/text';
import { useAppContext } from '@/providers/AppProvider';
import ScrollReveal from '../ScrollReveal';
import { motion, AnimatePresence } from 'framer-motion';
import type { CertificationItem, EducationItem, EngineeringPrincipleItem, ProfileData, ProjectItem, SiteSettingItem } from '@/types/portfolio';

interface ProfileProps {
    isDarkMode: boolean;
    myProfile: ProfileData | null;
    educations: EducationItem[];
    certifications?: CertificationItem[];
    engineeringPrinciples?: EngineeringPrincipleItem[];
    sectionSetting?: SiteSettingItem | null;
    projectLibrary: ProjectItem[];
    handleProjectClick: (projectId: string) => void;
    scrollToTop: () => void;
}

function resolveProfilePicUrl(rawUrl: unknown): string | null {
    if (!rawUrl || typeof rawUrl !== 'string') return null;
    const trimmed = rawUrl.trim();
    if (!trimmed) return null;
    if (trimmed.startsWith('/') && !trimmed.startsWith('//')) return trimmed;
    return sanitizeHttpUrl(trimmed);
}

function renderPrincipleIcon(iconKey?: string | null, className = '') {
    switch ((iconKey || '').toLowerCase()) {
        case 'database': return <Database size={15} className={className} />;
        case 'workflow': return <Workflow size={15} className={className} />;
        case 'server': return <Server size={15} className={className} />;
        case 'code': return <Code2 size={15} className={className} />;
        default: return <ShieldCheck size={15} className={className} />;
    }
}

export default function Profile({
    isDarkMode,
    myProfile,
    educations,
    certifications = [],
    engineeringPrinciples = [],
    sectionSetting,
    projectLibrary,
    handleProjectClick,
}: ProfileProps) {
    const { locale, dict } = useAppContext();
    const t = dict.profile;
    const [imgError, setImgError] = useState(false);
    const [isPhotoOpen, setIsPhotoOpen] = useState(false);
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';

    useEffect(() => {
        if (!isPhotoOpen) return;
        const prevOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') setIsPhotoOpen(false);
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => {
            document.body.style.overflow = prevOverflow;
            window.removeEventListener('keydown', handleKeyDown);
        };
    }, [isPhotoOpen]);

    const { fullName, shortName, hasDistinctShortName } = resolveCandidateNames(myProfile, 'Arly');
    const profPicUrl = !imgError ? resolveProfilePicUrl(myProfile?.prof_pic) : null;
    const profileDescription = typeof myProfile?.description === 'string' ? myProfile.description.trim() : '';
    const roleFocus = myProfile?.open_to_roles || myProfile?.job || 'Backend Developer';
    const availability = myProfile?.current_status || myProfile?.availability || t.defaultAvailability;
    const noticePeriod = myProfile?.notice_period || t.defaultNoticePeriod;

    const cardSurface = isDarkMode
        ? 'bg-zinc-900/80 border-zinc-800/80 hover:border-violet-500/35'
        : 'bg-white border-zinc-200/90 hover:border-violet-600/35';

    return (
        <section id="profile" className="w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative overflow-hidden">
            {/* Subtle ambient glow */}
            <div className="absolute top-1/3 right-1/4 w-96 h-96 bg-radial from-violet-600/8 via-transparent to-transparent rounded-full pointer-events-none" />

            <ScrollReveal className="w-full max-w-6xl mx-auto mb-8 sm:mb-12 relative z-10">
                <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                    {sectionSetting?.title || t.defaultTitle}
                </h2>
                <div className={`h-1 w-14 sm:w-16 mt-3 rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
            </ScrollReveal>

            {/* Bento Grid Container */}
            <div className="w-full max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-5 relative z-10">

                {/* IDENTITY & BIO CARD - Span 2 columns */}
                <ScrollReveal delay={40} className="lg:col-span-2">
                    <div className={`h-full border rounded-2xl sm:rounded-3xl p-5 sm:p-8 flex flex-col justify-between gap-5 relative overflow-hidden transition-[border-color,box-shadow] duration-200 hover:shadow-lg ${cardSurface}`}>
                        <div className={`absolute inset-0 rounded-2xl sm:rounded-3xl opacity-60 pointer-events-none -z-10 ${isDarkMode ? 'bg-radial-[at_0%_0%] from-violet-500/10 via-transparent to-transparent' : 'bg-radial-[at_0%_0%] from-violet-600/5 via-transparent to-transparent'}`} />

                        <div className="flex flex-col sm:flex-row items-center sm:items-center gap-4 sm:gap-6">
                            <div className="relative shrink-0">
                                <div className={`p-0.5 rounded-2xl bg-linear-to-br ${isDarkMode ? 'from-violet-500/45 via-zinc-700/40 to-zinc-800/40' : 'from-violet-500/35 via-zinc-200 to-zinc-300/60'} shadow-md`}>
                                    {profPicUrl ? (
                                        <button
                                            type="button"
                                            onClick={() => setIsPhotoOpen(true)}
                                            aria-label={t.viewPhotoAria}
                                            className={`group relative w-20 h-20 sm:w-28 sm:h-28 rounded-[0.9rem] overflow-hidden flex items-center justify-center cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}
                                        >
                                            {/* eslint-disable-next-line @next/next/no-img-element */}
                                            <img
                                                src={profPicUrl}
                                                alt={fullName}
                                                onError={() => setImgError(true)}
                                                className="w-full h-full object-cover object-top transition-transform duration-300 group-hover:scale-105"
                                            />
                                            <span className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-center justify-center">
                                                <ZoomIn size={20} className="text-white opacity-0 group-hover:opacity-100 transition-opacity drop-shadow" />
                                            </span>
                                        </button>
                                    ) : (
                                        <div className={`w-20 h-20 sm:w-28 sm:h-28 rounded-[0.9rem] overflow-hidden flex items-center justify-center ${isDarkMode ? 'bg-zinc-900' : 'bg-white'}`}>
                                            <span className={`text-3xl sm:text-4xl font-extrabold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-500'}`}>
                                                {shortName.charAt(0).toUpperCase()}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div className="text-center sm:text-left space-y-1.5 sm:space-y-2 min-w-0 flex-1">
                                <div>
                                    <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                                        <h3 className={`text-2xl sm:text-3xl font-extrabold tracking-tight leading-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                                            {fullName}
                                        </h3>
                                        {hasDistinctShortName && (
                                            <span className={`font-mono text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
                                                isDarkMode
                                                    ? 'bg-violet-500/10 border-violet-500/25 text-violet-300'
                                                    : 'bg-violet-50 border-violet-200 text-violet-800'
                                            }`}>
                                                {t.knownAs} {shortName}
                                            </span>
                                        )}
                                    </div>
                                    <p className={`font-semibold text-sm sm:text-base mt-0.5 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                        {myProfile?.job || "Backend Developer"}
                                    </p>
                                </div>

                                <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                                    <span className={`inline-flex items-center gap-1.5 text-xs px-3 py-1 rounded-full border font-medium ${isDarkMode ? 'text-zinc-300 bg-zinc-950/60 border-zinc-800' : 'text-zinc-700 bg-zinc-50 border-zinc-200'}`}>
                                        <MapPin size={13} className={`shrink-0 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`} />
                                        <span className="truncate">{myProfile?.location || "Indonesia"}</span>
                                    </span>
                                    {myProfile?.work_mode && (
                                        <span className={`inline-flex items-center text-xs px-3 py-1 rounded-full border font-medium ${isDarkMode ? 'text-zinc-300 bg-zinc-950/60 border-zinc-800' : 'text-zinc-700 bg-zinc-50 border-zinc-200'}`}>
                                            {myProfile.work_mode}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>

                        {profileDescription && (
                            <div className={`pt-4 sm:pt-5 border-t ${isDarkMode ? 'border-zinc-800/70' : 'border-zinc-200/80'}`}>
                                <p className={`text-sm sm:text-[15px] leading-relaxed whitespace-pre-line text-justify ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                    {profileDescription}
                                </p>
                            </div>
                        )}
                    </div>
                </ScrollReveal>

                {/* HIRING SNAPSHOT & ENGINEERING APPROACH - Span 1 column (replaces duplicate Connect card) */}
                <ScrollReveal delay={80} className="lg:col-span-1">
                    <div className={`h-full border rounded-2xl sm:rounded-3xl p-5 sm:p-7 flex flex-col justify-between gap-5 relative overflow-hidden transition-[border-color,box-shadow] duration-200 hover:shadow-lg ${cardSurface}`}>
                        <div className={`absolute inset-0 rounded-2xl sm:rounded-3xl opacity-60 pointer-events-none -z-10 ${isDarkMode ? 'bg-radial-[at_100%_0%] from-violet-500/10 via-transparent to-transparent' : 'bg-radial-[at_100%_0%] from-violet-600/5 via-transparent to-transparent'}`} />

                        <div className="space-y-3">
                            <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                {t.hiringSnapshot}
                            </h4>
                            <div className="space-y-2 text-xs">
                                <div className={`flex items-center gap-2 font-semibold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>
                                    <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                                    <span>{availability}</span>
                                </div>
                                <div className={`flex items-center gap-2 ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                    <Briefcase size={13} className={`shrink-0 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`} />
                                    <span className="truncate">{roleFocus}</span>
                                </div>
                                <div className={`flex items-center gap-2 ${textMuted}`}>
                                    <Clock size={13} className={`shrink-0 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`} />
                                    <span>{t.noticePrefix} {noticePeriod}</span>
                                </div>
                            </div>
                        </div>

                        {engineeringPrinciples.length > 0 && (
                            <div className={`pt-4 border-t space-y-3 ${isDarkMode ? 'border-zinc-800/70' : 'border-zinc-200/80'}`}>
                                <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                    {t.engineeringApproach}
                                </h4>
                                <ul className="space-y-2.5">
                                    {engineeringPrinciples.map((principle) => (
                                        <li key={principle.id || principle.title} className="flex items-start gap-2.5">
                                            {renderPrincipleIcon(principle.icon_key, `shrink-0 mt-0.5 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`)}
                                            <div className="flex-1 text-xs leading-snug">
                                                <p className={`font-bold ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>{principle.title}</p>
                                                <p className={`text-justify ${textMuted}`}>{principle.description}</p>
                                            </div>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </ScrollReveal>

                {/* EDUCATION & CERTIFICATIONS CARD - Span 3 columns */}
                <ScrollReveal delay={120} className="lg:col-span-3">
                    <div className={`border rounded-2xl sm:rounded-3xl p-5 sm:p-8 flex flex-col gap-5 sm:gap-6 relative overflow-hidden transition-[border-color,box-shadow] duration-200 hover:shadow-lg ${cardSurface}`}>
                        <div className={`absolute inset-0 rounded-2xl sm:rounded-3xl opacity-60 pointer-events-none -z-10 ${isDarkMode ? 'bg-radial-[at_50%_100%] from-violet-500/10 via-transparent to-transparent' : 'bg-radial-[at_50%_100%] from-violet-600/5 via-transparent to-transparent'}`} />

                        <div className="flex items-center gap-3">
                            <div className={`p-2 sm:p-2.5 rounded-xl border ${isDarkMode ? 'bg-zinc-800/60 border-zinc-700/70' : 'bg-zinc-100 border-zinc-200'}`}>
                                <GraduationCap size={18} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                            </div>
                            <h4 className={`text-lg sm:text-2xl font-bold tracking-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                                {certifications.length > 0 ? t.educationAndCertifications : t.educationAndAcademics}
                            </h4>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                            {educations.length > 0 ? (
                                educations.map((edu) => (
                                    <div
                                        key={edu.id}
                                        className={`p-4 sm:p-6 border rounded-2xl flex flex-col justify-between gap-3 sm:gap-4 relative overflow-hidden group transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 ${isDarkMode
                                            ? 'bg-zinc-950/50 border-zinc-800/80 hover:border-violet-500/40'
                                            : 'bg-zinc-50/70 border-zinc-200/90 hover:border-violet-600/35'
                                            }`}
                                    >
                                        <div className="space-y-2">
                                            <div className="flex items-start justify-between gap-2 font-mono">
                                                <span className={`text-[11px] font-bold tracking-wider uppercase border px-2.5 py-0.5 rounded-full truncate ${isDarkMode ? 'text-violet-300 bg-violet-500/10 border-violet-500/25' : 'text-violet-800 bg-violet-50 border-violet-200'}`}>
                                                    {formatDatePeriod(edu.start_date, locale)} — {formatDatePeriod(edu.end_date, locale)}
                                                </span>
                                                {edu.gpa && <span className={`text-xs font-bold ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>{t.gpaLabel} {edu.gpa}</span>}
                                            </div>

                                            <div>
                                                <h5 className={`text-base sm:text-lg font-bold tracking-tight leading-snug ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                                                    {edu.degree} {t.degreeConnector} {edu.field_of_study}
                                                </h5>
                                                <p className={`text-xs sm:text-sm font-bold mt-1 uppercase tracking-wider ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                                    {edu.institution}
                                                </p>
                                            </div>
                                        </div>

                                        {edu.education_desc && (
                                            <p className={`text-sm font-normal leading-relaxed border-t pt-3 text-left ${isDarkMode ? 'border-zinc-800/60 text-zinc-400' : 'border-zinc-200/80 text-zinc-600'}`}>
                                                {edu.education_desc}
                                            </p>
                                        )}

                                        {edu.linkedProjects && edu.linkedProjects.length > 0 && (
                                            <div className="flex flex-wrap gap-2 pt-1">
                                                {edu.linkedProjects.map((pid: string) => (
                                                    <button
                                                        type="button"
                                                        key={pid}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleProjectClick(pid);
                                                        }}
                                                        className={`text-[11px] font-bold uppercase tracking-wider border px-3 py-1.5 rounded-xl flex items-center gap-1.5 cursor-pointer transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-300 hover:bg-violet-500/20 hover:text-violet-300' : 'bg-white border-zinc-200 text-zinc-700 hover:bg-violet-50 hover:text-violet-800'}`}
                                                    >
                                                        <FolderGit2 size={12} />
                                                        <span className="truncate max-w-48">{projectLibrary.find(p => p.id === pid)?.name || t.projectFallback}</span>
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                ))
                            ) : (
                                <div className={`col-span-full p-8 border border-dashed rounded-2xl text-sm font-sans text-center ${textMuted}`}>
                                    {t.noAcademicRecords}
                                </div>
                            )}
                        </div>

                        {/* Optional Certifications Sub-Grid */}
                        {certifications.length > 0 && (
                            <div className={`pt-5 border-t space-y-4 ${isDarkMode ? 'border-zinc-800/70' : 'border-zinc-200/80'}`}>
                                <div className="flex items-center gap-2">
                                    <Award size={16} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                    <h5 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                        {t.licensesAndCertifications}
                                    </h5>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
                                    {certifications.map((cert) => {
                                        const safeCredUrl = sanitizeHttpUrl(cert.credential_url);
                                        return (
                                            <div
                                                key={cert.id || cert.name}
                                                className={`p-4 rounded-xl border flex flex-col justify-between gap-2.5 ${
                                                    isDarkMode
                                                        ? 'bg-zinc-950/50 border-zinc-800/80'
                                                        : 'bg-zinc-50/80 border-zinc-200/80'
                                                }`}
                                            >
                                                <div className="space-y-1">
                                                    <h6 className={`text-sm font-bold leading-snug ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                                                        {cert.name}
                                                    </h6>
                                                    <p className={`text-xs font-semibold ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                                        {cert.issuer}
                                                    </p>
                                                    <div className={`flex flex-wrap items-center gap-2 text-xs font-mono ${textMuted}`}>
                                                        {cert.issued_date && <span>{formatDatePeriod(cert.issued_date, locale)}</span>}
                                                        {cert.credential_id && <span>ID: {cert.credential_id}</span>}
                                                    </div>
                                                </div>
                                                {safeCredUrl && (
                                                    <a
                                                        href={safeCredUrl}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        className={`inline-flex items-center gap-1 text-xs font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${
                                                            isDarkMode ? 'text-violet-400' : 'text-violet-700'
                                                        }`}
                                                    >
                                                        <span>{t.verifyCredential}</span>
                                                        <ArrowUpRight size={13} />
                                                    </a>
                                                )}
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        )}
                    </div>
                </ScrollReveal>
            </div>

            {/* Profile Picture Lightbox Modal */}
            <AnimatePresence>
                {isPhotoOpen && profPicUrl && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsPhotoOpen(false)}
                        className="fixed inset-0 z-60 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md cursor-zoom-out"
                    >
                        <motion.div
                            role="dialog"
                            aria-modal="true"
                            aria-label={`${myProfile?.name || 'Developer'} ${t.profilePictureSuffix}`}
                            initial={{ scale: 0.95, opacity: 0, y: 8 }}
                            animate={{ scale: 1, opacity: 1, y: 0 }}
                            exit={{ scale: 0.95, opacity: 0, y: 8 }}
                            transition={{ type: "spring", stiffness: 320, damping: 26 }}
                            onClick={(e) => e.stopPropagation()}
                            className="relative w-fit max-w-[90vw] flex flex-col gap-3 cursor-default"
                        >
                            <div className="flex items-center justify-between gap-4 px-1">
                                <span className="text-sm font-semibold text-zinc-200 truncate">
                                    {fullName}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setIsPhotoOpen(false)}
                                    aria-label={t.closePhotoAria}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 text-xs font-medium text-white backdrop-blur-md transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-400"
                                >
                                    <X size={14} />
                                    <span>{t.close}</span>
                                </button>
                            </div>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={profPicUrl}
                                alt={myProfile?.name || "Profile picture"}
                                className="max-h-[80vh] w-auto max-w-full object-contain rounded-2xl border border-white/10 shadow-2xl bg-zinc-950"
                            />
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </section>
    );
}
