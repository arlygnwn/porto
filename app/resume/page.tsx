import { redirect } from 'next/navigation';
import { DEFAULT_LOCALE } from '@/lib/i18n/config';

export default function ResumeRedirectPage() {
    redirect(`/${DEFAULT_LOCALE}/resume`);
}
