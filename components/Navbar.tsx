import React, { useEffect, useState } from 'react';
import { Home, Briefcase, FolderGit2, Code, User, Mail, Sun, Moon, FileText, Sparkles, Menu, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAppContext } from '@/providers/AppProvider';

function resolveMenuIcon(iconKey?: string | null): React.ReactNode {
    switch ((iconKey || '').toLowerCase()) {
        case 'briefcase': return <Briefcase size={13} />;
        case 'folder': return <FolderGit2 size={13} />;
        case 'code': return <Code size={13} />;
        case 'user': return <User size={13} />;
        case 'mail': return <Mail size={13} />;
        case 'sparkles': return <Sparkles size={13} />;
        default: return <Home size={13} />;
    }
}

export default function Navbar() {
    const {
        activeSection,
        setActiveSection,
        startManualScroll,
        isDarkMode,
        setIsDarkMode,
        setIsRecruiterModalOpen,
        navMenus,
        brandName,
        brandTag
    } = useAppContext();
    const pathname = usePathname();
    const router = useRouter();
    const [mobileMenuPath, setMobileMenuPath] = useState<string | null>(null);
    const [scrollProgress, setScrollProgress] = useState(0);
    const isMobileMenuOpen = mobileMenuPath === pathname;

    const closeMobileMenu = () => setMobileMenuPath(null);

    const resolvedLinks = navMenus.map((m) => ({
        label: m.label,
        id: m.target_id,
        path: m.path || undefined,
        description: m.description || undefined,
        icon: resolveMenuIcon(m.icon_key),
    }));

    // Track subtle reading progress bar along bottom edge of Navbar
    useEffect(() => {
        let rafId: number | null = null;

        const updateProgress = () => {
            const docHeight = document.documentElement.scrollHeight - window.innerHeight;
            const next = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
            setScrollProgress(next);
            rafId = null;
        };

        const handleScroll = () => {
            if (rafId === null) {
                rafId = requestAnimationFrame(updateProgress);
            }
        };

        updateProgress();
        window.addEventListener('scroll', handleScroll, { passive: true });
        window.addEventListener('resize', handleScroll, { passive: true });
        return () => {
            if (rafId !== null) cancelAnimationFrame(rafId);
            window.removeEventListener('scroll', handleScroll);
            window.removeEventListener('resize', handleScroll);
        };
    }, [pathname]);

    const activeLink = resolvedLinks.find((link) =>
        link.path ? pathname === link.path : (pathname === '/' && activeSection === link.id)
    ) || resolvedLinks[0] || null;

    const handleNavClick = (e: React.MouseEvent, link: { label: string; id: string; path?: string }) => {
        e.preventDefault();
        closeMobileMenu();

        if (link.path) {
            router.push(link.path);
            return;
        }

        if (pathname === '/') {
            startManualScroll(2000);
            setActiveSection(link.id);
            window.history.replaceState(null, "", `#${link.id}`);
            document.getElementById(link.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
            startManualScroll(2000);
            setActiveSection(link.id);
            router.push(`/#${link.id}`);
        }
    };

    const handleBrandClick = (e: React.MouseEvent) => {
        if (resolvedLinks[0]) {
            handleNavClick(e, resolvedLinks[0]);
        } else {
            closeMobileMenu();
        }
    };

    const handleOpenQuickView = () => {
        closeMobileMenu();
        if (pathname !== '/') {
            router.push('/');
        }
        setIsRecruiterModalOpen(true);
    };

    return (
        <nav className={`border-b fixed top-0 inset-x-0 z-40 transition-colors duration-200 backdrop-blur-md ${isDarkMode ? 'bg-zinc-950/90 border-zinc-800/80' : 'bg-white/90 border-zinc-200/90'}`}>
            <div className="flex items-center justify-between px-3 sm:px-4 h-14 md:h-16 max-w-7xl mx-auto">
                {/* Mobile Left: Compact Brand + Current Section Indicator */}
                <div className="flex md:hidden items-center gap-2 min-w-0">
                    <Link
                        href="/#home"
                        onClick={handleBrandClick}
                        className={`font-display font-extrabold text-sm tracking-tight shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}
                    >
                        {brandName || 'Portfolio'}
                    </Link>
                    {activeLink && (
                        <>
                            <span className={isDarkMode ? 'text-zinc-700' : 'text-zinc-300'}>/</span>
                            <span className={`font-mono text-xs font-medium truncate ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                {activeLink.label}
                            </span>
                        </>
                    )}
                </div>

                {/* Desktop Left Brand Mark */}
                <div className="hidden md:flex flex-1 items-center">
                    <Link
                        href="/#home"
                        onClick={handleBrandClick}
                        className="inline-flex items-center gap-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded-lg px-1 py-0.5"
                    >
                        <span className={`font-display font-extrabold text-sm tracking-tight ${isDarkMode ? 'text-zinc-100' : 'text-zinc-900'}`}>
                            {brandName || 'Portfolio'}
                        </span>
                        {brandTag && (
                            <span className={`font-mono text-[11px] font-semibold px-2 py-0.5 rounded-md border ${
                                isDarkMode
                                    ? 'bg-zinc-900 border-zinc-800 text-zinc-400'
                                    : 'bg-zinc-100 border-zinc-200 text-zinc-600'
                            }`}>
                                {brandTag}
                            </span>
                        )}
                    </Link>
                </div>

                {/* Desktop Center Navigation Links (100% DB-driven from public.nav_menus) */}
                {resolvedLinks.length > 0 && (
                    <div className="relative isolate hidden md:flex gap-1">
                        {resolvedLinks.map((link) => {
                            const isActive = link.path ? pathname === link.path : (pathname === '/' && activeSection === link.id);

                            return (
                                <a
                                    key={link.id}
                                    id={`nav-link-${link.id}`}
                                    href={link.path ? link.path : (pathname === '/' ? `#${link.id}` : `/#${link.id}`)}
                                    title={link.description}
                                    onClick={(e) => handleNavClick(e, link)}
                                    className={`relative flex items-center px-3 py-2 rounded-lg text-xs font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isActive
                                            ? (isDarkMode ? 'text-violet-300 font-semibold' : 'text-violet-800 font-semibold')
                                            : isDarkMode
                                                ? "text-zinc-400 hover:text-zinc-100"
                                                : "text-zinc-600 hover:text-zinc-950"
                                        }`}
                                >
                                    {isActive && (
                                        <motion.span
                                            layoutId={`navbar-indicator-${pathname}`}
                                            className={`absolute inset-0 border rounded-lg z-0 pointer-events-none ${isDarkMode ? 'bg-violet-950/70 border-violet-700/50' : 'bg-violet-50 border-violet-200'}`}
                                            transition={{ type: "spring", stiffness: 380, damping: 30 }}
                                        />
                                    )}
                                    <span className="relative z-10 flex items-center gap-1.5">
                                        {link.icon} <span>{link.label}</span>
                                    </span>
                                </a>
                            );
                        })}
                    </div>
                )}

                {/* Right Side Actions */}
                <div className="flex md:flex-1 justify-end items-center gap-1.5 sm:gap-2">
                    {/* Persistent 60s Recruiter Brief Trigger */}
                    {pathname === '/' && (
                        <button
                            type="button"
                            onClick={handleOpenQuickView}
                            className={`flex items-center gap-1.5 px-2.5 py-1.5 md:px-3 rounded-xl text-[11px] md:text-xs font-bold transition-colors border cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                isDarkMode
                                    ? 'bg-zinc-900 border-zinc-800 text-zinc-200 hover:border-violet-500/50 hover:text-white'
                                    : 'bg-white border-zinc-200 text-zinc-700 hover:border-violet-600/40 hover:text-zinc-950'
                            }`}
                            aria-label="Open 60-second recruiter brief"
                            title="Open 60-second recruiter brief"
                        >
                            <Sparkles size={13} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                            <span className="hidden sm:inline">60s Brief</span>
                        </button>
                    )}

                    {/* Resume CTA Button */}
                    <a
                        href="/resume"
                        target="_blank"
                        rel="noopener noreferrer"
                        className={`flex items-center gap-1.5 px-2.5 py-1.5 md:px-3 rounded-xl text-[11px] md:text-xs font-bold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 text-white ${
                            isDarkMode
                                ? 'bg-violet-600 hover:bg-violet-500'
                                : 'bg-violet-700 hover:bg-violet-600'
                        }`}
                        aria-label="Preview & Download Resume (PDF)"
                        title="Preview & Download Resume (PDF)"
                    >
                        <FileText size={13} />
                        <span className="md:hidden">CV</span>
                        <span className="hidden md:inline">Resume</span>
                    </a>

                    {/* Theme Toggle Button */}
                    <button
                        type="button"
                        onClick={() => setIsDarkMode(!isDarkMode)}
                        className={`p-1.5 md:p-2 rounded-xl border cursor-pointer transition-colors active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-violet-300 hover:border-zinc-700' : 'bg-zinc-100 border-zinc-300 text-zinc-800 hover:bg-zinc-200/70'}`}
                        aria-label={isDarkMode ? "Switch to light theme" : "Switch to dark theme"}
                    >
                        {isDarkMode ? <Sun size={14} /> : <Moon size={14} />}
                    </button>

                    {/* Mobile Menu Toggle Button */}
                    {resolvedLinks.length > 0 && (
                        <button
                            type="button"
                            onClick={() => setMobileMenuPath((prev) => (prev === pathname ? null : pathname))}
                            className={`md:hidden p-1.5 rounded-xl border cursor-pointer transition-colors active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                isMobileMenuOpen
                                    ? (isDarkMode ? 'bg-violet-950/70 border-violet-700/60 text-violet-300' : 'bg-violet-50 border-violet-300 text-violet-800')
                                    : (isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-300' : 'bg-white border-zinc-200 text-zinc-700')
                            }`}
                            aria-label="Toggle navigation menu"
                            aria-expanded={isMobileMenuOpen}
                        >
                            {isMobileMenuOpen ? <X size={16} /> : <Menu size={16} />}
                        </button>
                    )}
                </div>
            </div>

            {/* Subtle 2px Reading Progress Bar */}
            <div className="h-0.5 w-full bg-transparent overflow-hidden" aria-hidden="true">
                <div
                    className={`h-full transition-[width] duration-75 ${isDarkMode ? 'bg-violet-500' : 'bg-violet-700'}`}
                    style={{ width: `${scrollProgress}%` }}
                />
            </div>

            {/* Mobile Dropdown Menu with Full Labels */}
            <AnimatePresence>
                {isMobileMenuOpen && resolvedLinks.length > 0 && (
                    <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2, ease: 'easeOut' }}
                        className={`md:hidden overflow-hidden border-t ${isDarkMode ? 'border-zinc-800/80 bg-zinc-950/95' : 'border-zinc-200/80 bg-white/95'}`}
                    >
                        <div className="px-3 py-2.5 flex flex-col gap-1">
                            {resolvedLinks.map((link) => {
                                const isActive = link.path ? pathname === link.path : (pathname === '/' && activeSection === link.id);
                                return (
                                    <a
                                        key={link.id}
                                        href={link.path ? link.path : (pathname === '/' ? `#${link.id}` : `/#${link.id}`)}
                                        title={link.description}
                                        onClick={(e) => handleNavClick(e, link)}
                                        className={`flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                                            isActive
                                                ? (isDarkMode ? 'bg-violet-950/70 text-violet-300 border border-violet-700/40 font-semibold' : 'bg-violet-50 text-violet-800 border border-violet-200 font-semibold')
                                                : (isDarkMode ? 'text-zinc-300 hover:bg-zinc-900' : 'text-zinc-700 hover:bg-zinc-100')
                                        }`}
                                    >
                                        <span className="flex items-center gap-2.5">
                                            {link.icon}
                                            <span>{link.label}</span>
                                        </span>
                                        {isActive && (
                                            <span className={`w-1.5 h-1.5 rounded-full ${isDarkMode ? 'bg-violet-400' : 'bg-violet-700'}`} />
                                        )}
                                    </a>
                                );
                            })}
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </nav>
    );
}
