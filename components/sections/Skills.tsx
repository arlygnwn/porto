import React, { useMemo } from 'react';
import {
    Database,
    Server,
    Cloud,
    Smartphone,
    Globe,
    Wrench,
    Layers,
    Network,
    Eye,
    Cpu
} from 'lucide-react';
import ScrollReveal from '../ScrollReveal';
import { sanitizeHttpUrl } from '@/utils/url';
import { getBackendCategoryPriority } from '@/utils/text';
import { useAppContext } from '@/providers/AppProvider';
import type { Dictionary } from '@/lib/i18n/dictionaries';
import type { SiteSettingItem, SkillItem } from '@/types/portfolio';

interface SkillDisplayItem extends SkillItem {
    displayIcon: React.ReactNode;
}

const getCategoryIcon = (category: string, size = 18) => {
    const cat = category?.toLowerCase() || '';

    if (cat.includes('iot') || cat.includes('vision') || cat.includes('computer vision')) {
        return <Eye size={size} className="text-violet-600 dark:text-violet-400" />;
    }
    if (cat.includes('network')) {
        return <Network size={size} className="text-cyan-600 dark:text-cyan-400" />;
    }
    if (cat.includes('database') || cat.includes('storage') || cat.includes('sql')) {
        return <Database size={size} className="text-emerald-600 dark:text-emerald-400" />;
    }
    if (cat.includes('devops') || cat.includes('cloud') || cat.includes('ci/cd')) {
        return <Cloud size={size} className="text-sky-600 dark:text-sky-400" />;
    }
    if (cat.includes('backend') || cat.includes('api') || cat.includes('server')) {
        return <Server size={size} className="text-orange-600 dark:text-orange-400" />;
    }
    if (cat.includes('mobile') || cat.includes('android') || cat.includes('ios')) {
        return <Smartphone size={size} className="text-violet-600 dark:text-violet-400" />;
    }
    if (cat.includes('frontend') || cat.includes('web') || cat.includes('ui')) {
        return <Globe size={size} className="text-violet-700 dark:text-violet-400" />;
    }
    if (cat.includes('hardware') || cat.includes('embedded')) {
        return <Cpu size={size} className="text-amber-600 dark:text-amber-400" />;
    }
    if (cat.includes('tool') || cat.includes('system')) {
        return <Wrench size={size} className="text-teal-600 dark:text-teal-400" />;
    }

    return <Layers size={size} className="text-violet-700 dark:text-violet-400" />;
};

interface SkillCardProps {
    category: string;
    icon: React.ReactNode;
    items: SkillDisplayItem[];
    isDarkMode: boolean;
    skillProjectCounts: Record<string, number>;
    handleSkillClick: (skillName: string) => void;
    delay: number;
    t: Dictionary['skills'];
}

