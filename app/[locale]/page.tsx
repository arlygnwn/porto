import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { fetchAndProcessPortfolioData, withTimeout } from '@/utils/portfolio';
import { extractProfileLinks, resolveCandidateNames } from '@/utils/text';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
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
import PortfolioLanding from '../PortfolioLanding';

export const revalidate = false;

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale } = await params;
    const dict = getDictionary(isValidLocale(locale) ? locale : 'en');
    return {
        title: dict.metadata.siteTitle,
    };
}

export default async function Page({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    if (!isValidLocale(locale)) {
        notFound();
    }

    const targetUuid = process.env.NEXT_PUBLIC_USER_UUID;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    let initialProfile: ProfileData | null = null;
    let initialExperiences: ExperienceItem[] = [];
    let initialEducations: EducationItem[] = [];
    let initialProjectLibrary: ProjectItem[] = [];
    let initialSkills: SkillItem[] = [];
    let initialCertifications: CertificationItem[] = [];
    let initialSiteSettings: Record<string, SiteSettingItem> = {};
    let initialNavMenus: NavMenuItem[] = [];
    let initialEngineeringPrinciples: EngineeringPrincipleItem[] = [];
    let initialSkillProjectCounts: Record<string, number> = {};
    let initialTotalExperienceLabel = 'Backend Engineer';

    if (targetUuid && supabaseUrl && supabaseKey) {
        try {
            const supabase = createClient(supabaseUrl, supabaseKey);

            // Fetch with an 8s timeout (timer cleared on settle) so slow/cold-start Supabase never hangs SSR
            const processed = await withTimeout(
                fetchAndProcessPortfolioData(supabase, targetUuid, locale),
                8000
            );

            if (processed) {
                initialProfile = processed.myProfile;
                initialExperiences = processed.experiences;
                initialEducations = processed.educations;
                initialProjectLibrary = processed.projectLibrary;
                initialSkills = processed.skills;
                initialCertifications = processed.certifications || [];
                initialSiteSettings = processed.siteSettings || {};
                initialNavMenus = processed.navMenus || [];
                initialEngineeringPrinciples = processed.engineeringPrinciples || [];
                initialSkillProjectCounts = processed.skillProjectCounts || {};
                initialTotalExperienceLabel = processed.totalExperienceLabel || 'Backend Engineer';
            } else {
                console.warn('SSR Supabase fetch timed out (8s); falling back to client-side fetch.');
            }
        } catch (err) {
            console.warn(
                'Server-side data compilation fallback:',
                err instanceof Error ? err.message : String(err)
            );
        }
    }

    const socialLinks = extractProfileLinks(initialProfile);
    const { fullName, shortName, hasDistinctShortName } = resolveCandidateNames(initialProfile, 'Arly');
    const sameAs = [socialLinks.github, socialLinks.linkedin, ...socialLinks.websites].filter(Boolean);
    const knowsAbout = initialSkills.map((s) => s?.skill_nm).filter(Boolean).slice(0, 15);

    const profileDescription = initialProfile?.summary || initialProfile?.description || null;

    const personJsonLd = {
        '@context': 'https://schema.org',
        '@type': 'Person',
        name: fullName,
        ...(hasDistinctShortName ? { alternateName: shortName } : {}),
        jobTitle: initialProfile?.job || 'Backend Developer',
        url: `https://arly.tigaempat.com/${locale}`,
        ...(profileDescription ? { description: profileDescription } : {}),
        ...(sameAs.length > 0 ? { sameAs } : {}),
        ...(knowsAbout.length > 0 ? { knowsAbout } : {}),
    };

    return (
        <>
            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(personJsonLd).replace(/</g, '\\u003c'),
                }}
            />
            <PortfolioLanding
                initialProfile={initialProfile}
                initialExperiences={initialExperiences}
                initialEducations={initialEducations}
                initialProjectLibrary={initialProjectLibrary}
                initialSkills={initialSkills}
                initialCertifications={initialCertifications}
                initialSiteSettings={initialSiteSettings}
                initialNavMenus={initialNavMenus}
                initialEngineeringPrinciples={initialEngineeringPrinciples}
                initialSkillProjectCounts={initialSkillProjectCounts}
                initialTotalExperienceLabel={initialTotalExperienceLabel}
            />
        </>
    );
}
