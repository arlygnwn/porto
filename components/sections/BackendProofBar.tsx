import React from 'react';
import { Briefcase, FolderGit2, Server, CheckCircle2 } from 'lucide-react';
import ScrollReveal from '../ScrollReveal';
import type { SiteSettingItem } from '@/types/portfolio';

interface BackendProofBarProps {
    isDarkMode: boolean;
    isDatabaseOnline: boolean;
    totalExperienceLabel: string;
    projectCount: number;
    rolesCount: number;
    proofBarSetting?: SiteSettingItem | null;
}

export default function BackendProofBar({
    isDarkMode,
    isDatabaseOnline,
    totalExperienceLabel,
    projectCount,
    rolesCount,
    proofBarSetting,
}: BackendProofBarProps) {
    const cardClass = isDarkMode
        ? 'bg-zinc-900/75 border-zinc-800/80 hover:border-violet-500/40'
        : 'bg-white border-zinc-200/90 hover:border-violet-600/35 shadow-xs';

    const labelClass = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';
    const valueClass = isDarkMode ? 'text-zinc-50' : 'text-zinc-900';

    return (
        <section aria-label="Backend Engineering Highlights" className="w-full px-4 sm:px-6 lg:px-8 pt-0 pb-12 sm:pb-16 relative z-10">
            <ScrollReveal className="w-full max-w-6xl mx-auto grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                <div className={`border rounded-2xl p-4 sm:p-5 transition-colors ${cardClass}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${labelClass}`}>
                            Experience
                        </span>
                        <Briefcase size={15} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                    </div>
                    <p className={`text-lg sm:text-xl font-extrabold tracking-tight ${valueClass}`}>
                        {totalExperienceLabel}
                    </p>
                    <p className={`text-xs mt-0.5 ${labelClass}`}>
                        {rolesCount > 0 ? `${rolesCount} Professional ${rolesCount === 1 ? 'Role' : 'Roles'}` : 'Backend & Systems'}
                    </p>
                </div>

                <div className={`border rounded-2xl p-4 sm:p-5 transition-colors ${cardClass}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${labelClass}`}>
                            Systems Built
                        </span>
                        <FolderGit2 size={15} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                    </div>
                    <p className={`text-lg sm:text-xl font-extrabold tracking-tight ${valueClass}`}>
                        {projectCount > 0 ? `${projectCount}+` : 'Production'}
                    </p>
                    <p className={`text-xs mt-0.5 ${labelClass}`}>
                        APIs, Services &amp; Infra
                    </p>
                </div>

                <div className={`border rounded-2xl p-4 sm:p-5 transition-colors ${cardClass}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${labelClass}`}>
                            Core Focus
                        </span>
                        <Server size={15} className={isDarkMode ? 'text-violet-400' : 'text-violet-700'} />
                    </div>
                    <p className={`text-base sm:text-lg font-extrabold tracking-tight ${valueClass}`}>
                        {proofBarSetting?.title || 'APIs · SQL · DevOps'}
                    </p>
                    <p className={`text-xs mt-0.5 ${labelClass}`}>
                        {proofBarSetting?.subtitle || 'Reliability & Clean Code'}
                    </p>
                </div>

                <div className={`border rounded-2xl p-4 sm:p-5 transition-colors ${cardClass}`}>
                    <div className="flex items-center justify-between gap-2 mb-2">
                        <span className={`text-[11px] font-bold uppercase tracking-wider ${labelClass}`}>
                            Status
                        </span>
                        <CheckCircle2 size={15} className={isDatabaseOnline ? 'text-emerald-500' : 'text-zinc-400'} />
                    </div>
                    <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full shrink-0 ${isDatabaseOnline ? 'bg-emerald-500' : 'bg-zinc-400'}`} />
                        <p className={`text-base sm:text-lg font-extrabold tracking-tight ${valueClass}`}>
                            {proofBarSetting?.badge_text || 'Ready to Join'}
                        </p>
                    </div>
                    <p className={`text-xs mt-0.5 ${labelClass}`}>
                        {proofBarSetting?.meta?.status_subtitle || 'Remote · Hybrid · On-site'}
                    </p>
                </div>
            </ScrollReveal>
        </section>
    );
}