const SkillCard = ({
    category,
    icon,
    items,
    isDarkMode,
    skillProjectCounts,
    handleSkillClick,
    delay,
    t
}: SkillCardProps) => {
    return (
        <ScrollReveal
            delay={delay}
            className={`border rounded-2xl sm:rounded-3xl p-5 sm:p-6 flex flex-col gap-4 sm:gap-5 relative overflow-hidden transition-[border-color,box-shadow,transform] duration-200 hover:-translate-y-0.5 group w-full
                ${isDarkMode
                    ? 'bg-linear-to-br from-zinc-900/90 to-zinc-950/90 border-zinc-800/80 hover:border-violet-500/45 hover:shadow-[0_8px_24px_rgb(124,58,237,0.12)]'
                    : 'bg-white border-zinc-200/90 hover:border-violet-600/35 hover:shadow-[0_8px_24px_rgb(109,40,217,0.08)]'
                }`}
        >
            <div className={`absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none -z-10 ${isDarkMode ? 'bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-violet-500/15 via-transparent to-transparent' : 'bg-[radial-gradient(ellipse_at_top_right,var(--tw-gradient-stops))] from-violet-600/8 via-transparent to-transparent'}`} />

            <div className="flex items-center gap-3 relative z-10">
                <div className={`p-2.5 rounded-xl border shadow-xs transition-colors ${isDarkMode ? 'bg-zinc-800/80 border-zinc-700/60 group-hover:border-violet-500/45 group-hover:bg-violet-500/10' : 'bg-zinc-50 border-zinc-200 group-hover:border-violet-300 group-hover:bg-violet-50'}`}>
                    {icon}
                </div>
                <h3 className={`text-lg sm:text-xl font-bold tracking-tight transition-colors ${isDarkMode ? 'text-zinc-50 group-hover:text-violet-300' : 'text-zinc-900 group-hover:text-violet-800'}`}>
                    {category}
                </h3>
            </div>

            <div className="flex flex-wrap gap-2 relative z-10">
                {items.map((skill) => {
                    const count = skillProjectCounts[skill.skill_nm] || 0;
                    const isCore = Boolean(skill.is_core) || String(skill.proficiency || '').toLowerCase() === 'core';

                    return (
                        <button
                            type="button"
                            key={skill.id || skill.skill_nm}
                            onClick={() => handleSkillClick(skill.skill_nm)}
                            title={count > 0 ? `${t.clickToViewPrefix} ${count} ${count === 1 ? t.projectSingular : t.projectPlural} ${t.usingConnector} ${skill.skill_nm}` : `${t.filterByPrefix} ${skill.skill_nm}`}
                            className={`border px-3 py-1.5 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 cursor-pointer
                                transition-colors active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500
                                ${isCore
                                    ? (isDarkMode
                                        ? 'bg-violet-500/12 border-violet-500/40 text-zinc-50 hover:bg-violet-500/20'
                                        : 'bg-violet-50 border-violet-300 text-violet-950 hover:bg-violet-100')
                                    : (isDarkMode
                                        ? 'bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-white hover:border-violet-500/50 hover:bg-violet-500/15'
                                        : 'bg-white border-zinc-200 text-zinc-700 hover:text-violet-900 hover:border-violet-600/40 hover:bg-violet-50')
                                }`}
                        >
                            {isCore && (
                                <span className="w-1.5 h-1.5 rounded-full bg-violet-500 shrink-0" aria-hidden="true" />
                            )}
                            <div className="flex items-center justify-center shrink-0 w-4 h-4 bg-transparent rounded overflow-hidden">
                                {skill.displayIcon}
                            </div>
                            <span className="truncate">{skill.skill_nm}</span>
                            {count > 0 && (
                                <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${
                                    isDarkMode
                                        ? 'bg-zinc-800 text-zinc-300'
                                        : 'bg-zinc-100 text-zinc-600'
                                }`}>
                                    {count}
                                </span>
                            )}
                        </button>
                    );
                })}
            </div>
        </ScrollReveal>
    );
};

interface SkillsProps {
    isDarkMode: boolean;
    skills: SkillItem[];
    skillProjectCounts?: Record<string, number>;
    sectionSetting?: SiteSettingItem | null;
    handleSkillClick: (skillName: string) => void;
}

export default function Skills({
    isDarkMode,
    skills,
    skillProjectCounts = {},
    sectionSetting,
    handleSkillClick
}: SkillsProps) {
    const { dict } = useAppContext();
    const t = dict.skills;
    const textMuted = isDarkMode ? 'text-zinc-400' : 'text-zinc-600';

    // Group skills by category and sort Backend -> Databases -> DevOps -> Networking -> Other
    const orderedGroups = useMemo(() => {
        const groups: Record<string, { icon: React.ReactNode; items: SkillDisplayItem[] }> = {};
        skills.forEach(skill => {
            const category = skill.services || t.otherSkills;
            if (!groups[category]) {
                groups[category] = { icon: getCategoryIcon(category, 18), items: [] };
            }
            const safeIconUrl = sanitizeHttpUrl(skill.icon_url);
            const displayIcon = safeIconUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={safeIconUrl} alt={`${skill.skill_nm} icon`} className="w-3.75 h-3.75 object-contain" />
            ) : getCategoryIcon(category, 15);

            groups[category].items.push({ ...skill, displayIcon });
        });

        // Sort skills within each category: core first, then project usage count descending
        for (const group of Object.values(groups)) {
            group.items.sort((a, b) => {
                const aCore = a.is_core || String(a.proficiency || '').toLowerCase() === 'core' ? 0 : 1;
                const bCore = b.is_core || String(b.proficiency || '').toLowerCase() === 'core' ? 0 : 1;
                if (aCore !== bCore) return aCore - bCore;

                const aCount = skillProjectCounts[a.skill_nm] || 0;
                const bCount = skillProjectCounts[b.skill_nm] || 0;
                if (aCount !== bCount) return bCount - aCount;

                return String(a.skill_nm || '').localeCompare(String(b.skill_nm || ''));
            });
        }

        return Object.entries(groups).sort(([catA], [catB]) => {
            const diff = getBackendCategoryPriority(catA) - getBackendCategoryPriority(catB);
            return diff !== 0 ? diff : catA.localeCompare(catB);
        });
    }, [skills, skillProjectCounts, t.otherSkills]);

    return (
        <section id="skills" className="w-full flex flex-col justify-center px-4 sm:px-6 lg:px-8 py-14 sm:py-20 lg:py-24 relative overflow-hidden">
            <ScrollReveal className="w-full max-w-6xl mx-auto mb-8 sm:mb-12 relative z-10">
                <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                    <div>
                        <h2 className={`text-2xl sm:text-4xl font-extrabold tracking-tight ${isDarkMode ? 'text-zinc-50' : 'text-zinc-900'}`}>
                            {sectionSetting?.title || t.defaultTitle}
                        </h2>
                        <div className={`h-1 w-14 sm:w-16 mt-3 rounded-full ${isDarkMode ? 'bg-violet-500/70' : 'bg-violet-700/50'}`} />
                        {sectionSetting?.subtitle && (
                            <p className={`text-sm sm:text-[15px] mt-3 font-normal max-w-2xl ${textMuted}`}>
                                {sectionSetting.subtitle}
                            </p>
                        )}
                    </div>

                    {/* Inline Legend for Mobile & Desktop Clarity */}
                    <div className={`flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium ${textMuted}`}>
                        <span className="inline-flex items-center gap-1.5">
                            <span className="w-2 h-2 rounded-full bg-violet-500" aria-hidden="true" />
                            <span>{t.coreProductionStack}</span>
                        </span>
                        <span className="inline-flex items-center gap-1.5">
                            <span className={`font-mono text-[11px] px-1.5 py-0.5 rounded-md ${isDarkMode ? 'bg-zinc-800 text-zinc-300' : 'bg-zinc-200/80 text-zinc-700'}`}>3</span>
                            <span>{t.projectsUsingTech}</span>
                        </span>
                    </div>
                </div>
            </ScrollReveal>

            <div className="w-full max-w-6xl mx-auto relative z-10">
                {orderedGroups.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
                        {orderedGroups.map(([category, { icon, items }], idx) => (
                            <SkillCard
                                key={category}
                                category={category}
                                icon={icon}
                                items={items}
                                isDarkMode={isDarkMode}
                                skillProjectCounts={skillProjectCounts}
                                handleSkillClick={handleSkillClick}
                                delay={idx * 40}
                                t={t}
                            />
                        ))}
                    </div>
                ) : (
                    <div className={`border border-dashed rounded-2xl p-12 text-center font-sans text-sm w-full ${isDarkMode ? 'bg-zinc-900/60 border-zinc-800 text-zinc-400' : 'bg-white border-zinc-200 text-zinc-600'}`}>
                        {t.empty}
                    </div>
                )}
            </div>
        </section>
    );
}
