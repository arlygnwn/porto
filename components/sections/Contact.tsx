import React, { useState } from 'react';
import Link from 'next/link';
import { Mail, Copy, Check, FileDown, Calendar, MapPin, Briefcase, Clock, Phone, ArrowRight } from 'lucide-react';
import ScrollReveal from '../ScrollReveal';
import { copyTextToClipboard, extractProfileLinks } from '@/utils/text';
import { useAppContext } from '@/providers/AppProvider';
import { localizePath } from '@/lib/i18n/config';
import type { ProfileData, SiteSettingItem } from '@/types/portfolio';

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

interface ContactProps {
    isDarkMode: boolean;
    myProfile: ProfileData | null;
    contactSetting?: SiteSettingItem | null;
}

export default function Contact({ isDarkMode, myProfile, contactSetting }: ContactProps) {
    const { locale, dict } = useAppContext();
    const t = dict.contact;
    const [copied, setCopied] = useState(false);
    const links = extractProfileLinks(myProfile);
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';
    const resumeHref = localizePath('/resume', locale);
    const commissionHref = localizePath('/commission', locale);

    const handleCopyEmail = async () => {
        if (!links.email) return;
        const ok = await copyTextToClipboard(links.email);
        if (ok) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
    };

    const roleFocus = myProfile?.open_to_roles || myProfile?.job || 'Backend Developer';
    const workMode = myProfile?.work_mode || 'Remote / Hybrid';
    const location = myProfile?.location || 'Indonesia';
    const noticePeriod = myProfile?.notice_period || null;

    return (
        <section id="contact" className="w-full px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative overflow-hidden">
            <ScrollReveal className="w-full max-w-6xl mx-auto">
                <div className={`border rounded-2xl sm:rounded-3xl p-6 sm:p-10 md:p-12 text-center relative overflow-hidden ${
                    isDarkMode
                        ? 'bg-zinc-900/80 border-zinc-800/80'
                        : 'bg-white border-zinc-200/90 shadow-sm'
                }`}>
                    <div className={`absolute inset-0 pointer-events-none -z-10 ${
                        isDarkMode
                            ? 'bg-radial-[at_50%_0%] from-violet-500/14 via-transparent to-transparent'
                            : 'bg-radial-[at_50%_0%] from-violet-600/8 via-transparent to-transparent'
                    }`} />

                    <div className="space-y-4 sm:space-y-5 max-w-2xl mx-auto">
                        <span className={`inline-flex items-center gap-2 px-3 py-1 rounded-full font-mono text-[11px] font-bold tracking-wider uppercase border ${
                            isDarkMode
                                ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-300'
                                : 'bg-emerald-50 border-emerald-200 text-emerald-700'
                        }`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {contactSetting?.badge_text || t.defaultBadge}
                        </span>

                        <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                            {contactSetting?.title || t.defaultTitle}
                        </h2>

                        <p className={`text-sm sm:text-base leading-relaxed ${textMuted}`}>
                            {contactSetting?.subtitle || t.defaultSubtitle}
                        </p>

                        {/* Clean Inline Hiring Preferences Strip */}
                        <div className={`flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pt-1 text-xs sm:text-sm font-medium ${isDarkMode ? 'text-zinc-300' : 'text-zinc-700'}`}>
                            <span className="inline-flex items-center gap-1.5">
                                <Briefcase size={13} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                {roleFocus}
                            </span>
                            <span className={isDarkMode ? 'text-zinc-700' : 'text-zinc-300'} aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1.5">
                                <MapPin size={13} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                {location} ({workMode})
                            </span>
                            {noticePeriod && (
                                <>
                                    <span className={isDarkMode ? 'text-zinc-700' : 'text-zinc-300'} aria-hidden="true">·</span>
                                    <span className="inline-flex items-center gap-1.5">
                                        <Clock size={13} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                                        {noticePeriod}
                                    </span>
                                </>
                            )}
                        </div>

                        {/* Primary & Secondary Actions */}
                        <div className="flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 pt-3">
                            {links.email && (
                                <a
                                    href={`mailto:${links.email}?subject=Backend%20Developer%20Opportunity`}
                                    className={`inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold text-white shadow-sm transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                        isDarkMode
                                            ? 'bg-violet-600 hover:bg-violet-500'
                                            : 'bg-violet-700 hover:bg-violet-600'
                                    }`}
                                >
                                    <Mail size={15} />
                                    <span>{t.emailMe}</span>
                                </a>
                            )}

                            {links.email && (
                                <button
                                    type="button"
                                    onClick={handleCopyEmail}
                                    className={`inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold border transition-colors cursor-pointer active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                        isDarkMode
                                            ? 'bg-zinc-900 border-zinc-700 text-zinc-200 hover:bg-zinc-800'
                                            : 'bg-white border-zinc-300 text-zinc-800 hover:bg-zinc-100'
                                    }`}
                                >
                                    {copied ? <Check size={15} className="text-emerald-500" /> : <Copy size={15} />}
                                    <span>{copied ? t.emailCopied : t.copyEmail}</span>
                                </button>
                            )}

                            {links.calendar && (
                                <a
                                    href={links.calendar}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className={`inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold border transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                        isDarkMode
                                            ? 'bg-violet-500/15 border-violet-500/35 text-violet-300 hover:bg-violet-500/25'
                                            : 'bg-violet-50 border-violet-300 text-violet-800 hover:bg-violet-100'
                                    }`}
                                >
                                    <Calendar size={15} />
                                    <span>{t.scheduleInterview}</span>
                                </a>
                            )}

                            <a
                                href={resumeHref}
                                target="_blank"
                                rel="noopener noreferrer"
                                className={`inline-flex items-center gap-2 px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold border transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${
                                    isDarkMode
                                        ? 'bg-zinc-950/70 border-zinc-800 text-zinc-300 hover:text-white hover:border-zinc-700'
                                        : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:text-black hover:border-zinc-300'
                                }`}
                            >
                                <FileDown size={15} />
                                <span>{t.downloadCv}</span>
                            </a>
                        </div>

                        {/* Social & Direct Reach Row */}
                        {(links.github || links.linkedin || links.phoneDigits) && (
                            <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 pt-2 text-xs sm:text-sm font-medium">
                                {links.github && (
                                    <a
                                        href={links.github}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`inline-flex items-center gap-1.5 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'text-zinc-400 hover:text-violet-300' : 'text-zinc-600 hover:text-violet-700'}`}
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
                                        className={`inline-flex items-center gap-1.5 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'text-zinc-400 hover:text-violet-300' : 'text-zinc-600 hover:text-violet-700'}`}
                                    >
                                        <LinkedinSvg className="w-4 h-4" />
                                        <span>LinkedIn</span>
                                    </a>
                                )}
                                {links.phoneDigits && (
                                    <a
                                        href={`https://wa.me/${links.phoneDigits}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className={`inline-flex items-center gap-1.5 transition-colors rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 ${isDarkMode ? 'text-zinc-400 hover:text-emerald-300' : 'text-zinc-600 hover:text-emerald-700'}`}
                                    >
                                        <Phone size={14} />
                                        <span>WhatsApp</span>
                                    </a>
                                )}
                            </div>
                        )}
                        {/* Subtle Secondary Bridge for Freelance / Scoped Commissions */}
                        <div className={`pt-5 mt-2 border-t text-xs sm:text-sm ${isDarkMode ? 'border-zinc-800/70 text-zinc-400' : 'border-zinc-200/80 text-zinc-600'}`}>
                            <span>{contactSetting?.meta?.commission_prompt || t.defaultCommissionPrompt} </span>
                            <Link
                                href={commissionHref}
                                className={`inline-flex items-center gap-1 font-bold hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded ${
                                    isDarkMode ? 'text-violet-400 hover:text-violet-300' : 'text-violet-700 hover:text-violet-800'
                                }`}
                            >
                                <span>{contactSetting?.meta?.commission_cta || t.defaultCommissionCta}</span>
                                <ArrowRight size={13} />
                            </Link>
                        </div>
                    </div>
                </div>
            </ScrollReveal>
        </section>
    );
}
