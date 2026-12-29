"use client";

import React from 'react';
import { usePathname } from 'next/navigation';
import { useAppContext } from '@/providers/AppProvider';
import { stripLocalePrefix } from '@/lib/i18n/config';
import Navbar from '@/components/Navbar';

/**
 * ClientLayout wraps the specific pages (like Home and Commission) 
 * and provides the persistent Navbar, glowing background effects, 
 * and dark/light mode transition styling. 
 * For dedicated document views such as /resume, it renders clean children without
 * the global Navbar or background effects to prevent toolbar overlap.
 */
export default function ClientLayout({ children }: { children: React.ReactNode }) {
    const { isDarkMode, dict } = useAppContext();
    const pathname = usePathname();
    const isResumePage = stripLocalePrefix(pathname).startsWith('/resume');

    // Dedicated document views (like /resume) provide their own toolbar and layout
    if (isResumePage) {
        return <>{children}</>;
    }

    return (
        <div
            className={`relative min-h-screen overflow-x-clip font-sans antialiased transition-colors duration-200 ${isDarkMode ? 'bg-zinc-950 text-zinc-100' : 'bg-zinc-50 text-zinc-900'}`}
            style={{
                backgroundImage: isDarkMode
                    ? 'radial-gradient(circle at 0% 0%, rgba(109, 40, 217, 0.18), transparent 55%), radial-gradient(circle at 100% 100%, rgba(124, 58, 237, 0.12), transparent 50%)'
                    : 'radial-gradient(circle at 0% 0%, rgba(139, 92, 246, 0.08), transparent 55%), radial-gradient(circle at 100% 100%, rgba(212, 212, 216, 0.35), transparent 50%)'
            }}
        >
            {/* Keyboard Accessibility: Skip to Main Content */}
            <button
                type="button"
                onClick={() => {
                    const target = document.getElementById('main-content');
                    target?.focus();
                    target?.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }}
                className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-70 focus:px-4 focus:py-2 focus:rounded-xl focus:bg-violet-700 focus:text-white focus:text-xs focus:font-bold focus:shadow-lg focus:outline-none focus:ring-2 focus:ring-violet-400 cursor-pointer"
            >
                {dict.layout.skipToMain}
            </button>

            {/* Persistent Navigation Bar */}
            <Navbar />

            {/* Main Page Content (no z-index so fixed modals inside pages can stack above Navbar) */}
            <div id="main-content" tabIndex={-1} className="relative outline-none">
                {children}
            </div>
        </div>
    );
}
