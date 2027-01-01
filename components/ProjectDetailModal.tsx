import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
    X,
    Calendar,
    Building2,
    GraduationCap,
    Briefcase,
    ExternalLink,
    ArrowUpRight,
    BarChart3,
    Code2,
    Layers,
    BookOpen,
    Lock,
    ZoomIn
} from 'lucide-react';
import { sanitizeHttpUrl } from '@/utils/url';
import { parseDescriptionLines } from '@/utils/text';
import { useAppContext } from '@/providers/AppProvider';
import type { ProjectItem } from '@/types/portfolio';

interface ProjectDetailModalProps {
    isOpen: boolean;
    project: ProjectItem | null;
    onClose: () => void;
    onNavigateSection?: (sectionId: string) => void;
    isDarkMode: boolean;
}

export default function ProjectDetailModal({
    isOpen,
    project,
    onClose,
    onNavigateSection,
    isDarkMode
}: ProjectDetailModalProps) {
    const { dict } = useAppContext();
    const t = dict.projectDetail;
    const [isDiagramZoomed, setIsDiagramZoomed] = useState(false);

    // Handle escape key only while open
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                if (isDiagramZoomed) {
                    setIsDiagramZoomed(false);
                } else {
                    onClose();
                }
            }
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose, isDiagramZoomed]);

    if (!project) return null;

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose();
    };

    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';
    const cardBg = isDarkMode
        ? 'bg-zinc-900/95 border-zinc-800 text-zinc-100'
        : 'bg-white/95 border-zinc-200 text-zinc-900 shadow-2xl';

    const safeRepoUrl = sanitizeHttpUrl(project.repo_url);
    const safeDemoUrl = sanitizeHttpUrl(project.demo_url);
    const safeApiDocsUrl = sanitizeHttpUrl(project.api_docs_url);
    const safeArchImgUrl = sanitizeHttpUrl(project.architecture_img_url);
    const showNdaNotice = !safeRepoUrl && (project.is_private_repo || (Boolean(project.experience_id) && !project.education_id));

    const parsedDetails = parseDescriptionLines(project.details);
    const parsedArchitecture = parseDescriptionLines(project.architecture);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={handleBackdropClick}
                    className="fixed inset-0 z-60 flex items-center justify-center p-3 sm:p-4 backdrop-blur-md bg-black/60 cursor-pointer overflow-y-auto"
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="project-detail-title"
                        initial={{ scale: 0.96, y: 16, opacity: 0 }}
                        animate={{ scale: 1, y: 0, opacity: 1 }}
                        exit={{ scale: 0.96, y: 16, opacity: 0 }}
                        transition={{ type: "spring", stiffness: 360, damping: 28 }}
                        className={`w-full max-w-2xl max-h-[calc(100dvh-1.5rem)] sm:max-h-[90vh] flex flex-col border rounded-2xl sm:rounded-3xl cursor-default relative overflow-hidden backdrop-blur-2xl ${cardBg}`}
                    >
                        {/* Background subtle glow */}
                        <div className={`absolute top-0 right-0 w-64 h-64 rounded-full blur-[80px] -z-10 pointer-events-none ${isDarkMode ? 'bg-violet-600/10' : 'bg-violet-600/5'}`} />

                        {/* Sticky Modal Header */}
                        <div className={`p-5 sm:p-6 pb-4 border-b shrink-0 ${isDarkMode ? 'border-zinc-800' : 'border-zinc-200'}`}>
                            <div className="flex justify-between items-start gap-4">
                                <div className="space-y-2 min-w-0">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <span className={`font-mono text-[11px] font-bold tracking-wider uppercase border px-2.5 py-0.5 rounded-full ${isDarkMode ? 'text-violet-300 bg-violet-500/10 border-violet-500/25' : 'text-violet-800 bg-violet-50 border-violet-200'}`}>
                                            {project.company}
                                        </span>
                                        {project.category && (
                                            <span className={`font-mono text-[11px] font-semibold tracking-wider uppercase border px-2.5 py-0.5 rounded-full ${isDarkMode ? 'text-zinc-300 bg-zinc-800/70 border-zinc-700' : 'text-zinc-700 bg-zinc-100 border-zinc-200'}`}>
                                                {project.category}
                                            </span>
                                        )}
                                    </div>

                                    <h3 id="project-detail-title" className={`text-xl sm:text-2xl font-extrabold tracking-tight leading-snug ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                                        {project.name}
                                    </h3>

                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs font-semibold">
                                        <div className={`flex items-center gap-1.5 ${textMuted}`}>
                                            <Calendar size={13} />
                                            <span>{project.period}</span>
                                        </div>
                                        {project.education_id ? (
                                            <div className={`flex items-center gap-1.5 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`}>
                                                <GraduationCap size={13} />
                                                <span>{t.academicProject}</span>
                                            </div>
                                        ) : project.experience_id ? (
                                            <div className={`flex items-center gap-1.5 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                                <Briefcase size={13} />
                                                <span>{t.professionalProject}</span>
                                            </div>
                                        ) : (
                                            <div className={`flex items-center gap-1.5 ${textMuted}`}>
                                                <Building2 size={13} />
                                                <span>{t.standalone}</span>
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <button
                                    type="button"
                                    onClick={onClose}
                                    className={`p-2 rounded-xl border transition-colors cursor-pointer shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800' : 'border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100'}`}
                                    aria-label={t.closeModal}
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Scrollable Body (Evidence First: Metrics -> Links -> Overview -> Architecture -> Stack) */}
                        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll p-5 sm:p-6 space-y-5">

                            {/* 1. Quantifiable Impact & Metrics (Top of Modal) */}
                            {project.metrics && (
                                <div className="space-y-2">
                                    <div className="flex items-center gap-2">
                                        <BarChart3 size={15} className={isDarkMode ? 'text-emerald-400' : 'text-emerald-700'} />
                                        <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-emerald-300' : 'text-emerald-800'}`}>
                                            {t.quantifiableImpact}
                                        </h4>
                                    </div>
                                    <div className={`p-4 rounded-xl border text-sm font-semibold leading-relaxed text-left ${
                                        isDarkMode
                                            ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-200'
                                            : 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                                    }`}>
                                        {project.metrics}
                                    </div>
                                </div>
                            )}

                            {/* 2. Verification Links (GitHub / API Docs / Live Demo / NDA Notice) */}
                            {(safeRepoUrl || safeDemoUrl || safeApiDocsUrl || showNdaNotice) && (
                                <div className="space-y-2.5">
                                    <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                        {t.verificationAndEndpoints}
                                    </h4>
                                    <div className="flex flex-wrap gap-2">
                                        {safeRepoUrl && (
                                            <a
                                                href={safeRepoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                    isDarkMode
                                                        ? 'bg-zinc-950/60 border-zinc-800 text-zinc-200 hover:bg-zinc-800 hover:text-white'
                                                        : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100 hover:text-black'
                                                }`}
                                            >
                                                <Code2 size={14} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                                <span>{t.sourceCode}</span>
                                                <ArrowUpRight size={13} className="opacity-70" />
                                            </a>
                                        )}
                                        {safeApiDocsUrl && (
                                            <a
                                                href={safeApiDocsUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                    isDarkMode
                                                        ? 'bg-zinc-950/60 border-zinc-800 text-zinc-200 hover:bg-zinc-800 hover:text-white'
                                                        : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100 hover:text-black'
                                                }`}
                                            >
                                                <BookOpen size={14} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                                <span>{t.apiDocsSwagger}</span>
                                                <ArrowUpRight size={13} className="opacity-70" />
                                            </a>
                                        )}
                                        {safeDemoUrl && (
                                            <a
                                                href={safeDemoUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold text-white transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                    isDarkMode
                                                        ? 'bg-violet-600 hover:bg-violet-500'
                                                        : 'bg-violet-700 hover:bg-violet-600'
                                                }`}
                                            >
                                                <ExternalLink size={14} />
                                                <span>{t.liveDemo}</span>
                                                <ArrowUpRight size={13} className="opacity-70" />
                                            </a>
                                        )}
                                    </div>
                                    {showNdaNotice && (
                                        <div className={`flex items-start gap-2.5 p-3.5 rounded-xl border text-xs leading-relaxed ${
                                            isDarkMode
                                                ? 'bg-zinc-950/60 border-zinc-800 text-zinc-400'
                                                : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                                        }`}>
                                            <Lock size={14} className={`shrink-0 mt-0.5 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`} />
                                            <span>
                                                {t.ndaNotice}
                                            </span>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 3. Overview / Problem Statement */}
                            <div className="space-y-2.5">
                                <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                    {t.overviewAndScope}
                                </h4>
                                {parsedDetails.bullets.length > 1 ? (
                                    <div className={`text-sm sm:text-[15px] leading-relaxed text-left space-y-2 max-w-prose ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                        {parsedDetails.leadIn && <p>{parsedDetails.leadIn}</p>}
                                        <ul className="list-disc list-outside pl-5 space-y-1.5">
                                            {parsedDetails.bullets.map((line, i) => (
                                                <li key={i}>{line}</li>
                                            ))}
                                        </ul>
                                    </div>
                                ) : (
                                    <p className={`text-sm sm:text-[15px] leading-relaxed whitespace-pre-wrap text-left max-w-prose ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                        {project.details}
                                    </p>
                                )}
                            </div>

                            {/* 4. Architecture & Key Engineering Decisions */}
                            {project.architecture && (
                                <div className="space-y-2.5">
                                    <div className="flex items-center gap-2">
                                        <Layers size={15} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                        <h4 className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                                            {t.architectureAndDecisions}
                                        </h4>
                                    </div>
                                    <div className={`p-4 rounded-xl border text-sm leading-relaxed text-left ${
                                        isDarkMode
                                            ? 'bg-zinc-950/70 border-zinc-800 text-zinc-300'
                                            : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                                    }`}>
                                        {parsedArchitecture.bullets.length > 1 ? (
                                            <ul className="list-disc list-outside pl-5 space-y-1.5">
                                                {parsedArchitecture.bullets.map((item, i) => (
                                                    <li key={i}>{item}</li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="whitespace-pre-wrap">{project.architecture}</p>
                                        )}
                                    </div>
                                </div>
                            )}

                            {/* Optional Architecture Diagram */}
                            {safeArchImgUrl && (
                                <div className="space-y-2">
                                    <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                        {t.architectureDiagram}
                                    </h4>
                                    <button
                                        type="button"
                                        onClick={() => setIsDiagramZoomed(true)}
                                        className={`group relative w-full rounded-xl overflow-hidden border cursor-zoom-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode ? 'border-zinc-800 bg-zinc-950' : 'border-zinc-200 bg-zinc-50'
                                        }`}
                                    >
                                        {/* eslint-disable-next-line @next/next/no-img-element */}
                                        <img
                                            src={safeArchImgUrl}
                                            alt={`${project.name} architecture diagram`}
                                            className="w-full max-h-64 object-contain p-2"
                                        />
                                        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[11px] font-semibold opacity-85 group-hover:opacity-100 transition-opacity">
                                            <ZoomIn size={12} />
                                            {t.zoom}
                                        </span>
                                    </button>
                                </div>
                            )}

                            {/* 5. Tech Stack */}
                            <div className="space-y-2.5">
                                <h4 className={`text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                    {t.technologiesUsed}
                                </h4>
                                <div className="flex flex-wrap gap-1.5">
                                    {project.tech && project.tech.map((t: string) => (
                                        <span
                                            key={t}
                                            className={`px-2.5 py-1 font-mono text-xs font-semibold rounded-md border ${isDarkMode ? 'bg-zinc-950/60 border-zinc-800 text-zinc-300' : 'bg-zinc-50 border-zinc-200 text-zinc-700'}`}
                                        >
                                            {t}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            {/* Actions / References */}
                            {(project.experience_id || project.education_id) && (
                                <div className="pt-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            const targetId = project.experience_id ? 'experience' : 'profile';
                                            if (onNavigateSection) {
                                                onNavigateSection(targetId);
                                            } else {
                                                onClose();
                                                requestAnimationFrame(() => {
                                                    document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                                });
                                            }
                                        }}
                                        className={`w-full py-3 px-4 rounded-xl border text-xs font-bold tracking-wider uppercase text-center cursor-pointer transition-colors active:scale-[0.99] flex items-center justify-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                            isDarkMode
                                                ? 'bg-violet-500/10 border-violet-500/25 text-violet-300 hover:bg-violet-500/20'
                                                : 'bg-violet-50 border-violet-200 text-violet-800 hover:bg-violet-100/80 shadow-xs'
                                        }`}
                                    >
                                        {project.experience_id ? t.viewCareerJourney : t.viewAcademicProfile}
                                    </button>
                                </div>
                            )}
                        </div>
                    </motion.div>

                    {/* Architecture Diagram Lightbox */}
                    {isDiagramZoomed && safeArchImgUrl && (
                        <div
                            role="dialog"
                            aria-modal="true"
                            aria-label={`${project.name} enlarged architecture diagram`}
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsDiagramZoomed(false);
                            }}
                            className="fixed inset-0 z-70 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md cursor-zoom-out"
                        >
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={safeArchImgUrl}
                                alt={`${project.name} architecture diagram enlarged`}
                                className="max-h-[88vh] max-w-[92vw] object-contain rounded-2xl border border-white/15 bg-zinc-950 shadow-2xl"
                            />
                        </div>
                    )}
                </motion.div>
            )}
        </AnimatePresence>
    );
}
