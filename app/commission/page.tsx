import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import { fetchAndProcessPortfolioData, fetchCommissionCmsData, withTimeout } from '@/utils/portfolio';
import type { CommissionCmsData, NavMenuItem, ProfileData, ProjectItem } from '@/types/portfolio';
import CommissionClient from './CommissionClient';

export const metadata: Metadata = {
    title: "Arly | Commissions & Project Inquiries",
    description: "Accepting scoped freelance projects and commissions for backend APIs, database optimization, and DevOps automation.",
    openGraph: {
        title: "Arly | Commissions & Project Inquiries",
        description: "Accepting scoped freelance projects and commissions for backend APIs, database optimization, and DevOps automation.",
        url: "https://arly.tigaempat.com/commission",
    }
};

export const revalidate = false;

export default async function CommissionPage() {
    const targetUuid = process.env.NEXT_PUBLIC_USER_UUID;
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

    let initialProfile: ProfileData | null = null;
    let featuredProjects: ProjectItem[] = [];
    let initialNavMenus: NavMenuItem[] = [];
    let initialCms: CommissionCmsData | null = null;

    if (targetUuid && supabaseUrl && supabaseKey) {
        try {
            const supabase = createClient(supabaseUrl, supabaseKey);
            const result = await withTimeout(
                Promise.all([
                    fetchAndProcessPortfolioData(supabase, targetUuid),
                    fetchCommissionCmsData(supabase, targetUuid)
                ]),
                8000
            );

            if (result) {
                const [processed, cmsData] = result;
                initialProfile = processed.myProfile;
                featuredProjects = processed.projectLibrary.slice(0, 3);
                initialNavMenus = processed.navMenus || [];
                initialCms = cmsData;
            } else {
                console.warn("Commission SSR Supabase fetch timed out (8s); using fallback defaults.");
            }
        } catch (err) {
            console.warn("Commission server data fallback:", err instanceof Error ? err.message : String(err));
        }
    }

    return (
        <CommissionClient
            initialProfile={initialProfile}
            featuredProjects={featuredProjects}
            initialNavMenus={initialNavMenus}
            initialCms={initialCms}
        />
    );
}
