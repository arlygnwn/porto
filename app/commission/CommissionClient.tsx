"use client";

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
    Mail,
    ChevronUp,
    Server,
    Database,
    Cloud,
    ShieldCheck,
    Code2,
    CheckCircle2,
    ChevronDown,
    ArrowLeft,
    ArrowRight,
    ArrowUpRight,
    Copy,
    Check,
    Phone,
    Calendar,
    Clock,
    TrendingUp,
    Sparkles
} from 'lucide-react';
import { useAppContext } from '@/providers/AppProvider';
import { localizePath } from '@/lib/i18n/config';
import { createClient } from '@/utils/supabase/client';
import { fetchAndProcessPortfolioData, fetchCommissionCmsData, withTimeout } from '@/utils/portfolio';
import { copyTextToClipboard, extractProfileLinks, resolveCandidateNames } from '@/utils/text';
import type { CommissionCmsData, NavMenuItem, ProfileData, ProjectItem } from '@/types/portfolio';

function resolveServiceIcon(iconKey?: string | null): React.ReactNode {
    switch ((iconKey || '').toLowerCase()) {
        case 'database': return <Database size={20} />;
        case 'cloud': return <Cloud size={20} />;
        case 'shield': return <ShieldCheck size={20} />;
        case 'code': return <Code2 size={20} />;
        default: return <Server size={20} />;
    }
}

interface CommissionClientProps {
    initialProfile: ProfileData | null;
    featuredProjects: ProjectItem[];
    initialNavMenus?: NavMenuItem[];
    initialCms?: CommissionCmsData | null;
}

