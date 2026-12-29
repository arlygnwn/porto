import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { fetchAndProcessPortfolioData, fetchCommissionCmsData, withTimeout } from '@/utils/portfolio';
import { isValidLocale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';
import type { CommissionCmsData, NavMenuItem, ProfileData, ProjectItem } from '@/types/portfolio';
import CommissionClient from '../../commission/CommissionClient';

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
        title: dict.metadata.commissionTitle,
        description: dict.metadata.commissionDescription,
        alternates: {
            canonical: `https://arly.tigaempat.com/${locale}/commission`,
            languages: {
                en: 'https://arly.tigaempat.com/en/commission',
                id: 'https://arly.tigaempat.com/id/commission',
            },
        },
        openGraph: {
            title: dict.metadata.commissionTitle,
            description: dict.metadata.commissionDescription,
            url: `https://arly.tigaempat.com/${locale}/commission`,
        },
    };
}

export default async function CommissionPage({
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
    let featuredProjects: ProjectItem[] = [];
    let initialNavMenus: NavMenuItem[] = [];
    let initialCms: CommissionCmsData | null = null;

    if (targetUuid && supabaseUrl && supabaseKey) {
        try {
            const supabase = createClient(supabaseUrl, supabaseKey);
            const result = await withTimeout(
                Promise.all([
                    fetchAndProcessPortfolioData(supabase, targetUuid, locale),
                    fetchCommissionCmsData(supabase, targetUuid, locale),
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
                console.warn('Commission SSR Supabase fetch timed out (8s); using fallback defaults.');
            }
        } catch (err) {
            console.warn(
                'Commission server data fallback:',
                err instanceof Error ? err.message : String(err)
            );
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
