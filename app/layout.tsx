import type { Metadata } from 'next';
import { Plus_Jakarta_Sans, DM_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';
import favicon from './favicon.png';

const jakarta = Plus_Jakarta_Sans({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-jakarta',
});

const dmSans = DM_Sans({
    subsets: ['latin'],
    display: 'swap',
    variable: '--font-dm-sans',
});

const jetbrains = JetBrains_Mono({
    subsets: ['latin'],
    display: 'swap',
    preload: false,
    variable: '--font-jetbrains',
});

export const metadata: Metadata = {
    metadataBase: new URL('https://arly.tigaempat.com'),
    icons: {
        icon: favicon.src,
        shortcut: favicon.src,
        apple: favicon.src,
    },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html
            lang="en"
            suppressHydrationWarning
            className={`${jakarta.variable} ${dmSans.variable} ${jetbrains.variable} scroll-smooth`}
            data-scroll-behavior="smooth"
        >
            <body className="font-sans bg-zinc-100 text-zinc-900 min-h-screen antialiased">
                {children}
            </body>
        </html>
    );
}
