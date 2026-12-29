"use client";

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { createClient } from '@/utils/supabase/client';
import { fetchAndProcessPortfolioData } from '@/utils/portfolio';
import { useAppContext } from '@/providers/AppProvider';
import { localizePath } from '@/lib/i18n/config';
import Hero from '@/components/sections/Hero';
import BackendProofBar from '@/components/sections/BackendProofBar';
import Experience from '@/components/sections/Experience';
import Projects from '@/components/sections/Projects';
import Skills from '@/components/sections/Skills';
import Profile from '@/components/sections/Profile';
import Contact from '@/components/sections/Contact';
import ProjectDetailModal from '@/components/ProjectDetailModal';
import RecruiterQuickViewModal from '@/components/RecruiterQuickViewModal';
import { ChevronUp } from 'lucide-react';
import { motion } from 'framer-motion';
import ProjectLibraryModal from '@/components/ProjectLibraryModal';
import { extractProfileLinks, resolveCandidateNames } from '@/utils/text';
import type {
    CertificationItem,
    EducationItem,
    EngineeringPrincipleItem,
    ExperienceItem,
    NavMenuItem,
    ProfileData,
    ProjectItem,
    SiteSettingItem,
    SkillItem,
} from '@/types/portfolio';

interface PortfolioLandingProps {
    initialProfile: ProfileData | null;
    initialExperiences: ExperienceItem[];
    initialEducations: EducationItem[];
    initialProjectLibrary: ProjectItem[];
    initialSkills: SkillItem[];
    initialCertifications?: CertificationItem[];
    initialSiteSettings?: Record<string, SiteSettingItem>;
    initialNavMenus?: NavMenuItem[];
    initialEngineeringPrinciples?: EngineeringPrincipleItem[];
    initialSkillProjectCounts?: Record<string, number>;
    initialTotalExperienceLabel?: string;
}

