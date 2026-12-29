import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { AppProvider } from '@/providers/AppProvider';
import ClientLayout from '@/components/ClientLayout';
import { isValidLocale, LOCALES, type Locale } from '@/lib/i18n/config';
import { getDictionary } from '@/lib/i18n/dictionaries';

export function generateStaticParams() {
    return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({
    params,
}: {
    params: Promise<{ locale: string }>;
}): Promise<Metadata> {
    const { locale: rawLocale } = await params;
    const locale: Locale = isValidLocale(rawLocale) ? rawLocale : 'en';
    const dict = getDictionary(locale);

    return {
        metadataBase: new URL('https://arly.tigaempat.com'),
        title: dict.metadata.siteTitle,
        description: dict.metadata.siteDescription,
        keywords: [
            'Backend Developer',
            'Network Administrator',
            'DevOps',
            'Portfolio',
            'Arly',
            'Java',
            'Docker',
            'Linux',
            'Cisco',
            'Python',
        ],
        authors: [{ name: 'Arly' }],
        creator: 'Arly',
        alternates: {
            canonical: `https://arly.tigaempat.com/${locale}`,
            languages: {
                en: 'https://arly.tigaempat.com/en',
                id: 'https://arly.tigaempat.com/id',
            },
        },
        openGraph: {
            type: 'website',
            locale: locale === 'id' ? 'id_ID' : 'en_US',
            alternateLocale: locale === 'id' ? ['en_US'] : ['id_ID'],
            url: `https://arly.tigaempat.com/${locale}`,
            title: dict.metadata.siteTitle,
            description: dict.metadata.siteDescription,
            siteName: dict.metadata.siteName,
        },
        twitter: {
            card: 'summary_large_image',
            title: dict.metadata.siteTitle,
            description: dict.metadata.siteDescription,
        },
        robots: {
            index: true,
            follow: true,
            googleBot: {
                index: true,
                follow: true,
                'max-video-preview': -1,
                'max-image-preview': 'large',
                'max-snippet': -1,
            },
        },
    };
}

export default async function LocaleLayout({
    children,
    params,
}: {
    children: React.ReactNode;
    params: Promise<{ locale: string }>;
}) {
    const { locale } = await params;

    if (!isValidLocale(locale)) {
        notFound();
    }

    return (
        <AppProvider key={locale} initialLocale={locale}>
            <ClientLayout>{children}</ClientLayout>
        </AppProvider>
    );
}
