import { MetadataRoute } from 'next';
import { LOCALES } from '@/lib/i18n/config';

const BASE_URL = 'https://arly.tigaempat.com';

const ROUTE_CONFIGS: Array<{ path: string; priority: number }> = [
    { path: '', priority: 1 },
    { path: '/resume', priority: 0.9 },
    { path: '/commission', priority: 0.7 },
];

export default function sitemap(): MetadataRoute.Sitemap {
    const lastModified = new Date();

    return ROUTE_CONFIGS.flatMap(({ path, priority }) =>
        LOCALES.map((locale) => ({
            url: `${BASE_URL}/${locale}${path}`,
            lastModified,
            changeFrequency: 'monthly' as const,
            priority,
            alternates: {
                languages: {
                    en: `${BASE_URL}/en${path}`,
                    id: `${BASE_URL}/id${path}`,
                },
            },
        }))
    );
}
