"use client";

import React, { createContext, useContext, useState, useRef, useCallback, useEffect, ReactNode, RefObject } from 'react';
import type { NavMenuItem } from '@/types/portfolio';

interface AppContextType {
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
 * like theme, navigation position, dynamic menus, brand metadata, modal triggers, and scrolling locks.
 */
export function AppProvider({ children }: { children: ReactNode }) {
    const [isDarkMode, setIsDarkMode] = useState(false);
    const [activeSection, setActiveSection] = useState("home");
    const [isRecruiterModalOpen, setIsRecruiterModalOpen] = useState(false);
    const [navMenus, setNavMenus] = useState<NavMenuItem[]>([]);
    const [brandName, setBrandName] = useState("");
    const [brandTag, setBrandTag] = useState("");

    const isManualScrollingRef = useRef(false);
    const scrollTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', isDarkMode);
    }, [isDarkMode]);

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
