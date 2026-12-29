import { redirectToPreferredLocale } from '@/lib/i18n/server-redirect';

export const dynamic = 'force-dynamic';

export default async function ResumeRedirectPage() {
    await redirectToPreferredLocale('/resume');
}