export default function PortfolioLanding({
    initialProfile,
    initialExperiences,
    initialEducations,
    initialProjectLibrary,
    initialSkills,
    initialCertifications = [],
    initialSiteSettings = {},
    initialNavMenus = [],
    initialEngineeringPrinciples = [],
    initialSkillProjectCounts = {},
    initialTotalExperienceLabel = 'Backend Engineer'
}: PortfolioLandingProps) {
    const [myProfile, setMyProfile] = useState<ProfileData | null>(initialProfile);
    const [experiences, setExperiences] = useState<ExperienceItem[]>(initialExperiences);
    const [educations, setEducations] = useState<EducationItem[]>(initialEducations);
    const [projectLibrary, setProjectLibrary] = useState<ProjectItem[]>(initialProjectLibrary);
    const [skills, setSkills] = useState<SkillItem[]>(initialSkills);
    const [certifications, setCertifications] = useState<CertificationItem[]>(initialCertifications);
    const [siteSettings, setSiteSettings] = useState<Record<string, SiteSettingItem>>(initialSiteSettings);
    const [engineeringPrinciples, setEngineeringPrinciples] = useState<EngineeringPrincipleItem[]>(initialEngineeringPrinciples);
    const [skillProjectCounts, setSkillProjectCounts] = useState<Record<string, number>>(initialSkillProjectCounts);
    const [totalExperienceLabel, setTotalExperienceLabel] = useState<string>(initialTotalExperienceLabel);

    const [isLoading, setIsLoading] = useState(!initialProfile);
    const [isDatabaseOnline, setIsDatabaseOnline] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
    const [isLibraryOpen, setIsLibraryOpen] = useState(false);
    const [debugError, setDebugError] = useState<string | null>(null);
    const {
        locale,
        dict,
        activeSection,
        setActiveSection,
        isManualScrollingRef,
        startManualScroll,
        isDarkMode,
        isRecruiterModalOpen,
        setIsRecruiterModalOpen,
        navMenus,
        setNavMenus,
        setBrandName,
        setBrandTag
    } = useAppContext();

    useEffect(() => {
        if (initialNavMenus.length > 0) {
            setNavMenus(initialNavMenus);
        }
    }, [initialNavMenus, setNavMenus]);

    useEffect(() => {
        const { shortName } = resolveCandidateNames(myProfile, '');
        if (shortName) setBrandName(shortName);
        const tag = siteSettings.hero?.meta?.brand_tag || '';
        setBrandTag(tag);
    }, [myProfile, siteSettings, setBrandName, setBrandTag]);

    // Centralized body scroll lock prevents race conditions when switching between modals
    const isAnyModalOpen = isLibraryOpen || Boolean(selectedProject) || isRecruiterModalOpen;
    useEffect(() => {
        document.body.style.overflow = isAnyModalOpen ? 'hidden' : '';
        return () => {
            document.body.style.overflow = '';
        };
    }, [isAnyModalOpen]);

    useEffect(() => {
        const supabase = createClient();
        async function initializeAndFetch() {
            let timeoutId: ReturnType<typeof setTimeout> | undefined;
            try {
                const targetUuid = process.env.NEXT_PUBLIC_USER_UUID;
                if (!targetUuid) {
                    setIsLoading(false);
                    return;
                }

                const fetchPromise = fetchAndProcessPortfolioData(supabase, targetUuid, locale);
                const timeoutPromise = new Promise<never>((_, reject) => {
                    timeoutId = setTimeout(() => reject(new Error("Client database connection timeout")), 8000);
                });

                const processed = await Promise.race([fetchPromise, timeoutPromise]);

                setMyProfile(processed.myProfile);
                setExperiences(processed.experiences);
                setEducations(processed.educations);
                setProjectLibrary(processed.projectLibrary);
                setSkills(processed.skills);
                setCertifications(processed.certifications || []);
                if (processed.siteSettings) setSiteSettings(processed.siteSettings);
                if (processed.navMenus && processed.navMenus.length > 0) setNavMenus(processed.navMenus);
                if (processed.engineeringPrinciples) setEngineeringPrinciples(processed.engineeringPrinciples);
                setSkillProjectCounts(processed.skillProjectCounts || {});
                setTotalExperienceLabel(processed.totalExperienceLabel || 'Backend Engineer');
                setIsDatabaseOnline(true);
                setDebugError(null);

            } catch (err: unknown) {
                console.warn("System Relational Assembly Fallback:", err instanceof Error ? err.message : String(err));
                setDebugError(err instanceof Error ? err.message : String(err));
                setIsDatabaseOnline(false);
            } finally {
                if (timeoutId) clearTimeout(timeoutId);
                setIsLoading(false);
            }
        }
        initializeAndFetch();

        // Debounce incoming database updates to prevent refetch floods
        let debounceTimer: ReturnType<typeof setTimeout> | null = null;
        const relevantTables = ['profiles', 'experiences', 'educations', 'projects', 'skills', 'project_skills', 'site_settings', 'nav_menus', 'engineering_principles'];

        let channel = supabase.channel('schema-db-changes');
        relevantTables.forEach((table) => {
            channel = channel.on(
                'postgres_changes',
                { event: '*', schema: 'public', table },
                (payload) => {
                    if (debounceTimer) clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => {
                        if (process.env.NODE_ENV !== 'production') {
                            console.log(`Supabase Realtime Triggered for ${table}:`, payload);
                        }
                        initializeAndFetch();
                    }, 800);
                }
            );
        });

        channel.subscribe((status) => {
            if (process.env.NODE_ENV !== 'production') {
                console.log('Supabase Realtime Status:', status);
            }
        });

        return () => {
            if (debounceTimer) clearTimeout(debounceTimer);
            supabase.removeChannel(channel);
        };
    }, [setNavMenus, locale]);

    const filteredProjects = projectLibrary.filter(p =>
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.tech.some((t: string) => t.toLowerCase().includes(searchQuery.toLowerCase()))
    );

    const handleProjectClick = (projectId: string) => {
        const project = projectLibrary.find(p => p.id === projectId);
        if (project) {
            setSelectedProject(project);
        }
    };

    const handleSkillClick = (skillName: string) => {
        setSearchQuery(skillName);
        setIsLibraryOpen(true);
    };

    const handleNavigateFromModal = (targetId: string) => {
        setSelectedProject(null);
        setIsLibraryOpen(false);
        setIsRecruiterModalOpen(false);
        startManualScroll(2000);
        setActiveSection(targetId);
        window.history.replaceState(null, "", `#${targetId}`);
        requestAnimationFrame(() => {
            document.getElementById(targetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
    };

    useEffect(() => {
        if (isLoading) return;
        const sections = document.querySelectorAll("section[id]");

        const observer = new IntersectionObserver((entries) => {
            if (isManualScrollingRef.current) return;
            const visible = entries.find(e => e.isIntersecting);
            if (visible) {
                setActiveSection(visible.target.id);
            }
        }, { rootMargin: "-45% 0px -45% 0px" });

        sections.forEach(s => observer.observe(s));
        return () => sections.forEach(s => observer.unobserve(s));
    }, [isLoading, setActiveSection, isManualScrollingRef]);

    // Keep the browser tab title in sync with the section currently in view
    useEffect(() => {
        const { shortName } = resolveCandidateNames(myProfile, 'Portfolio');
        const label = navMenus.find(l => l.target_id === activeSection)?.label;
        document.title = label ? `${shortName} | ${label}` : shortName;
    }, [activeSection, navMenus, myProfile]);

    const scrollToTop = () => {
        startManualScroll(2000);
        setActiveSection('home');
        document.getElementById('home')?.scrollIntoView({ behavior: 'smooth' });
    };

    if (isLoading) {
        return (
            <div className={`flex justify-center items-center min-h-screen ${isDarkMode ? 'bg-zinc-950 text-zinc-500' : 'bg-zinc-50 text-zinc-400'} font-sans text-sm tracking-wide animate-pulse`}>
                {dict.layout.loading}
            </div>
        );
    }

    const footerLinks = extractProfileLinks(myProfile);
    const { fullName } = resolveCandidateNames(myProfile, 'Arly');
    const resumeHref = localizePath('/resume', locale);
    const commissionHref = localizePath('/commission', locale);

    return (
        <>
            {debugError && (
                <div className="fixed top-20 left-4 right-4 bg-rose-50/90 dark:bg-rose-950/90 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 p-4 rounded-2xl z-50 text-sm font-sans backdrop-blur-md shadow-lg">
                    {dict.layout.offlineBanner}
                </div>
            )}

            <main>
                {/* ═══════════════════════ 1. HOME HERO ═══════════════════════ */}
                <Hero
                    isDarkMode={isDarkMode}
                    isDatabaseOnline={isDatabaseOnline}
                    myProfile={myProfile}
                    skills={skills}
                    totalExperienceLabel={totalExperienceLabel}
                    heroSetting={siteSettings.hero}
                    onOpenRecruiterModal={() => setIsRecruiterModalOpen(true)}
                    onSkillClick={handleSkillClick}
                />

                {/* ═══════════════════════ 1.5 BACKEND PROOF BAR ═══════════════════════ */}
                <BackendProofBar
                    isDarkMode={isDarkMode}
                    isDatabaseOnline={isDatabaseOnline}
                    totalExperienceLabel={totalExperienceLabel}
                    projectCount={projectLibrary.length}
                    rolesCount={experiences.length}
                    proofBarSetting={siteSettings.proof_bar}
                />

                <div className={`w-full h-px bg-linear-to-r ${isDarkMode ? 'from-transparent via-zinc-800 to-transparent' : 'from-transparent via-zinc-300 to-transparent'}`} />

                {/* ═══════════════════════ 2. EXPERIENCE ═══════════════════════ */}
                <Experience
                    isDarkMode={isDarkMode}
                    experiences={experiences}
                    projectLibrary={projectLibrary}
                    totalExperienceLabel={totalExperienceLabel}
                    sectionSetting={siteSettings.experience}
                    handleProjectClick={handleProjectClick}
                />

                <div className={`w-full h-px bg-linear-to-r ${isDarkMode ? 'from-transparent via-zinc-800 to-transparent' : 'from-transparent via-zinc-300 to-transparent'}`} />

                {/* ═══════════════════════ 3. PROJECT LIBRARY ═══════════════════════ */}
                <Projects
                    isDarkMode={isDarkMode}
                    projects={projectLibrary}
                    sectionSetting={siteSettings.projects}
                    onProjectClick={handleProjectClick}
                    onExploreClick={() => setIsLibraryOpen(true)}
                />

                <div className={`w-full h-px bg-linear-to-r ${isDarkMode ? 'from-transparent via-zinc-800 to-transparent' : 'from-transparent via-zinc-300 to-transparent'}`} />

                {/* ═══════════════════════ 3.5 SKILLS ═══════════════════════ */}
                <Skills
                    isDarkMode={isDarkMode}
                    skills={skills}
                    skillProjectCounts={skillProjectCounts}
                    sectionSetting={siteSettings.skills}
                    handleSkillClick={handleSkillClick}
                />

                <div className={`w-full h-px bg-linear-to-r ${isDarkMode ? 'from-transparent via-zinc-800 to-transparent' : 'from-transparent via-zinc-300 to-transparent'}`} />

                {/* ═══════════════════════ 4. PROFILE ═══════════════════════ */}
                <Profile
                    isDarkMode={isDarkMode}
                    myProfile={myProfile}
                    educations={educations}
                    certifications={certifications}
                    engineeringPrinciples={engineeringPrinciples}
                    sectionSetting={siteSettings.profile}
                    projectLibrary={projectLibrary}
                    handleProjectClick={handleProjectClick}
                    scrollToTop={scrollToTop}
                />

                <div className={`w-full h-px bg-linear-to-r ${isDarkMode ? 'from-transparent via-zinc-800 to-transparent' : 'from-transparent via-zinc-300 to-transparent'}`} />

                {/* ═══════════════════════ 5. CONTACT / HIRE ME ═══════════════════════ */}
                <Contact
                    isDarkMode={isDarkMode}
                    myProfile={myProfile}
                    contactSetting={siteSettings.contact}
                />

                {/* ═══════════════════════ FOOTER ═══════════════════════ */}
                <footer className={`w-full py-8 sm:py-12 px-4 border-t ${isDarkMode ? 'border-zinc-900/50' : 'border-zinc-200/60'} mt-4 sm:mt-8 relative z-10`}>
                    <div className="max-w-6xl mx-auto flex flex-col items-center gap-5">
                        <motion.button
                            type="button"
                            whileHover={{ y: -5, scale: 1.1 }}
                            whileTap={{ scale: 0.9 }}
                            onClick={scrollToTop}
                            className={`p-4 rounded-2xl border shadow-md transition-colors cursor-pointer ${isDarkMode ? 'bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:border-zinc-700 hover:bg-zinc-800' : 'bg-white border-zinc-200 text-zinc-600 hover:text-zinc-800 hover:border-zinc-300 hover:bg-zinc-50'}`}
                            aria-label={dict.footer.scrollToTop}
                        >
                            <ChevronUp size={20} />
                        </motion.button>

                        <div className={`flex flex-wrap items-center justify-center gap-4 text-xs font-semibold ${isDarkMode ? 'text-zinc-400' : 'text-zinc-600'}`}>
                            <a href={resumeHref} target="_blank" rel="noopener noreferrer" className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                                {dict.footer.resumePdf}
                            </a>
                            <Link href={commissionHref} className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                                {dict.footer.commissions}
                            </Link>
                            {footerLinks.github && (
                                <a href={footerLinks.github} target="_blank" rel="noopener noreferrer" className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                                    GitHub
                                </a>
                            )}
                            {footerLinks.linkedin && (
                                <a href={footerLinks.linkedin} target="_blank" rel="noopener noreferrer" className="hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 rounded">
                                    LinkedIn
                                </a>
                            )}
                        </div>

                        <div className={`flex flex-col items-center gap-2 text-xs font-bold tracking-widest ${isDarkMode ? 'text-zinc-500' : 'text-zinc-500'}`}>
                            <span>© {new Date().getFullYear()} {fullName} — {dict.footer.allRightsReserved}</span>
                        </div>
                    </div>
                </footer>
            </main>

            <ProjectLibraryModal
                isOpen={isLibraryOpen}
                onClose={() => setIsLibraryOpen(false)}
                isDarkMode={isDarkMode}
                searchQuery={searchQuery}
                setSearchQuery={setSearchQuery}
                filteredProjects={filteredProjects}
                onProjectClick={handleProjectClick}
            />

            <ProjectDetailModal
                isOpen={!!selectedProject}
                project={selectedProject}
                onClose={() => setSelectedProject(null)}
                onNavigateSection={handleNavigateFromModal}
                isDarkMode={isDarkMode}
            />

            <RecruiterQuickViewModal
                isOpen={isRecruiterModalOpen}
                onClose={() => setIsRecruiterModalOpen(false)}
                isDarkMode={isDarkMode}
                myProfile={myProfile}
                skills={skills}
                experiences={experiences}
                projectLibrary={projectLibrary}
                educations={educations}
                totalExperienceLabel={totalExperienceLabel}
                onProjectClick={handleProjectClick}
            />
        </>
    );
}
