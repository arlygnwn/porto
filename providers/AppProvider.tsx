"use client";

import React, { createContext, useContext, useState, useRef, useCallback, useEffect, useMemo, ReactNode, RefObject } from 'react';
import { DEFAULT_LOCALE, type Locale } from '@/lib/i18n/config';
import { getDictionary, type Dictionary } from '@/lib/i18n/dictionaries';
import type { NavMenuItem } from '@/types/portfolio';

interface AppContextType {
    locale: Locale;
    dict: Dictionary;
    isDarkMode: boolean;
    setIsDarkMode: (value: boolean) => void;
    activeSection: string;
    setActiveSection: (value: string) => void;
    isManualScrollingRef: RefObject<boolean>;
    startManualScroll: (durationMs?: number) => void;
    isRecruiterModalOpen: boolean;
    setIsRecruiterModalOpen: (value: boolean) => void;
    navMenus: NavMenuItem[];
    setNavMenus: (menus: NavMenuItem[]) => void;
    brandName: string;
    setBrandName: (name: string) => void;
    brandTag: string;
    setBrandTag: (tag: string) => void;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

/**
 * AppProvider wraps the entire application, providing global UI state
 * like locale, dictionary, theme, navigation position, dynamic menus, brand metadata, modal triggers, and scrolling locks.
 */
export function AppProvider({
    children,
    initialLocale = DEFAULT_LOCALE,
}: {
    children: ReactNode;
    initialLocale?: Locale;
}) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [activeSection, setActiveSection] = useState("home");
    const [isRecruiterModalOpen, setIsRecruiterModalOpen] = useState(false);
    const [navMenus, setNavMenus] = useState<NavMenuItem[]>([]);
    const [brandName, setBrandName] = useState("");
    const [brandTag, setBrandTag] = useState("");

    const isManualScrollingRef = useRef(false);
    const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    const locale = initialLocale;
    const dict = useMemo(() => getDictionary(locale), [locale]);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDarkMode);
    }, [isDarkMode]);

    useEffect(() => {
        document.documentElement.lang = locale;
    }, [locale]);

    const startManualScroll = useCallback((durationMs = 2000) => {
        isManualScrollingRef.current = true;
        if (scrollTimeoutRef.current) {
            clearTimeout(scrollTimeoutRef.current);
        }
        scrollTimeoutRef.current = setTimeout(() => {
            isManualScrollingRef.current = false;
            scrollTimeoutRef.current = null;
        }, durationMs);
    }, []);

    return (
        <AppContext.Provider value={{
            locale,
            dict,
            isDarkMode,
            setIsDarkMode,
            activeSection,
            setActiveSection,
            isManualScrollingRef,
            startManualScroll,
            isRecruiterModalOpen,
            setIsRecruiterModalOpen,
            navMenus,
            setNavMenus,
            brandName,
            setBrandName,
            brandTag,
            setBrandTag
        }}>
            {children}
        </AppContext.Provider>
    );
}

/**
 * Custom hook for consuming the AppContext easily across components.
 */
export function useAppContext() {
    const context = useContext(AppContext);
    if (context === undefined) {
        throw new Error('useAppContext must be used within an AppProvider');
    }
    return context;
}
