import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { fetchAndProcessPortfolioData, withTimeout } from '@/utils/portfolio';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type {
    CertificationItem,
    EducationItem,
    ExperienceItem,
    ProfileData,
    ProjectItem,
    SkillItem,
} from '@/types/portfolio';
import ResumeView from '../../resume/ResumeView';

export const revalidate = false;

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale: rawLocale } = await params;
    const locale = isValidLocale(rawLocale) ? rawLocale : 'en';
    const dict = getDictionary(locale);

    return {
        title: 'arly_cv',
        description: dict.metadata.resumeDescription,
        alternates: {
            canonical: `https://arly.tigaempat.com/${locale}/resume`,
            languages: {
                en: 'https://arly.tigaempat.com/en/resume',
                id: 'https://arly.tigaempat.com/id/resume',
            },
        },
    };
}

export default async function ResumePage({
    params,
}: {
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;
    if (!isValidLocale(locale)) {
        notFound();
    }

    const dict = getDictionary(locale);
    const targetUuid = process.env.NEXT_PUBLIC_USER_UUID;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    let initialProfile: ProfileData | null = null;
    let initialExperiences: ExperienceItem[] = [];
    let initialEducations: EducationItem[] = [];
    let initialProjectLibrary: ProjectItem[] = [];
    let initialSkills: SkillItem[] = [];
    let initialCertifications: CertificationItem[] = [];
    let totalExperienceLabel = '';

    if (targetUuid && supabaseUrl && supabaseKey) {
        try {
            const supabase = createClient(supabaseUrl, supabaseKey);

            // Fetch with an 8s timeout safeguard (timer cleared on settle) so slow/cold-start Supabase never hangs SSR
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
                totalExperienceLabel = processed.totalExperienceLabel || '';
            } else {
                console.warn('Resume SSR Supabase fetch timed out (8s); falling back to client-side fetch.');
            }
        } catch (err) {
            console.warn(
                'Resume server compilation fallback:',
                err instanceof Error ? err.message : String(err)
            );
        }
    }

    return (
        <Suspense
            fallback={
                <div className="flex justify-center items-center min-h-screen bg-zinc-100 text-zinc-500 font-sans text-sm tracking-wide animate-pulse">
                    {dict.resume.compiling}
                </div>
            }
        >
            <ResumeView
                initialProfile={initialProfile}
                initialExperiences={initialExperiences}
                initialEducations={initialEducations}
                initialProjectLibrary={initialProjectLibrary}
                initialSkills={initialSkills}
                initialCertifications={initialCertifications}
                totalExperienceLabel={totalExperienceLabel}
            />
        </Suspense>
    );
}
