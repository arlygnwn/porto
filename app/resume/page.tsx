import React, { Suspense } from 'react';
import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import { fetchAndProcessPortfolioData, withTimeout } from '@/utils/portfolio';
import type {
    EducationItem,
    ExperienceItem,
    ProfileData,
    ProjectItem,
    SkillItem,
} from '@/types/portfolio';
import ResumeView from './ResumeView';

export const metadata: Metadata = {
    title: "arly_cv",
    description: "Downloadable real-time, ATS-optimized Curriculum Vitae and technical resume for Arly - Backend Developer & Systems Specialist.",
};

export const revalidate = false;

export default async function ResumePage() {
    const targetUuid = process.env.NEXT_PUBLIC_USER_UUID;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    let initialProfile: ProfileData | null = null;
    let initialExperiences: ExperienceItem[] = [];
    let initialEducations: EducationItem[] = [];
    let initialProjectLibrary: ProjectItem[] = [];
    let initialSkills: SkillItem[] = [];

    if (targetUuid && supabaseUrl && supabaseKey) {
        try {
            const supabase = createClient(supabaseUrl, supabaseKey);

            // Fetch with an 8s timeout safeguard (timer cleared on settle) so slow/cold-start Supabase never hangs SSR
            const processed = await withTimeout(
                fetchAndProcessPortfolioData(supabase, targetUuid),
                8000
            );

            if (processed) {
                initialProfile = processed.myProfile;
                initialExperiences = processed.experiences;
                initialEducations = processed.educations;
                initialProjectLibrary = processed.projectLibrary;
                initialSkills = processed.skills;
            } else {
                console.warn("Resume SSR Supabase fetch timed out (8s); falling back to client-side fetch.");
            }

        } catch (err) {
            console.warn("Resume server compilation fallback:", err instanceof Error ? err.message : String(err));
        }
    }

    return (
        <Suspense fallback={
            <div className="flex justify-center items-center min-h-screen bg-zinc-100 text-zinc-500 font-sans text-sm tracking-wide animate-pulse">
                Compiling Resume...
            </div>
        }>
            <ResumeView
                initialProfile={initialProfile}
                initialExperiences={initialExperiences}
                initialEducations={initialEducations}
                initialProjectLibrary={initialProjectLibrary}
                initialSkills={initialSkills}
            />
        </Suspense>
    );
}