export default function CommissionClient({
    initialProfile,
    featuredProjects: initialFeaturedProjects = [],
    initialNavMenus = [],
    initialCms = null
}: CommissionClientProps) {
    const { locale, dict, isDarkMode, setNavMenus, setBrandName, setBrandTag } = useAppContext();
    const t = dict.commission;
    const homeHref = localizePath('/', locale);
    const resumeHref = localizePath('/resume', locale);
    const wizardStepLabels = [
        { num: 1, label: t.stepService },
        { num: 2, label: t.stepTimeline },
        { num: 3, label: t.stepBudgetNotes },
        { num: 4, label: t.stepSendBrief },
    ];

    const [profile, setProfile] = useState<ProfileData | null>(initialProfile);
    const [featuredProjects, setFeaturedProjects] = useState<ProjectItem[]>(initialFeaturedProjects);
    const [cms, setCms] = useState<CommissionCmsData | null>(initialCms);

    // Sync Navbar menus and brand from SSR or client fetch
    useEffect(() => {
        if (initialNavMenus.length > 0) {
            setNavMenus(initialNavMenus);
        }
    }, [initialNavMenus, setNavMenus]);

    useEffect(() => {
        const { shortName } = resolveCandidateNames(profile, '');
        if (shortName) setBrandName(shortName);
    }, [profile, setBrandName]);

    // Client-side hydration fallback if SSR timed out or returned empty CMS tables
    useEffect(() => {
        if (initialProfile && initialCms && initialCms.services.length > 0) return;
        const targetUuid = process.env.NEXT_PUBLIC_USER_UUID;
        if (!targetUuid) return;

        let cancelled = false;
        const supabase = createClient();

        async function loadFromDb() {
            try {
                const res = await withTimeout(
                    Promise.all([
                        fetchAndProcessPortfolioData(supabase, targetUuid!, locale),
                        fetchCommissionCmsData(supabase, targetUuid!, locale)
                    ]),
                    8000
                );
                if (!res || cancelled) return;
                const [processed, cmsData] = res;
                setProfile(processed.myProfile);
                setFeaturedProjects(processed.projectLibrary.slice(0, 3));
                setCms(cmsData);
                if (processed.navMenus && processed.navMenus.length > 0) {
                    setNavMenus(processed.navMenus);
                }
                const tag = processed.siteSettings?.hero?.meta?.brand_tag || '';
                if (tag) setBrandTag(tag);
            } catch {
                // Keep current state silently
            }
        }

        loadFromDb();
        return () => {
            cancelled = true;
        };
    }, [initialProfile, initialCms, setNavMenus, setBrandTag, locale]);

    const activeServices = (cms?.services ?? []).map((s) => ({
        id: s.title,
        title: s.title,
        turnaround: s.turnaround,
        desc: s.description,
        deliverables: s.deliverables,
        tech: s.tech,
        icon: resolveServiceIcon(s.icon_key),
    }));

    const activeTimelines = (cms?.timelines ?? []).map((t) => ({
        label: t.label,
        hint: t.description || '',
    }));

    const activeBudgetTiers = (cms?.budgets ?? []).map((b) => b.label);

    const activeProcessSteps = (cms?.processSteps ?? []).map((p, i) => ({
        step: p.code || String(i + 1).padStart(2, '0'),
        title: p.label,
        desc: p.description || '',
    }));

    const activeFaqs = cms?.faqs ?? [];

    const heroSetting = cms?.heroSetting;
    const heroMeta = heroSetting?.meta ?? {};
    const heroBadge = heroSetting?.badge_text || '';
    const heroTitle = heroSetting?.title || t.defaultTitle;
    const heroSubtitle = heroSetting?.subtitle || '';

    // 4-step brief builder state
    const [wizardStep, setWizardStep] = useState<number>(1);
    const [selectedService, setSelectedService] = useState<string>('');
    const [selectedTimeline, setSelectedTimeline] = useState<string>('');
    const [selectedBudget, setSelectedBudget] = useState<string>('');
    const [projectNotes, setProjectNotes] = useState<string>('');
    const [copiedBrief, setCopiedBrief] = useState<boolean>(false);
    const [openFaq, setOpenFaq] = useState<number | null>(0);

    const links = extractProfileLinks(profile);
    const { fullName, shortName } = resolveCandidateNames(profile, 'Portfolio');

    const textPrimary = isDarkMode ? 'text-zinc-50' : 'text-zinc-900';
    const textBody = isDarkMode ? 'text-zinc-300' : 'text-zinc-700';
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';
    const cardSurface = isDarkMode
        ? 'bg-zinc-900/80 border-zinc-800/80'
        : 'bg-white border-zinc-200/90 shadow-xs';

    const handleServicePickFromCards = (serviceId: string) => {
        setSelectedService(serviceId);
        setWizardStep(activeTimelines.length > 0 ? 2 : 3);
        document.getElementById('brief-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    const handleResetWizard = () => {
        setWizardStep(1);
        setSelectedService('');
        setSelectedTimeline('');
        setSelectedBudget('');
        setProjectNotes('');
        setCopiedBrief(false);
    };

    const resolvedBudget = selectedBudget || activeBudgetTiers[activeBudgetTiers.length - 1] || t.toBeDiscussed;

    const briefPlainText = [
        `${t.briefGreeting} ${shortName},`,
        '',
        t.briefIntro,
        `- ${t.briefServiceLabel}: ${selectedService || t.briefCustomInquiry}`,
        selectedTimeline ? `- ${t.briefTimelineLabel}: ${selectedTimeline}` : null,
        `- ${t.briefBudgetLabel}: ${resolvedBudget}`,
        projectNotes.trim()
            ? `\n${t.briefContextLabel}\n${projectNotes.trim()}`
            : `\n${t.briefContextLabel}\n${t.briefContextPlaceholder}`,
        '',
        t.briefClosing
    ].filter((line) => line !== null).join('\n');

    const mailtoHref = links.email
        ? `mailto:${links.email}?subject=${encodeURIComponent(`${t.emailSubjectPrefix} ${selectedService || t.emailSubjectFallback}`)}&body=${encodeURIComponent(briefPlainText)}`
        : null;

    const whatsappHref = links.phoneDigits
        ? `https://wa.me/${links.phoneDigits}?text=${encodeURIComponent(briefPlainText)}`
        : null;

    const handleCopyBrief = async () => {
        const ok = await copyTextToClipboard(briefPlainText);
        if (ok) {
            setCopiedBrief(true);
            setTimeout(() => setCopiedBrief(false), 2500);
        }
    };

    const canJumpToStep = (stepNum: number) => {
        if (stepNum === 1) return true;
        if (stepNum === 2) return Boolean(selectedService);
        if (stepNum === 3) return Boolean(selectedService && (selectedTimeline || activeTimelines.length === 0));
        if (stepNum === 4) return Boolean(selectedService && (selectedTimeline || activeTimelines.length === 0));
        return false;
    };

    return (
        <>
            <main className="relative z-10 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-24 pb-16 space-y-16 sm:space-y-24">

                {/* ═══════════════════════ 1. COMMISSION HERO ═══════════════════════ */}
                <section className="flex flex-col items-center text-center space-y-5 sm:space-y-6 pt-4">
                    <Link
                        href={homeHref}
                        className={`inline-flex items-center gap-1.5 text-xs font-semibold transition-colors rounded-lg px-2 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                            isDarkMode ? 'text-zinc-400 hover:text-violet-300' : 'text-zinc-600 hover:text-violet-700'
                        }`}
                    >
                        <ArrowLeft size={14} />
                        <span>{t.backToPortfolio}</span>
                    </Link>

                    {heroBadge && (
                        <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-semibold ${
                            isDarkMode
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        }`}>
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span>{heroBadge}</span>
                        </div>
                    )}

                    <h1 className={`text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-[1.08] max-w-4xl ${textPrimary}`}>
                        {heroTitle}
                    </h1>

                    {heroSubtitle && (
                        <p className={`text-sm sm:text-base lg:text-lg max-w-2xl leading-relaxed ${textMuted}`}>
                            {heroSubtitle}
                        </p>
                    )}

                    <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => document.getElementById('brief-builder')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                            className={`inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm cursor-pointer transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                isDarkMode ? 'bg-violet-600 hover:bg-violet-500' : 'bg-violet-700 hover:bg-violet-600'
                            }`}
                        >
                            <Sparkles size={15} />
                            <span>{t.startProjectBrief}</span>
                        </button>

                        {links.calendar ? (
                            <a
                                href={links.calendar}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-bold border transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'bg-zinc-900 border-zinc-700 text-zinc-100 hover:bg-zinc-800'
                                        : 'bg-white border-zinc-300 text-zinc-900 hover:bg-zinc-100'
                                }`}
                            >
                                <Calendar size={15} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                <span>{t.bookDiscoveryCall}</span>
                            </a>
                        ) : activeServices.length > 0 ? (
                            <button
                                type="button"
                                onClick={() => document.getElementById('services')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                                className={`inline-flex items-center gap-2 px-5 py-2.5 sm:px-6 sm:py-3 rounded-xl text-xs sm:text-sm font-bold border cursor-pointer transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'bg-zinc-900 border-zinc-700 text-zinc-100 hover:bg-zinc-800'
                                        : 'bg-white border-zinc-300 text-zinc-900 hover:bg-zinc-100'
                                }`}
                            >
                                <span>{t.exploreServices}</span>
                                <ArrowRight size={15} />
                            </button>
                        ) : null}
                    </div>
                </section>

                {/* ═══════════════════════ 2. SCOPED SERVICES (DB-DRIVEN) ═══════════════════════ */}
                {activeServices.length > 0 && (
                    <section id="services" className="scroll-mt-20 space-y-8">
                        <div className="max-w-2xl">
                            <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${textPrimary}`}>
                                {heroMeta.services_title || t.defaultServicesTitle}
                            </h2>
                            <div className={`h-1 w-14 sm:w-16 mt-3 rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                            {heroMeta.services_subtitle && (
                                <p className={`text-sm sm:text-[15px] mt-3 ${textMuted}`}>
                                    {heroMeta.services_subtitle}
                                </p>
                            )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5">
                            {activeServices.map((svc) => (
                                <div
                                    key={svc.id}
                                    className={`p-5 sm:p-7 rounded-2xl sm:rounded-3xl border flex flex-col justify-between gap-5 transition-[border-color,box-shadow] duration-200 ${cardSurface} ${
                                        isDarkMode ? 'hover:border-violet-500/45' : 'hover:border-violet-600/35 hover:shadow-md'
                                    }`}
                                >
                                    <div className="space-y-4">
                                        <div className="flex items-start justify-between gap-3">
                                            <div className={`p-2.5 rounded-xl border ${
                                                isDarkMode
                                                    ? 'bg-violet-500/10 border-violet-500/25 text-violet-300'
                                                    : 'bg-violet-50 border-violet-200 text-violet-700'
                                            }`}>
                                                {svc.icon}
                                            </div>
                                            <span className={`inline-flex items-center gap-1.5 font-mono text-xs font-semibold px-2.5 py-1 rounded-full border ${
                                                isDarkMode
                                                    ? 'bg-zinc-950/70 border-zinc-800 text-zinc-300'
                                                    : 'bg-zinc-50 border-zinc-200 text-zinc-700'
                                            }`}>
                                                <Clock size={12} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                                {svc.turnaround}
                                            </span>
                                        </div>

                                        <div>
                                            <h3 className={`text-lg sm:text-xl font-bold tracking-tight ${textPrimary}`}>
                                                {svc.title}
                                            </h3>
                                            <p className={`text-sm leading-relaxed mt-1.5 ${textMuted}`}>
                                                {svc.desc}
                                            </p>
                                        </div>

                                        {svc.deliverables.length > 0 && (
                                            <ul className={`space-y-2 text-xs sm:text-sm ${textBody}`}>
                                                {svc.deliverables.map((item) => (
                                                    <li key={item} className="flex items-start gap-2">
                                                        <CheckCircle2 size={15} className={`shrink-0 mt-0.5 ${isDarkMode ? 'text-emerald-400' : 'text-emerald-700'}`} />
                                                        <span>{item}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        )}
                                    </div>

                                    <div className={`pt-4 border-t flex flex-col gap-3.5 ${isDarkMode ? 'border-zinc-800/70' : 'border-zinc-200/80'}`}>
                                        {svc.tech.length > 0 && (
                                            <div className="flex flex-wrap gap-1.5">
                                                {svc.tech.map((t) => (
                                                    <span
                                                        key={t}
                                                        className={`px-2 py-0.5 font-mono text-[11px] font-medium rounded-md ${
                                                            isDarkMode ? 'bg-zinc-800/70 text-zinc-300' : 'bg-zinc-100 text-zinc-700'
                                                        }`}
                                                    >
                                                        {t}
                                                    </span>
                                                ))}
                                            </div>
                                        )}

                                        <button
                                            type="button"
                                            onClick={() => handleServicePickFromCards(svc.id)}
                                            className={`w-full py-2.5 px-4 rounded-xl border text-xs font-bold tracking-wider uppercase inline-flex items-center justify-center gap-2 transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                isDarkMode
                                                    ? 'bg-violet-500/10 border-violet-500/30 text-violet-300 hover:bg-violet-500/20'
                                                    : 'bg-violet-50 border-violet-200 text-violet-800 hover:bg-violet-100'
                                            }`}
                                        >
                                            <span>{t.selectAndRequestQuote}</span>
                                            <ArrowRight size={14} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ═══════════════════════ 3. 4-STEP INTERACTIVE BRIEF BUILDER ═══════════════════════ */}
                <section id="brief-builder" className="scroll-mt-20 space-y-6">
                    <div className="text-center max-w-2xl mx-auto">
                        <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${textPrimary}`}>
                            {heroMeta.brief_title || t.defaultBriefTitle}
                        </h2>
                        <div className={`h-1 w-14 sm:w-16 mt-3 mx-auto rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                        {heroMeta.brief_subtitle && (
                            <p className={`text-sm sm:text-[15px] mt-3 ${textMuted}`}>
                                {heroMeta.brief_subtitle}
                            </p>
                        )}
                    </div>

                    <div className={`w-full max-w-3xl mx-auto rounded-2xl sm:rounded-3xl border overflow-hidden ${cardSurface}`}>
                        {/* Step Progress Bar Header */}
                        <div className={`p-4 sm:p-6 border-b space-y-3 ${isDarkMode ? 'border-zinc-800/80 bg-zinc-950/40' : 'border-zinc-200/80 bg-zinc-50/70'}`}>
                            <div className="grid grid-cols-4 gap-2">
                                {wizardStepLabels.map((s) => {
                                    const isActive = wizardStep === s.num;
                                    const isCompleted = wizardStep > s.num;
                                    const clickable = canJumpToStep(s.num);
                                    return (
                                        <button
                                            key={s.num}
                                            type="button"
                                            disabled={!clickable}
                                            onClick={() => clickable && setWizardStep(s.num)}
                                            className={`flex flex-col sm:flex-row items-center justify-center sm:justify-start gap-1.5 text-[11px] sm:text-xs font-bold transition-colors rounded-lg py-1 px-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                clickable ? 'cursor-pointer' : 'cursor-not-allowed opacity-50'
                                            } ${
                                                isActive
                                                    ? (isDarkMode ? 'text-violet-300' : 'text-violet-800')
                                                    : isCompleted
                                                        ? (isDarkMode ? 'text-emerald-400' : 'text-emerald-700')
                                                        : textMuted
                                            }`}
                                        >
                                            <span className={`w-5 h-5 rounded-full flex items-center justify-center font-mono text-[11px] shrink-0 border ${
                                                isActive
                                                    ? (isDarkMode ? 'bg-violet-600 border-violet-500 text-white' : 'bg-violet-700 border-violet-700 text-white')
                                                    : isCompleted
                                                        ? (isDarkMode ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'bg-emerald-100 border-emerald-300 text-emerald-800')
                                                        : (isDarkMode ? 'border-zinc-700 text-zinc-400' : 'border-zinc-300 text-zinc-600')
                                            }`}>
                                                {isCompleted ? '✓' : s.num}
                                            </span>
                                            <span className="truncate">{s.label}</span>
                                        </button>
                                    );
                                })}
                            </div>
                            <div className={`h-1.5 w-full rounded-full overflow-hidden ${isDarkMode ? 'bg-zinc-800' : 'bg-zinc-200'}`}>
                                <div
                                    className={`h-full rounded-full transition-[width] duration-300 ${isDarkMode ? 'bg-violet-500' : 'bg-violet-700'}`}
                                    style={{ width: `${(wizardStep / 4) * 100}%` }}
                                />
                            </div>
                        </div>

                        {/* Natural-Flow Step Body */}
                        <div className="p-5 sm:p-8">
                            <AnimatePresence mode="wait">
                                {wizardStep === 1 && (
                                    <motion.div
                                        key="step1"
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.18 }}
                                        className="space-y-5"
                                    >
                                        <div>
                                            <h3 className={`text-lg sm:text-xl font-bold ${textPrimary}`}>
                                                {t.step1Title}
                                            </h3>
                                            <p className={`text-xs sm:text-sm mt-1 ${textMuted}`}>
                                                {t.step1Subtitle}
                                            </p>
                                        </div>

                                        {activeServices.length > 0 ? (
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                                {activeServices.map((svc) => {
                                                    const isSelected = selectedService === svc.id;
                                                    return (
                                                        <button
                                                            key={svc.id}
                                                            type="button"
                                                            aria-pressed={isSelected}
                                                            onClick={() => {
                                                                setSelectedService(svc.id);
                                                                setWizardStep(activeTimelines.length > 0 ? 2 : 3);
                                                            }}
                                                            className={`p-4 rounded-xl border text-left transition-colors cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                                isSelected
                                                                    ? (isDarkMode ? 'bg-violet-500/15 border-violet-500/50 text-zinc-50' : 'bg-violet-50 border-violet-600 text-zinc-900')
                                                                    : (isDarkMode ? 'bg-zinc-950/60 border-zinc-800 text-zinc-200 hover:border-violet-500/45' : 'bg-zinc-50/70 border-zinc-200 text-zinc-800 hover:border-violet-600/45')
                                                            }`}
                                                        >
                                                            <div className="flex items-center gap-2.5 font-bold text-sm">
                                                                <span className={isDarkMode ? 'text-violet-400' : 'text-violet-700'}>{svc.icon}</span>
                                                                <span>{svc.title}</span>
                                                            </div>
                                                            <p className={`text-xs mt-1.5 leading-relaxed ${textMuted}`}>
                                                                {svc.turnaround}
                                                            </p>
                                                        </button>
                                                    );
                                                })}
                                            </div>
                                        ) : (
                                            <div className="space-y-3">
                                                <input
                                                    type="text"
                                                    value={selectedService}
                                                    onChange={(e) => setSelectedService(e.target.value)}
                                                    placeholder={t.step1Placeholder}
                                                    className={`w-full p-3.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
                                                        isDarkMode
                                                            ? 'bg-zinc-950/70 border-zinc-800 text-zinc-100 placeholder-zinc-500'
                                                            : 'bg-zinc-50/70 border-zinc-200 text-zinc-900 placeholder-zinc-400'
                                                    }`}
                                                />
                                                <button
                                                    type="button"
                                                    disabled={!selectedService.trim()}
                                                    onClick={() => setWizardStep(activeTimelines.length > 0 ? 2 : 3)}
                                                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold text-white cursor-pointer disabled:opacity-50 ${
                                                        isDarkMode ? 'bg-violet-600 hover:bg-violet-500' : 'bg-violet-700 hover:bg-violet-600'
                                                    }`}
                                                >
                                                    <span>{t.continueBtn}</span>
                                                    <ArrowRight size={14} />
                                                </button>
                                            </div>
                                        )}
                                    </motion.div>
                                )}

                                {wizardStep === 2 && (
                                    <motion.div
                                        key="step2"
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.18 }}
                                        className="space-y-5"
                                    >
                                        <div>
                                            <p className={`font-mono text-xs font-semibold ${isDarkMode ? 'text-violet-400' : 'text-violet-700'}`}>
                                                {t.selectedPrefix} {selectedService}
                                            </p>
                                            <h3 className={`text-lg sm:text-xl font-bold mt-1 ${textPrimary}`}>
                                                {t.step2Title}
                                            </h3>
                                        </div>

                                        <div className="flex flex-col gap-3">
                                            {activeTimelines.map((t) => {
                                                const isSelected = selectedTimeline === t.label;
                                                return (
                                                    <button
                                                        key={t.label}
                                                        type="button"
                                                        aria-pressed={isSelected}
                                                        onClick={() => {
                                                            setSelectedTimeline(t.label);
                                                            setWizardStep(3);
                                                        }}
                                                        className={`p-4 rounded-xl border text-left transition-colors cursor-pointer active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                            isSelected
                                                                ? (isDarkMode ? 'bg-violet-500/15 border-violet-500/50 text-zinc-50' : 'bg-violet-50 border-violet-600 text-zinc-900')
                                                                : (isDarkMode ? 'bg-zinc-950/60 border-zinc-800 text-zinc-200 hover:border-violet-500/45' : 'bg-zinc-50/70 border-zinc-200 text-zinc-800 hover:border-violet-600/45')
                                                        }`}
                                                    >
                                                        <p className="font-bold text-sm">{t.label}</p>
                                                        {t.hint && <p className={`text-xs mt-0.5 ${textMuted}`}>{t.hint}</p>}
                                                    </button>
                                                );
                                            })}
                                        </div>

                                        <button
                                            type="button"
                                            onClick={() => setWizardStep(1)}
                                            className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${textMuted} hover:underline`}
                                        >
                                            <ArrowLeft size={13} /> {t.backToService}
                                        </button>
                                    </motion.div>
                                )}

                                {wizardStep === 3 && (
                                    <motion.div
                                        key="step3"
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.18 }}
                                        className="space-y-5"
                                    >
                                        <div>
                                            <h3 className={`text-lg sm:text-xl font-bold ${textPrimary}`}>
                                                {t.step3Title}
                                            </h3>
                                            <p className={`text-xs sm:text-sm mt-1 ${textMuted}`}>
                                                {t.step3Subtitle}
                                            </p>
                                        </div>

                                        {activeBudgetTiers.length > 0 && (
                                            <div className="space-y-2">
                                                <span className={`block text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                                    {t.budgetRangeLabel}
                                                </span>
                                                <div className="flex flex-wrap gap-2">
                                                    {activeBudgetTiers.map((tier) => {
                                                        const isSelected = resolvedBudget === tier;
                                                        return (
                                                            <button
                                                                key={tier}
                                                                type="button"
                                                                aria-pressed={isSelected}
                                                                onClick={() => setSelectedBudget(tier)}
                                                                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                                    isSelected
                                                                        ? (isDarkMode ? 'bg-violet-600/20 border-violet-500 text-violet-200' : 'bg-violet-700 border-violet-700 text-white')
                                                                        : (isDarkMode ? 'bg-zinc-950/60 border-zinc-800 text-zinc-300 hover:border-zinc-700' : 'bg-white border-zinc-200 text-zinc-700 hover:border-zinc-300')
                                                                }`}
                                                            >
                                                                {tier}
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            </div>
                                        )}

                                        <div className="space-y-2">
                                            <label htmlFor="commission-project-notes" className={`block text-xs font-bold uppercase tracking-wider ${textMuted}`}>
                                                {t.briefDescriptionLabel}
                                            </label>
                                            <textarea
                                                id="commission-project-notes"
                                                rows={3}
                                                maxLength={1000}
                                                value={projectNotes}
                                                onChange={(e) => setProjectNotes(e.target.value)}
                                                placeholder={t.briefDescriptionPlaceholder}
                                                className={`w-full p-3.5 rounded-xl border text-sm leading-relaxed resize-y focus:outline-none focus:ring-2 focus:ring-violet-500/40 ${
                                                    isDarkMode
                                                        ? 'bg-zinc-950/70 border-zinc-800 text-zinc-100 placeholder-zinc-500 focus:border-violet-500'
                                                        : 'bg-zinc-50/70 border-zinc-200 text-zinc-900 placeholder-zinc-400 focus:border-violet-600'
                                                }`}
                                            />
                                        </div>

                                        <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                            <button
                                                type="button"
                                                onClick={() => setWizardStep(activeTimelines.length > 0 ? 2 : 1)}
                                                className={`inline-flex items-center gap-1.5 text-xs font-semibold cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${textMuted} hover:underline`}
                                            >
                                                <ArrowLeft size={13} /> {t.backBtn}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => setWizardStep(4)}
                                                className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white cursor-pointer transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                    isDarkMode ? 'bg-violet-600 hover:bg-violet-500' : 'bg-violet-700 hover:bg-violet-600'
                                                }`}
                                            >
                                                <span>{t.reviewBrief}</span>
                                                <ArrowRight size={15} />
                                            </button>
                                        </div>
                                    </motion.div>
                                )}

                                {wizardStep === 4 && (
                                    <motion.div
                                        key="step4"
                                        initial={{ opacity: 0, y: 8 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.18 }}
                                        className="space-y-5"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={`p-2.5 rounded-xl border ${isDarkMode ? 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
                                                <CheckCircle2 size={20} />
                                            </div>
                                            <div>
                                                <h3 className={`text-lg sm:text-xl font-bold ${textPrimary}`}>
                                                    {t.step4Title}
                                                </h3>
                                                <p className={`text-xs sm:text-sm ${textMuted}`}>
                                                    {t.step4Subtitle}
                                                </p>
                                            </div>
                                        </div>

                                        {/* Live Formatted Brief Preview */}
                                        <pre className={`p-4 rounded-xl border font-mono text-xs leading-relaxed whitespace-pre-wrap overflow-x-auto ${
                                            isDarkMode
                                                ? 'bg-zinc-950/80 border-zinc-800 text-zinc-300'
                                                : 'bg-zinc-50 border-zinc-200 text-zinc-800'
                                        }`}>
                                            {briefPlainText}
                                        </pre>

                                        {/* Multi-Channel Send Actions */}
                                        <div className="flex flex-wrap gap-2.5">
                                            {mailtoHref && (
                                                <a
                                                    href={mailtoHref}
                                                    className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isDarkMode ? 'bg-violet-600 hover:bg-violet-500' : 'bg-violet-700 hover:bg-violet-600'
                                                    }`}
                                                >
                                                    <Mail size={15} />
                                                    <span>{t.openInEmail}</span>
                                                </a>
                                            )}

                                            <button
                                                type="button"
                                                onClick={handleCopyBrief}
                                                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                    isDarkMode
                                                        ? 'bg-zinc-900 border-zinc-700 text-zinc-100 hover:bg-zinc-800'
                                                        : 'bg-white border-zinc-300 text-zinc-900 hover:bg-zinc-100'
                                                }`}
                                            >
                                                {copiedBrief ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                                                <span>{copiedBrief ? t.briefCopied : t.copyBrief}</span>
                                            </button>

                                            {whatsappHref && (
                                                <a
                                                    href={whatsappHref}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isDarkMode
                                                            ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300 hover:bg-emerald-500/20'
                                                            : 'bg-emerald-50 border-emerald-200 text-emerald-800 hover:bg-emerald-100'
                                                    }`}
                                                >
                                                    <Phone size={15} />
                                                    <span>{t.sendViaWhatsapp}</span>
                                                </a>
                                            )}

                                            {links.calendar && (
                                                <a
                                                    href={links.calendar}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-bold transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                                        isDarkMode
                                                            ? 'bg-violet-500/10 border-violet-500/30 text-violet-300 hover:bg-violet-500/20'
                                                            : 'bg-violet-50 border-violet-200 text-violet-800 hover:bg-violet-100'
                                                    }`}
                                                >
                                                    <Calendar size={15} />
                                                    <span>{t.bookDiscoveryCall}</span>
                                                </a>
                                            )}
                                        </div>

                                        <div className="flex items-center justify-between pt-2 text-xs font-semibold">
                                            <button
                                                type="button"
                                                onClick={() => setWizardStep(3)}
                                                className={`inline-flex items-center gap-1.5 cursor-pointer hover:underline ${textMuted}`}
                                            >
                                                <ArrowLeft size={13} /> {t.editDetails}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleResetWizard}
                                                className={`cursor-pointer hover:underline ${textMuted}`}
                                            >
                                                {t.startOver}
                                            </button>
                                        </div>
                                    </motion.div>
                                )}
                            </AnimatePresence>
                        </div>
                    </div>
                </section>

                {/* ═══════════════════════ 4. ENGAGEMENT PROCESS (DB-DRIVEN) ═══════════════════════ */}
                {activeProcessSteps.length > 0 && (
                    <section className="space-y-8">
                        <div className="max-w-2xl">
                            <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${textPrimary}`}>
                                {heroMeta.process_title || t.defaultProcessTitle}
                            </h2>
                            <div className={`h-1 w-14 sm:w-16 mt-3 rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                            {activeProcessSteps.map((item) => (
                                <div
                                    key={item.step + item.title}
                                    className={`p-5 rounded-2xl border space-y-2.5 ${cardSurface}`}
                                >
                                    <span className={`font-mono text-xs font-bold px-2 py-0.5 rounded-md ${
                                        isDarkMode ? 'bg-violet-500/15 text-violet-300' : 'bg-violet-50 text-violet-800'
                                    }`}>
                                        {item.step}
                                    </span>
                                    <h3 className={`text-base font-bold ${textPrimary}`}>
                                        {item.title}
                                    </h3>
                                    {item.desc && (
                                        <p className={`text-xs sm:text-sm leading-relaxed ${textMuted}`}>
                                            {item.desc}
                                        </p>
                                    )}
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* ═══════════════════════ 5. SELECTED PROOF OF WORK ═══════════════════════ */}
                {featuredProjects.length > 0 && (
                    <section className="space-y-8">
                        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                            <div>
                                <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${textPrimary}`}>
                                    {heroMeta.work_title || t.defaultWorkTitle}
                                </h2>
                                <div className={`h-1 w-14 sm:w-16 mt-3 rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                            </div>
                            <Link
                                href={`${homeHref}#project`}
                                className={`inline-flex items-center gap-1.5 text-xs sm:text-sm font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${
                                    isDarkMode ? 'text-violet-400' : 'text-violet-700'
                                }`}
                            >
                                <span>{t.viewAllCaseStudies}</span>
                                <ArrowUpRight size={15} />
                            </Link>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-5">
                            {featuredProjects.map((project) => {
                                const summary = project.summary || (project.details !== 'No Description' ? project.details : null);
                                return (
                                    <div
                                        key={project.id}
                                        className={`p-5 sm:p-6 rounded-2xl border flex flex-col justify-between gap-4 ${cardSurface}`}
                                    >
                                        <div className="space-y-2.5">
                                            <span className={`inline-block font-mono text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                                                isDarkMode ? 'bg-violet-500/10 border-violet-500/25 text-violet-300' : 'bg-violet-50 border-violet-200 text-violet-800'
                                            }`}>
                                                {project.company}
                                            </span>
                                            <h3 className={`text-lg font-bold tracking-tight leading-snug ${textPrimary}`}>
                                                {project.name}
                                            </h3>
                                            {summary && (
                                                <p className={`text-sm leading-relaxed line-clamp-2 ${textMuted}`}>
                                                    {summary}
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

                                        <div className="flex flex-wrap gap-1.5 pt-3 border-t border-zinc-200/70 dark:border-zinc-800/70">
                                            {project.tech.filter((t) => t !== 'No Skill Added').slice(0, 4).map((t) => (
                                                <span
                                                    key={t}
                                                    className={`px-2 py-0.5 font-mono text-[11px] font-medium rounded-md ${
                                                        isDarkMode ? 'bg-zinc-800/70 text-zinc-300' : 'bg-zinc-100 text-zinc-700'
                                                    }`}
                                                >
                                                    {t}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}

                {/* ═══════════════════════ 6. BUYER FAQ ACCORDION (DB-DRIVEN) ═══════════════════════ */}
                {activeFaqs.length > 0 && (
                    <section className="max-w-3xl mx-auto space-y-8">
                        <div className="text-center">
                            <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${textPrimary}`}>
                                {heroMeta.faq_title || t.defaultFaqTitle}
                            </h2>
                            <div className={`h-1 w-14 sm:w-16 mt-3 mx-auto rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                        </div>

                        <div className="flex flex-col gap-3">
                            {activeFaqs.map((faq, idx) => {
                                const isOpen = openFaq === idx;
                                return (
                                    <div
                                        key={faq.id || faq.question}
                                        className={`border rounded-2xl overflow-hidden transition-colors ${cardSurface}`}
                                    >
                                        <button
                                            type="button"
                                            aria-expanded={isOpen}
                                            onClick={() => setOpenFaq(isOpen ? null : idx)}
                                            className="w-full p-5 sm:p-6 flex items-center justify-between gap-4 text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500"
                                        >
                                            <span className={`font-bold text-sm sm:text-base ${textPrimary}`}>
                                                {faq.question}
                                            </span>
                                            <motion.span
                                                animate={{ rotate: isOpen ? 180 : 0 }}
                                                transition={{ duration: 0.2 }}
                                                className={`shrink-0 p-1.5 rounded-lg border ${
                                                    isDarkMode ? 'bg-zinc-800 border-zinc-700 text-zinc-400' : 'bg-zinc-50 border-zinc-200 text-zinc-600'
                                                }`}
                                            >
                                                <ChevronDown size={16} />
                                            </motion.span>
                                        </button>
                                        <AnimatePresence initial={false}>
                                            {isOpen && (
                                                <motion.div
                                                    initial={{ height: 0, opacity: 0 }}
                                                    animate={{ height: 'auto', opacity: 1 }}
                                                    exit={{ height: 0, opacity: 0 }}
                                                    transition={{ duration: 0.22, ease: 'easeOut' }}
                                                    className="overflow-hidden"
                                                >
                                                    <div className={`px-5 sm:px-6 pb-5 sm:pb-6 pt-0 text-sm leading-relaxed ${textMuted}`}>
                                                        {faq.answer}
                                                    </div>
                                                </motion.div>
                                            )}
                                        </AnimatePresence>
                                    </div>
                                );
                            })}
                        </div>
                    </section>
                )}
            </main>

            {/* ═══════════════════════ FOOTER ═══════════════════════ */}
            <footer className={`w-full py-10 px-4 border-t relative z-10 ${isDarkMode ? 'border-zinc-900/60' : 'border-zinc-200/80'}`}>
                <div className="max-w-6xl mx-auto flex flex-col items-center gap-5">
                    <button
                        type="button"
                        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                        className={`p-3.5 rounded-xl border shadow-xs transition-colors cursor-pointer active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                            isDarkMode
                                ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-100 hover:border-zinc-700'
                                : 'bg-white border-zinc-200 text-zinc-600 hover:text-zinc-900 hover:border-zinc-300'
                        }`}
                        aria-label={dict.footer.scrollToTop}
                    >
                        <ChevronUp size={18} />
                    </button>

                    <div className={`flex flex-wrap items-center justify-center gap-4 text-xs font-semibold ${textMuted}`}>
                        <Link href={homeHref} className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                            {dict.footer.portfolio}
                        </Link>
                        <a href={resumeHref} target="_blank" rel="noopener noreferrer" className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                            {dict.footer.resumePdf}
                        </a>
                        {links.github && (
                            <a href={links.github} target="_blank" rel="noopener noreferrer" className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                                GitHub
                            </a>
                        )}
                        {links.linkedin && (
                            <a href={links.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                                LinkedIn
                            </a>
                        )}
                    </div>

                    <div className={`text-xs font-bold tracking-widest ${textMuted}`}>
                        <span>© {new Date().getFullYear()} {fullName} — {dict.footer.allRightsReserved}</span>
                    </div>
                </div>
            </footer>
        </>
    );
}
