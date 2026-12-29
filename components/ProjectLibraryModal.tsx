import React, { useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Search, ArrowUpRight, TrendingUp, Lock, Code2, BookOpen, ExternalLink } from 'lucide-react';
import { sanitizeHttpUrl } from '@/utils/url';
import { useAppContext } from '@/providers/AppProvider';
import type { ProjectItem } from '@/types/portfolio';

interface ProjectLibraryModalProps {
    isOpen: boolean;
    onClose: () => void;
    isDarkMode: boolean;
    searchQuery: string;
    setSearchQuery: (query: string) => void;
    filteredProjects: ProjectItem[];
    onProjectClick: (projectId: string) => void;
}

export default function ProjectLibraryModal({
    isOpen,
    onClose,
    isDarkMode,
    searchQuery,
    setSearchQuery,
    filteredProjects = [],
    onProjectClick
}: ProjectLibraryModalProps) {
    const { dict } = useAppContext();
    const t = dict.projectLibrary;

    // Handle Escape key only when open
    useEffect(() => {
        if (!isOpen) return;
        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handleKeyDown);
        return () => window.removeEventListener('keydown', handleKeyDown);
    }, [isOpen, onClose]);

    const handleBackdropClick = (e: React.MouseEvent) => {
        if (e.target === e.currentTarget) onClose();
    };

    const modalBg = isDarkMode
        ? 'bg-zinc-950/95 border-zinc-800'
        : 'bg-zinc-50/95 border-zinc-200';

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    onClick={handleBackdropClick}
                    className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 md:p-6 backdrop-blur-xl bg-black/70 cursor-pointer overflow-hidden"
                >
                    <motion.div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="project-library-title"
                        initial={{ y: 36, opacity: 0, scale: 0.98 }}
                        animate={{ y: 0, opacity: 1, scale: 1 }}
                        exit={{ y: 36, opacity: 0, scale: 0.98 }}
                        transition={{ type: "spring", stiffness: 320, damping: 28 }}
                        className={`w-full max-w-6xl h-[calc(100dvh-1.5rem)] sm:h-[88vh] md:h-[85vh] border rounded-2xl sm:rounded-3xl flex flex-col cursor-default relative overflow-hidden backdrop-blur-3xl shadow-2xl ${modalBg}`}
                    >
                        {/* Subtle ambient glow */}
                        <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
                            {isDarkMode ? (
                                <>
                                    <div className="absolute top-[-20%] left-[-10%] w-[50%] aspect-square rounded-full bg-violet-900/15 blur-[100px]" />
                                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] aspect-square rounded-full bg-violet-900/10 blur-[100px]" />
                                </>
                            ) : (
                                <>
                                    <div className="absolute top-[-20%] left-[-10%] w-[50%] aspect-square rounded-full bg-violet-200/25 blur-[100px]" />
                                    <div className="absolute bottom-[-10%] right-[-10%] w-[40%] aspect-square rounded-full bg-zinc-300/20 blur-[100px]" />
                                </>
                            )}
                        </div>

                        {/* Sticky Top Bar */}
                        <div className={`p-5 sm:p-6 md:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 sm:gap-6 border-b relative z-10 shrink-0 ${isDarkMode ? 'border-zinc-800/80 bg-zinc-950/40' : 'border-zinc-200/80 bg-zinc-50/40'}`}>
                            <div>
                                <h2 id="project-library-title" className={`text-2xl sm:text-3xl font-extrabold tracking-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                                    {t.title}
                                </h2>
                                <p className={`font-mono text-xs font-semibold mt-1 uppercase tracking-wider ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                    {t.fullCatalogue} ({filteredProjects.length} {filteredProjects.length === 1 ? t.projectSingular : t.projectPlural})
                                </p>
                            </div>

                            <div className="flex items-center gap-3 flex-1 max-w-md">
                                <div className="relative w-full group">
                                    <Search size={16} className={`absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${isDarkMode ? 'text-zinc-400 group-focus-within:text-violet-400' : 'text-zinc-500 group-focus-within:text-violet-700'}`} />
                                    <input
                                        type="text"
                                        placeholder={t.searchPlaceholder}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        aria-label={t.searchAria}
                                        className={`w-full pl-10 pr-10 py-2.5 border rounded-xl font-sans text-sm transition-colors focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
                                            isDarkMode
                                                ? 'bg-zinc-900/70 border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-violet-500/60'
                                                : 'bg-white border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:border-violet-600/50 shadow-xs'
                                        }`}
                                    />
                                    <AnimatePresence>
                                        {searchQuery && (
                                            <motion.button
                                                type="button"
                                                initial={{ opacity: 0, scale: 0.85 }}
                                                animate={{ opacity: 1, scale: 1 }}
                                                exit={{ opacity: 0, scale: 0.85 }}
                                                onClick={() => setSearchQuery("")}
                                                className={`absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full transition-colors cursor-pointer ${isDarkMode ? 'text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800' : 'text-zinc-500 hover:text-zinc-800 hover:bg-zinc-100'}`}
                                                aria-label={t.clearSearch}
                                            >
                                                <X size={14} />
                                            </motion.button>
                                        )}
                                    </AnimatePresence>
                                </div>
                                <button
                                    type="button"
                                    onClick={onClose}
                                    className={`p-2.5 rounded-xl border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:bg-zinc-900' : 'border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:bg-white shadow-xs'}`}
                                    aria-label={t.closeLibrary}
                                >
                                    <X size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Scrolling Container for Projects Grid */}
                        <div className="flex-1 min-h-0 overflow-y-auto modal-scroll p-5 sm:p-6 md:p-7 relative z-10">
                            {filteredProjects.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                                    <AnimatePresence mode="popLayout">
                                        {filteredProjects.map((project) => {
                                            const summaryText = project.summary || (project.details && project.details !== 'No Description' ? project.details : null);
                                            const safeRepo = sanitizeHttpUrl(project.repo_url);
                                            const safeApiDocs = sanitizeHttpUrl(project.api_docs_url);
                                            const safeDemo = sanitizeHttpUrl(project.demo_url);
                                            const showNda = !safeRepo && (project.is_private_repo || Boolean(project.experience_id));

                                            return (
                                                <motion.div
                                                    key={project.id}
                                                    layout
                                                    role="button"
                                                    tabIndex={0}
                                                    aria-label={`Inspect ${project.name} case study`}
                                                    initial={{ opacity: 0, scale: 0.97 }}
                                                    animate={{ opacity: 1, scale: 1 }}
                                                    exit={{ opacity: 0, scale: 0.97 }}
                                                    onClick={() => onProjectClick(project.id)}
                                                    onKeyDown={(e) => {
                                                        if (e.key === 'Enter' || e.key === ' ') {
                                                            e.preventDefault();
                                                            onProjectClick(project.id);
                                                        }
                                                    }}
                                                    className={`border rounded-2xl p-5 sm:p-6 flex flex-col justify-between relative overflow-hidden group cursor-pointer transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isDarkMode
                                                            ? 'bg-zinc-900/75 border-zinc-800/80 hover:border-violet-500/45 hover:bg-zinc-900 hover:shadow-lg'
                                                            : 'bg-white border-zinc-200/90 hover:border-violet-600/35 hover:shadow-md'
                                                    }`}
                                                >
                                                    <div className="space-y-3">
                                                        <div className="flex items-start justify-between gap-2 font-sans">
                                                            <span className={`font-mono text-[11px] font-bold tracking-wider uppercase border px-2.5 py-0.5 rounded-full truncate max-w-[70%] ${isDarkMode ? 'text-violet-300 bg-violet-500/10 border-violet-500/25' : 'text-violet-800 bg-violet-50 border-violet-200'}`}>
                                                                {project.company}
                                                            </span>
                                                            <span className={`font-mono text-xs font-medium shrink-0 mt-0.5 ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>{project.period}</span>
                                                        </div>

                                                        <h3 className={`text-lg font-bold tracking-tight leading-snug ${isDarkMode ? 'text-zinc-50 group-hover:text-white' : 'text-zinc-900 group-hover:text-black'} transition-colors`}>
                                                            {project.name}
                                                        </h3>

                                                        {summaryText && (
                                                            <p className={`text-sm leading-relaxed line-clamp-2 text-left ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                                                                {summaryText}
                                                            </p>
                                                        )}

                                                        {project.metrics && (
                                                            <div className={`inline-flex items-start gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${
                                                                isDarkMode
                                                                    ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                                                    : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                                                            }`}>
                                                                <TrendingUp size={12} className="shrink-0 mt-0.5" />
                                                                <span className="line-clamp-2">{project.metrics}</span>
                                                            </div>
                                                        )}
                                                    </div>

                                                    <div className={`pt-4 mt-4 border-t flex flex-col gap-3 justify-end ${isDarkMode ? 'border-zinc-800/60' : 'border-zinc-200/80'}`}>
                                                        <div className="flex flex-wrap gap-1.5">
                                                            {project.tech && project.tech.slice(0, 4).map((t: string) => (
                                                                <span key={t} className={`px-2 py-0.5 font-mono text-[11px] font-medium rounded-md ${isDarkMode ? 'bg-zinc-800/60 text-zinc-300' : 'bg-zinc-100 text-zinc-700'}`}>{t}</span>
                                                            ))}
                                                            {project.tech && project.tech.length > 4 && (
                                                                <span className={`px-2 py-0.5 font-mono text-[11px] font-medium rounded-md ${isDarkMode ? 'bg-zinc-800/40 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>+{project.tech.length - 4}</span>
                                                            )}
                                                        </div>
                                                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs pt-0.5">
                                                            <span className={`font-semibold uppercase tracking-wider flex items-center gap-1 ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                                                {t.caseStudy}
                                                                <ArrowUpRight size={13} />
                                                            </span>
                                                            <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()} onKeyDown={(e) => e.stopPropagation()}>
                                                                {safeRepo && (
                                                                    <a
                                                                        href={safeRepo}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold uppercase transition-colors ${isDarkMode ? 'border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500/50' : 'border-zinc-200 text-zinc-700 hover:text-black hover:border-violet-600/50'}`}
                                                                    >
                                                                        <Code2 size={11} /> {t.code}
                                                                    </a>
                                                                )}
                                                                {safeApiDocs && (
                                                                    <a
                                                                        href={safeApiDocs}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold uppercase transition-colors ${isDarkMode ? 'border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500/50' : 'border-zinc-200 text-zinc-700 hover:text-black hover:border-violet-600/50'}`}
                                                                    >
                                                                        <BookOpen size={11} /> {t.api}
                                                                    </a>
                                                                )}
                                                                {safeDemo && (
                                                                    <a
                                                                        href={safeDemo}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px] font-bold uppercase transition-colors ${isDarkMode ? 'border-zinc-700 text-zinc-300 hover:text-white hover:border-violet-500/50' : 'border-zinc-200 text-zinc-700 hover:text-black hover:border-violet-600/50'}`}
                                                                    >
                                                                        <ExternalLink size={11} /> {t.demo}
                                                                    </a>
                                                                )}
                                                                {showNda && (
                                                                    <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-bold uppercase ${isDarkMode ? 'bg-zinc-800/80 text-zinc-400' : 'bg-zinc-100 text-zinc-600'}`}>
                                                                        <Lock size={10} /> {t.nda}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        </div>
                                                    </div>
                                                </motion.div>
                                            );
                                        })}
                                    </AnimatePresence>
                                </div>
                            ) : (
                                <motion.div
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className={`border rounded-2xl p-12 text-center font-sans tracking-wide space-y-4 max-w-xl mx-auto ${isDarkMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-600'}`}
                                >
                                    <div className="text-base font-medium">{t.noMatchesPrefix} <span className={isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}>&quot;{searchQuery}&quot;</span></div>
                                    <button
                                        type="button"
                                        onClick={() => setSearchQuery("")}
                                        className={`px-5 py-2 rounded-xl border text-xs font-bold tracking-wider uppercase transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'bg-violet-500/10 border-violet-500/30 text-violet-300 hover:bg-violet-500/20' : 'bg-violet-50 border-violet-200 text-violet-800 hover:bg-violet-100'}`}
                                    >
                                        {t.resetSearch}
                                    </button>
                                </motion.div>
                            )}
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
}
