import type { Locale } from './config';

export interface Dictionary {
    metadata: {
        siteTitle: string;
        siteDescription: string;
        siteName: string;
        commissionTitle: string;
        commissionDescription: string;
        resumeDescription: string;
    };
    layout: {
        skipToMain: string;
        loading: string;
        offlineBanner: string;
    };
    nav: {
        portfolioFallback: string;
        quickBriefShort: string;
        quickBriefAria: string;
        resume: string;
        cv: string;
        resumeAria: string;
        switchToLight: string;
        switchToDark: string;
        toggleMenu: string;
        switchLanguageAria: string;
    };
    hero: {
        defaultAvailability: string;
        defaultRole: string;
        defaultTitle: string;
        defaultSubtitle: string;
        expSuffix: string;
        coreStack: string;
        filterProjectsTitle: string;
        downloadCvAria: string;
        downloadCv: string;
        recruiterView: string;
    };
    proofBar: {
        sectionAria: string;
        experienceLabel: string;
        roleSingular: string;
        rolePlural: string;
        backendAndSystems: string;
        systemsBuiltLabel: string;
        productionFallback: string;
        apisServicesInfra: string;
        coreFocusLabel: string;
        defaultCoreFocusTitle: string;
        defaultCoreFocusSubtitle: string;
        statusLabel: string;
        defaultStatusBadge: string;
        defaultStatusSubtitle: string;
    };
    experience: {
        defaultTitle: string;
        experienceSuffix: string;
        careerTrack: string;
        roleSingular: string;
        rolePlural: string;
        current: string;
        showLess: string;
        showMore: string;
        keyAccomplishments: string;
        systemsDelivered: string;
        projectFallback: string;
        empty: string;
    };
    projects: {
        defaultTitle: string;
        filterAria: string;
        filterAll: string;
        filterProfessional: string;
        filterStandalone: string;
        filterAcademic: string;
        featured: string;
        inspectCaseStudyPrefix: string;
        inspectCaseStudySuffix: string;
        caseStudy: string;
        code: string;
        apiDocs: string;
        demo: string;
        nda: string;
        exploreFullLibrary: string;
    };
    skills: {
        defaultTitle: string;
        otherSkills: string;
        coreProductionStack: string;
        projectsUsingTech: string;
        empty: string;
        clickToViewPrefix: string;
        projectSingular: string;
        projectPlural: string;
        usingConnector: string;
        filterByPrefix: string;
    };
    profile: {
        defaultTitle: string;
        defaultAvailability: string;
        defaultNoticePeriod: string;
        viewPhotoAria: string;
        knownAs: string;
        hiringSnapshot: string;
        noticePrefix: string;
        engineeringApproach: string;
        educationAndCertifications: string;
        educationAndAcademics: string;
        degreeConnector: string;
        gpaLabel: string;
        projectFallback: string;
        noAcademicRecords: string;
        licensesAndCertifications: string;
        verifyCredential: string;
        closePhotoAria: string;
        close: string;
        profilePictureSuffix: string;
    };
    contact: {
        defaultBadge: string;
        defaultTitle: string;
        defaultSubtitle: string;
        emailMe: string;
        copyEmail: string;
        emailCopied: string;
        scheduleInterview: string;
        downloadCv: string;
        defaultCommissionPrompt: string;
        defaultCommissionCta: string;
    };
    footer: {
        scrollToTop: string;
        portfolio: string;
        resumePdf: string;
        commissions: string;
        allRightsReserved: string;
    };
    projectDetail: {
        professionalProject: string;
        academicProject: string;
        standalone: string;
        closeModal: string;
        quantifiableImpact: string;
        verificationAndEndpoints: string;
        sourceCode: string;
        apiDocsSwagger: string;
        liveDemo: string;
        ndaNotice: string;
        overviewAndScope: string;
        architectureAndDecisions: string;
        architectureDiagram: string;
        zoom: string;
        technologiesUsed: string;
        viewCareerJourney: string;
        viewAcademicProfile: string;
    };
    projectLibrary: {
        title: string;
        fullCatalogue: string;
        projectSingular: string;
        projectPlural: string;
        searchPlaceholder: string;
        searchAria: string;
        clearSearch: string;
        closeLibrary: string;
        caseStudy: string;
        code: string;
        api: string;
        demo: string;
        nda: string;
        noMatchesPrefix: string;
        resetSearch: string;
    };
    recruiterModal: {
        badge: string;
        expSuffix: string;
        closeModal: string;
        resumePdf: string;
        copyBrief: string;
        copiedForAts: string;
        copyEmail: string;
        emailCopied: string;
        scheduleCall: string;
        coreStackHeading: string;
        recentExperienceHeading: string;
        notableProjectsHeading: string;
        inspect: string;
        degreeConnector: string;
        gpaLabel: string;
        briefCandidate: string;
        briefPreferred: string;
        briefExperience: string;
        briefLocationMode: string;
        briefStatus: string;
        briefNoticePeriod: string;
        briefCoreStack: string;
        briefRecentRole: string;
        briefAt: string;
        briefKeyProjects: string;
        briefPortfolio: string;
        briefResume: string;
    };
    commission: {
        backToPortfolio: string;
        defaultTitle: string;
        startProjectBrief: string;
        bookDiscoveryCall: string;
        exploreServices: string;
        defaultServicesTitle: string;
        selectAndRequestQuote: string;
        defaultBriefTitle: string;
        stepService: string;
        stepTimeline: string;
        stepBudgetNotes: string;
        stepSendBrief: string;
        step1Title: string;
        step1Subtitle: string;
        step1Placeholder: string;
        continueBtn: string;
        selectedPrefix: string;
        step2Title: string;
        backToService: string;
        step3Title: string;
        step3Subtitle: string;
        budgetRangeLabel: string;
        briefDescriptionLabel: string;
        briefDescriptionPlaceholder: string;
        backBtn: string;
        reviewBrief: string;
        step4Title: string;
        step4Subtitle: string;
        openInEmail: string;
        copyBrief: string;
        briefCopied: string;
        sendViaWhatsapp: string;
        editDetails: string;
        startOver: string;
        defaultProcessTitle: string;
        defaultWorkTitle: string;
        viewAllCaseStudies: string;
        defaultFaqTitle: string;
        toBeDiscussed: string;
        briefGreeting: string;
        briefIntro: string;
        briefServiceLabel: string;
        briefCustomInquiry: string;
        briefTimelineLabel: string;
        briefBudgetLabel: string;
        briefContextLabel: string;
        briefContextPlaceholder: string;
        briefClosing: string;
        emailSubjectPrefix: string;
        emailSubjectFallback: string;
    };
    resume: {
        compiling: string;
        portfolio: string;
        curriculumVitae: string;
        viewablePdf: string;
        executiveGutter: string;
        compactAts: string;
        zoomOut: string;
        resetZoom: string;
        zoomIn: string;
        shareLink: string;
        share: string;
        copied: string;
        downloadPrefix: string;
        pageSize: string;
        executiveSummary: string;
        professionalSummary: string;
        coreTechnologies: string;
        categorizedByDepth: string;
        primaryDrivers: string;
        coreDrivers: string;
        systemsCloudInfra: string;
        infraAndSystems: string;
        workExperience: string;
        professionalExperience: string;
        keyAccomplishments: string;
        projectsAndImpact: string;
        featuredProjectsAndImpact: string;
        verifiableCodeMetrics: string;
        impactLabel: string;
        technologiesLabel: string;
        sourceCode: string;
        liveDemo: string;
        educationAndCredentials: string;
        degreeConnector: string;
        cumulativeGpa: string;
        gpaLabel: string;
        keyCoursework: string;
        workStatusAndReferences: string;
        currentStatus: string;
        availability: string;
        references: string;
        referencesText: string;
        defaultExecutiveSummary: string;
        selectedImpact: string;
        keyHighlights: string;
        certifications: string;
        verifyCredential: string;
        credentialId: string;
        apiDocs: string;
        ndaNote: string;
        workModeLabel: string;
        noticePeriodLabel: string;
        openToRolesLabel: string;
        portfolioLinkLabel: string;
        atsFriendlyBadge: string;
        copyAtsText: string;
        copiedAtsText: string;
        printTip: string;
        otherTechnologies: string;
        expSuffix: string;
    };
    date: {
        present: string;
        months: readonly string[];
        yr: string;
        yrs: string;
        mo: string;
        mos: string;
        year: string;
        years: string;
        month: string;
        monthsWord: string;
    };
}

export const dictionaries: Record<Locale, Dictionary> = {
    en: {
        metadata: {
            siteTitle: 'Arly | Backend Developer',
            siteDescription:
                'Backend developer focused on building robust server runtimes, understanding network layers, and automating deployment pipelines. Passionate about system stability and DevOps fundamentals.',
            siteName: "Arly's Portfolio",
            commissionTitle: 'Arly | Commissions & Project Inquiries',
            commissionDescription:
                'Accepting scoped freelance projects and commissions for backend APIs, database optimization, and DevOps automation.',
            resumeDescription:
                'Downloadable real-time, ATS-optimized Curriculum Vitae and technical resume for Arly - Backend Developer & Systems Specialist.',
        },
        layout: {
            skipToMain: 'Skip to main content',
            loading: 'Loading...',
            offlineBanner: 'Unable to load latest live data. Showing offline snapshot.',
        },
        nav: {
            portfolioFallback: 'Portfolio',
            quickBriefShort: '60s Brief',
            quickBriefAria: 'Open 60-second recruiter brief',
            resume: 'Resume',
            cv: 'CV',
            resumeAria: 'Preview & Download Resume (PDF)',
            switchToLight: 'Switch to light theme',
            switchToDark: 'Switch to dark theme',
            toggleMenu: 'Toggle navigation menu',
            switchLanguageAria: 'Switch language',
        },
        hero: {
            defaultAvailability: 'Open to Backend Developer Roles',
            defaultRole: 'Backend Developer',
            defaultTitle: 'Building reliable backend systems & scalable APIs.',
            defaultSubtitle:
                'Backend Developer focused on clean, maintainable server-side architecture, relational databases, and automated DevOps pipelines.',
            expSuffix: 'Exp',
            coreStack: 'Core Stack:',
            filterProjectsTitle: 'Filter projects using',
            downloadCvAria: 'Download CV or Resume (PDF)',
            downloadCv: 'Download CV (PDF)',
            recruiterView: 'Recruiter 60s View',
        },
        proofBar: {
            sectionAria: 'Backend Engineering Highlights',
            experienceLabel: 'Experience',
            roleSingular: 'Professional Role',
            rolePlural: 'Professional Roles',
            backendAndSystems: 'Backend & Systems',
            systemsBuiltLabel: 'Systems Built',
            productionFallback: 'Production',
            apisServicesInfra: 'APIs, Services & Infra',
            coreFocusLabel: 'Core Focus',
            defaultCoreFocusTitle: 'APIs · SQL · DevOps',
            defaultCoreFocusSubtitle: 'Reliability & Clean Code',
            statusLabel: 'Status',
            defaultStatusBadge: 'Ready to Join',
            defaultStatusSubtitle: 'Remote · Hybrid · On-site',
        },
        experience: {
            defaultTitle: 'Professional Experience',
            experienceSuffix: 'Experience',
            careerTrack: 'Career Track',
            roleSingular: 'Role',
            rolePlural: 'Roles',
            current: 'Current',
            showLess: 'Show less',
            showMore: 'Show more',
            keyAccomplishments: 'Key Accomplishments',
            systemsDelivered: 'Systems Delivered:',
            projectFallback: 'Project',
            empty: 'No experience records found.',
        },
        projects: {
            defaultTitle: 'Featured Projects',
            filterAria: 'Filter projects by category',
            filterAll: 'All',
            filterProfessional: 'Professional',
            filterStandalone: 'Standalone',
            filterAcademic: 'Academic',
            featured: 'Featured',
            inspectCaseStudyPrefix: 'Inspect',
            inspectCaseStudySuffix: 'case study',
            caseStudy: 'Case Study',
            code: 'Code',
            apiDocs: 'API Docs',
            demo: 'Demo',
            nda: 'NDA',
            exploreFullLibrary: 'Explore Full Library',
        },
        skills: {
            defaultTitle: 'Technical Skills',
            otherSkills: 'Other Skills',
            coreProductionStack: 'Core Production Stack',
            projectsUsingTech: 'Projects Using Tech',
            empty: 'No skills found.',
            clickToViewPrefix: 'Click to view',
            projectSingular: 'project',
            projectPlural: 'projects',
            usingConnector: 'using',
            filterByPrefix: 'Filter projects by',
        },
        profile: {
            defaultTitle: 'About & Credentials',
            defaultAvailability: 'Open to Backend Developer Roles',
            defaultNoticePeriod: 'Flexible / Discuss',
            viewPhotoAria: 'View profile picture',
            knownAs: 'Known as',
            hiringSnapshot: 'Hiring Snapshot',
            noticePrefix: 'Notice:',
            engineeringApproach: 'Engineering Approach',
            educationAndCertifications: 'Education & Certifications',
            educationAndAcademics: 'Education & Academics',
            degreeConnector: 'in',
            gpaLabel: 'GPA:',
            projectFallback: 'Project',
            noAcademicRecords: 'No academic records found.',
            licensesAndCertifications: 'Licenses & Certifications',
            verifyCredential: 'Verify Credential',
            closePhotoAria: 'Close profile picture',
            close: 'Close',
            profilePictureSuffix: 'profile picture',
        },
        contact: {
            defaultBadge: 'Hiring & Technical Interviews',
            defaultTitle: "Let's Talk About Your Backend Team",
            defaultSubtitle:
                'Looking for a Backend Developer who owns API reliability, relational database performance, and clean deployment pipelines? Reach out directly for interviews or technical walkthroughs.',
            emailMe: 'Email Me',
            copyEmail: 'Copy Email',
            emailCopied: 'Email Copied!',
            scheduleInterview: 'Schedule Interview',
            downloadCv: 'Download CV',
            defaultCommissionPrompt: 'Need a scoped freelance backend build or architecture audit?',
            defaultCommissionCta: 'Request a Project Quote',
        },
        footer: {
            scrollToTop: 'Scroll to top',
            portfolio: 'Portfolio',
            resumePdf: 'Resume (PDF)',
            commissions: 'Commissions',
            allRightsReserved: 'All Rights Reserved',
        },
        projectDetail: {
            professionalProject: 'Professional Project',
            academicProject: 'Academic Project',
            standalone: 'Standalone',
            closeModal: 'Close modal',
            quantifiableImpact: 'Quantifiable Impact & Results',
            verificationAndEndpoints: 'Verification & Endpoints',
            sourceCode: 'Source Code',
            apiDocsSwagger: 'API Docs / Swagger',
            liveDemo: 'Live Demo',
            ndaNotice:
                'Proprietary / NDA Enterprise Codebase — Architecture walkthrough and design trade-offs available during technical interview.',
            overviewAndScope: 'Overview & Scope',
            architectureAndDecisions: 'Architecture & Engineering Decisions',
            architectureDiagram: 'System Architecture Diagram',
            zoom: 'Zoom',
            technologiesUsed: 'Technologies Used',
            viewCareerJourney: 'View Career Journey',
            viewAcademicProfile: 'View Academic Profile',
        },
        projectLibrary: {
            title: 'Project Library',
            fullCatalogue: 'Full Catalogue',
            projectSingular: 'Project',
            projectPlural: 'Projects',
            searchPlaceholder: 'Search by name, company, stack...',
            searchAria: 'Search projects',
            clearSearch: 'Clear search',
            closeLibrary: 'Close library',
            caseStudy: 'Case Study',
            code: 'Code',
            api: 'API',
            demo: 'Demo',
            nda: 'NDA',
            noMatchesPrefix: 'No matching projects found for:',
            resetSearch: 'Reset Search',
        },
        recruiterModal: {
            badge: 'Recruiter 60-Second Snapshot',
            expSuffix: 'Exp',
            closeModal: 'Close modal',
            resumePdf: 'Resume (PDF)',
            copyBrief: 'Copy Brief',
            copiedForAts: 'Copied for ATS!',
            copyEmail: 'Copy Email',
            emailCopied: 'Email Copied!',
            scheduleCall: 'Schedule Call',
            coreStackHeading: 'Core Backend & Infrastructure Stack',
            recentExperienceHeading: 'Recent Experience',
            notableProjectsHeading: 'Notable Proof-of-Work Projects',
            inspect: 'Inspect',
            degreeConnector: 'in',
            gpaLabel: 'GPA:',
            briefCandidate: 'Candidate',
            briefPreferred: 'Preferred',
            briefExperience: 'Experience',
            briefLocationMode: 'Location / Mode',
            briefStatus: 'Status',
            briefNoticePeriod: 'Notice Period',
            briefCoreStack: 'Core Backend Stack',
            briefRecentRole: 'Recent Role',
            briefAt: 'at',
            briefKeyProjects: 'Key Projects',
            briefPortfolio: 'Portfolio',
            briefResume: 'Resume (PDF)',
        },
        commission: {
            backToPortfolio: 'Back to Portfolio',
            defaultTitle: 'Commissions',
            startProjectBrief: 'Start Project Brief',
            bookDiscoveryCall: 'Book Discovery Call',
            exploreServices: 'Explore Services',
            defaultServicesTitle: 'Scoped Services & Deliverables',
            selectAndRequestQuote: 'Select & Request Quote',
            defaultBriefTitle: 'Build Your Project Brief',
            stepService: 'Service',
            stepTimeline: 'Timeline',
            stepBudgetNotes: 'Budget & Notes',
            stepSendBrief: 'Send Brief',
            step1Title: 'What do you need help building?',
            step1Subtitle: 'Select the primary focus of your project.',
            step1Placeholder: 'e.g., Backend API, Database Optimization, DevOps...',
            continueBtn: 'Continue',
            selectedPrefix: 'Selected:',
            step2Title: 'What is your target timeline?',
            backToService: 'Back to Service',
            step3Title: 'Estimated Budget & Project Context',
            step3Subtitle: 'Optional details help me reply with a realistic estimate faster.',
            budgetRangeLabel: 'Budget Range',
            briefDescriptionLabel: 'Brief Description (Optional)',
            briefDescriptionPlaceholder:
                'Briefly describe your product, current stack, or main technical bottleneck...',
            backBtn: 'Back',
            reviewBrief: 'Review Brief',
            step4Title: 'Your Project Brief Is Ready',
            step4Subtitle: 'Send directly via your preferred channel.',
            openInEmail: 'Open in Email',
            copyBrief: 'Copy Brief',
            briefCopied: 'Brief Copied!',
            sendViaWhatsapp: 'Send via WhatsApp',
            editDetails: 'Edit Details',
            startOver: 'Start Over',
            defaultProcessTitle: 'How We Work Together',
            defaultWorkTitle: 'Selected Backend Work',
            viewAllCaseStudies: 'View All Case Studies',
            defaultFaqTitle: 'Frequently Asked Questions',
            toBeDiscussed: 'To be discussed',
            briefGreeting: 'Hi',
            briefIntro: 'I would like to inquire about a project commission:',
            briefServiceLabel: 'Service',
            briefCustomInquiry: 'Custom Inquiry',
            briefTimelineLabel: 'Expected Timeline',
            briefBudgetLabel: 'Estimated Budget',
            briefContextLabel: 'Project Context:',
            briefContextPlaceholder:
                '[Please describe your project goals, current stack, or key bottlenecks here]',
            briefClosing: 'Looking forward to discussing next steps!',
            emailSubjectPrefix: 'Project Commission Inquiry:',
            emailSubjectFallback: 'New Project',
        },
        resume: {
            compiling: 'Compiling Resume...',
            portfolio: 'Portfolio',
            curriculumVitae: 'Curriculum Vitae',
            viewablePdf: 'Viewable PDF',
            executiveGutter: 'Executive Gutter',
            compactAts: 'Compact ATS',
            zoomOut: 'Zoom Out',
            resetZoom: 'Reset Zoom',
            zoomIn: 'Zoom In',
            shareLink: 'Share Link',
            share: 'Share',
            copied: 'Copied',
            downloadPrefix: 'Download',
            pageSize: 'Page Size: A4 Standard (210 × 297 mm)',
            executiveSummary: 'Executive Summary',
            professionalSummary: 'Professional Summary',
            coreTechnologies: 'Core Technologies',
            categorizedByDepth: 'Categorized by production depth',
            primaryDrivers: 'Primary Drivers (Daily Production):',
            coreDrivers: 'Core Drivers:',
            systemsCloudInfra: 'Systems, Cloud & Infrastructure:',
            infraAndSystems: 'Infrastructure & Systems:',
            workExperience: 'Work Experience',
            professionalExperience: 'Professional Experience',
            keyAccomplishments: 'Key Accomplishments:',
            projectsAndImpact: 'Projects & Impact',
            featuredProjectsAndImpact: 'Featured Projects & Impact',
            verifiableCodeMetrics: 'Verifiable code & metrics',
            impactLabel: 'Impact:',
            technologiesLabel: 'Technologies:',
            sourceCode: 'Source Code',
            liveDemo: 'Live Demo',
            educationAndCredentials: 'Education & Credentials',
            degreeConnector: 'in',
            cumulativeGpa: 'Cumulative GPA:',
            gpaLabel: 'GPA:',
            keyCoursework: 'Key Coursework:',
            workStatusAndReferences: 'Work Status & References',
            currentStatus: 'Current Status:',
            availability: 'Availability:',
            references: 'References:',
            referencesText:
                'Professional references available upon request. Only select public code repositories are available on GitHub (not all project source code is publicly available due to client/NDA restrictions).',
            defaultExecutiveSummary:
                'Results-driven Backend Developer specialized in clean server-side architecture, relational database optimization, and resilient API design. Proven experience building maintainable backend services and automated CI/CD container pipelines.',
            selectedImpact: 'Selected Impact',
            keyHighlights: 'Quantified highlights',
            certifications: 'Certifications',
            verifyCredential: 'Verify Credential',
            credentialId: 'Credential ID:',
            apiDocs: 'API Docs',
            ndaNote: 'Private / NDA Repo',
            workModeLabel: 'Work Mode:',
            noticePeriodLabel: 'Notice:',
            openToRolesLabel: 'Target Roles:',
            portfolioLinkLabel: 'Portfolio:',
            atsFriendlyBadge: 'ATS-Safe',
            copyAtsText: 'Copy Brief',
            copiedAtsText: 'Copied Brief',
            printTip: 'Compact ATS (Single-Column) is default for clean ATS parsing.',
            otherTechnologies: 'Additional Stack',
            expSuffix: 'Experience',
        },
        date: {
            present: 'Present',
            months: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
            yr: 'yr',
            yrs: 'yrs',
            mo: 'mo',
            mos: 'mos',
            year: 'Year',
            years: 'Years',
            month: 'Month',
            monthsWord: 'Months',
        },
    },
    id: {
        metadata: {
            siteTitle: 'Arly | Backend Developer',
            siteDescription:
                'Backend Developer yang berfokus membangun sistem server yang andal, memahami lapisan jaringan, dan mengotomatisasi pipeline deployment. Bersemangat pada stabilitas sistem dan fundamental DevOps.',
            siteName: 'Portofolio Arly',
            commissionTitle: 'Arly | Komisi & Permintaan Proyek',
            commissionDescription:
                'Menerima proyek freelance dan komisi terukur untuk Backend API, optimasi database, dan otomasi DevOps.',
            resumeDescription:
                'Curriculum Vitae dan resume teknis real-time yang ramah ATS dan siap unduh untuk Arly - Backend Developer & Systems Specialist.',
        },
        layout: {
            skipToMain: 'Lewati ke konten utama',
            loading: 'Memuat...',
            offlineBanner: 'Tidak dapat memuat data terbaru. Menampilkan salinan offline.',
        },
        nav: {
            portfolioFallback: 'Portofolio',
            quickBriefShort: 'Ringkasan 60d',
            quickBriefAria: 'Buka ringkasan rekruter 60 detik',
            resume: 'Resume',
            cv: 'CV',
            resumeAria: 'Pratinjau & Unduh Resume (PDF)',
            switchToLight: 'Ganti ke tema terang',
            switchToDark: 'Ganti ke tema gelap',
            toggleMenu: 'Buka atau tutup menu navigasi',
            switchLanguageAria: 'Ganti bahasa',
        },
        hero: {
            defaultAvailability: 'Terbuka untuk Peran Backend Developer',
            defaultRole: 'Backend Developer',
            defaultTitle: 'Membangun sistem backend yang andal & API yang skalabel.',
            defaultSubtitle:
                'Backend Developer yang berfokus pada arsitektur server yang bersih dan mudah dipelihara, basis data relasional, serta pipeline DevOps otomatis.',
            expSuffix: 'Pengalaman',
            coreStack: 'Stack Utama:',
            filterProjectsTitle: 'Filter proyek yang menggunakan',
            downloadCvAria: 'Unduh CV atau Resume (PDF)',
            downloadCv: 'Unduh CV (PDF)',
            recruiterView: 'Ringkasan 60 Detik',
        },
        proofBar: {
            sectionAria: 'Sorotan Teknikal Backend',
            experienceLabel: 'Pengalaman',
            roleSingular: 'Peran Profesional',
            rolePlural: 'Peran Profesional',
            backendAndSystems: 'Backend & Sistem',
            systemsBuiltLabel: 'Sistem Dibangun',
            productionFallback: 'Produksi',
            apisServicesInfra: 'API, Layanan & Infra',
            coreFocusLabel: 'Fokus Utama',
            defaultCoreFocusTitle: 'API · SQL · DevOps',
            defaultCoreFocusSubtitle: 'Keandalan & Kode Bersih',
            statusLabel: 'Status',
            defaultStatusBadge: 'Siap Bergabung',
            defaultStatusSubtitle: 'Remote · Hybrid · On-site',
        },
        experience: {
            defaultTitle: 'Pengalaman Profesional',
            experienceSuffix: 'Pengalaman',
            careerTrack: 'Jejak Karier',
            roleSingular: 'Peran',
            rolePlural: 'Peran',
            current: 'Saat Ini',
            showLess: 'Lebih sedikit',
            showMore: 'Selengkapnya',
            keyAccomplishments: 'Pencapaian Utama',
            systemsDelivered: 'Sistem yang Dibangun:',
            projectFallback: 'Proyek',
            empty: 'Belum ada data pengalaman.',
        },
        projects: {
            defaultTitle: 'Proyek Unggulan',
            filterAria: 'Filter proyek berdasarkan kategori',
            filterAll: 'Semua',
            filterProfessional: 'Profesional',
            filterStandalone: 'Mandiri',
            filterAcademic: 'Akademik',
            featured: 'Unggulan',
            inspectCaseStudyPrefix: 'Lihat studi kasus',
            inspectCaseStudySuffix: '',
            caseStudy: 'Studi Kasus',
            code: 'Kode',
            apiDocs: 'Dok API',
            demo: 'Demo',
            nda: 'NDA',
            exploreFullLibrary: 'Jelajahi Semua Proyek',
        },
        skills: {
            defaultTitle: 'Keahlian Teknis',
            otherSkills: 'Keahlian Lainnya',
            coreProductionStack: 'Stack Produksi Utama',
            projectsUsingTech: 'Proyek yang Menggunakan',
            empty: 'Belum ada data keahlian.',
            clickToViewPrefix: 'Klik untuk melihat',
            projectSingular: 'proyek',
            projectPlural: 'proyek',
            usingConnector: 'yang menggunakan',
            filterByPrefix: 'Filter proyek berdasarkan',
        },
        profile: {
            defaultTitle: 'Tentang & Kredensial',
            defaultAvailability: 'Terbuka untuk Peran Backend Developer',
            defaultNoticePeriod: 'Fleksibel / Diskusi',
            viewPhotoAria: 'Lihat foto profil',
            knownAs: 'Dipanggil',
            hiringSnapshot: 'Ringkasan Rekrutmen',
            noticePrefix: 'Masa Pemberitahuan:',
            engineeringApproach: 'Pendekatan Engineering',
            educationAndCertifications: 'Pendidikan & Sertifikasi',
            educationAndAcademics: 'Pendidikan & Akademik',
            degreeConnector: '—',
            gpaLabel: 'IPK:',
            projectFallback: 'Proyek',
            noAcademicRecords: 'Belum ada data pendidikan.',
            licensesAndCertifications: 'Lisensi & Sertifikasi',
            verifyCredential: 'Verifikasi Kredensial',
            closePhotoAria: 'Tutup foto profil',
            close: 'Tutup',
            profilePictureSuffix: 'foto profil',
        },
        contact: {
            defaultBadge: 'Rekrutmen & Wawancara Teknis',
            defaultTitle: 'Mari Diskusikan Kebutuhan Tim Backend Anda',
            defaultSubtitle:
                'Mencari Backend Developer yang menjaga keandalan API, performa basis data relasional, dan pipeline deployment yang rapi? Hubungi saya langsung untuk wawancara atau diskusi teknis.',
            emailMe: 'Kirim Email',
            copyEmail: 'Salin Email',
            emailCopied: 'Email Disalin!',
            scheduleInterview: 'Jadwalkan Wawancara',
            downloadCv: 'Unduh CV',
            defaultCommissionPrompt: 'Butuh pengembangan backend freelance atau audit arsitektur?',
            defaultCommissionCta: 'Minta Penawaran Proyek',
        },
        footer: {
            scrollToTop: 'Kembali ke atas',
            portfolio: 'Portofolio',
            resumePdf: 'Resume (PDF)',
            commissions: 'Komisi',
            allRightsReserved: 'Hak Cipta Dilindungi',
        },
        projectDetail: {
            professionalProject: 'Proyek Profesional',
            academicProject: 'Proyek Akademik',
            standalone: 'Mandiri',
            closeModal: 'Tutup modal',
            quantifiableImpact: 'Dampak & Hasil Terukur',
            verificationAndEndpoints: 'Verifikasi & Endpoint',
            sourceCode: 'Kode Sumber',
            apiDocsSwagger: 'Dok API / Swagger',
            liveDemo: 'Demo Langsung',
            ndaNotice:
                'Kode Enterprise Tertutup / NDA — Pembahasan arsitektur dan keputusan desain tersedia saat wawancara teknis.',
            overviewAndScope: 'Ringkasan & Ruang Lingkup',
            architectureAndDecisions: 'Arsitektur & Keputusan Teknis',
            architectureDiagram: 'Diagram Arsitektur Sistem',
            zoom: 'Perbesar',
            technologiesUsed: 'Teknologi yang Digunakan',
            viewCareerJourney: 'Lihat Perjalanan Karier',
            viewAcademicProfile: 'Lihat Profil Akademik',
        },
        projectLibrary: {
            title: 'Katalog Proyek',
            fullCatalogue: 'Katalog Lengkap',
            projectSingular: 'Proyek',
            projectPlural: 'Proyek',
            searchPlaceholder: 'Cari berdasarkan nama, perusahaan, stack...',
            searchAria: 'Cari proyek',
            clearSearch: 'Hapus pencarian',
            closeLibrary: 'Tutup katalog',
            caseStudy: 'Studi Kasus',
            code: 'Kode',
            api: 'API',
            demo: 'Demo',
            nda: 'NDA',
            noMatchesPrefix: 'Tidak ada proyek yang cocok untuk:',
            resetSearch: 'Atur Ulang Pencarian',
        },
        recruiterModal: {
            badge: 'Ringkasan Rekruter 60 Detik',
            expSuffix: 'Pengalaman',
            closeModal: 'Tutup modal',
            resumePdf: 'Resume (PDF)',
            copyBrief: 'Salin Ringkasan',
            copiedForAts: 'Disalin untuk ATS!',
            copyEmail: 'Salin Email',
            emailCopied: 'Email Disalin!',
            scheduleCall: 'Jadwalkan Panggilan',
            coreStackHeading: 'Stack Backend & Infrastruktur Utama',
            recentExperienceHeading: 'Pengalaman Terbaru',
            notableProjectsHeading: 'Proyek Bukti Karya Utama',
            inspect: 'Lihat',
            degreeConnector: '—',
            gpaLabel: 'IPK:',
            briefCandidate: 'Kandidat',
            briefPreferred: 'Panggilan',
            briefExperience: 'Pengalaman',
            briefLocationMode: 'Lokasi / Mode',
            briefStatus: 'Status',
            briefNoticePeriod: 'Masa Pemberitahuan',
            briefCoreStack: 'Stack Backend Utama',
            briefRecentRole: 'Peran Terbaru',
            briefAt: 'di',
            briefKeyProjects: 'Proyek Utama',
            briefPortfolio: 'Portofolio',
            briefResume: 'Resume (PDF)',
        },
        commission: {
            backToPortfolio: 'Kembali ke Portofolio',
            defaultTitle: 'Komisi',
            startProjectBrief: 'Mulai Brief Proyek',
            bookDiscoveryCall: 'Jadwalkan Diskusi Awal',
            exploreServices: 'Lihat Layanan',
            defaultServicesTitle: 'Layanan & Deliverable Terukur',
            selectAndRequestQuote: 'Pilih & Minta Penawaran',
            defaultBriefTitle: 'Susun Brief Proyek Anda',
            stepService: 'Layanan',
            stepTimeline: 'Linimasa',
            stepBudgetNotes: 'Anggaran & Catatan',
            stepSendBrief: 'Kirim Brief',
            step1Title: 'Apa yang ingin Anda bangun?',
            step1Subtitle: 'Pilih fokus utama proyek Anda.',
            step1Placeholder: 'cth., Backend API, Optimasi Database, DevOps...',
            continueBtn: 'Lanjutkan',
            selectedPrefix: 'Dipilih:',
            step2Title: 'Apa target linimasa Anda?',
            backToService: 'Kembali ke Layanan',
            step3Title: 'Estimasi Anggaran & Konteks Proyek',
            step3Subtitle: 'Detail opsional membantu saya membalas estimasi yang realistis lebih cepat.',
            budgetRangeLabel: 'Kisaran Anggaran',
            briefDescriptionLabel: 'Deskripsi Singkat (Opsional)',
            briefDescriptionPlaceholder:
                'Jelaskan singkat produk Anda, stack saat ini, atau kendala teknis utama...',
            backBtn: 'Kembali',
            reviewBrief: 'Tinjau Brief',
            step4Title: 'Brief Proyek Anda Siap Dikirim',
            step4Subtitle: 'Kirim langsung melalui kanal pilihan Anda.',
            openInEmail: 'Buka di Email',
            copyBrief: 'Salin Brief',
            briefCopied: 'Brief Disalin!',
            sendViaWhatsapp: 'Kirim via WhatsApp',
            editDetails: 'Ubah Detail',
            startOver: 'Mulai Ulang',
            defaultProcessTitle: 'Cara Kita Bekerja Sama',
            defaultWorkTitle: 'Karya Backend Pilihan',
            viewAllCaseStudies: 'Lihat Semua Studi Kasus',
            defaultFaqTitle: 'Pertanyaan yang Sering Diajukan',
            toBeDiscussed: 'Untuk didiskusikan',
            briefGreeting: 'Halo',
            briefIntro: 'Saya ingin menanyakan mengenai komisi proyek:',
            briefServiceLabel: 'Layanan',
            briefCustomInquiry: 'Permintaan Khusus',
            briefTimelineLabel: 'Target Linimasa',
            briefBudgetLabel: 'Estimasi Anggaran',
            briefContextLabel: 'Konteks Proyek:',
            briefContextPlaceholder:
                '[Silakan jelaskan tujuan proyek, stack saat ini, atau kendala utama di sini]',
            briefClosing: 'Menantikan diskusi untuk langkah selanjutnya!',
            emailSubjectPrefix: 'Permintaan Komisi Proyek:',
            emailSubjectFallback: 'Proyek Baru',
        },
        resume: {
            compiling: 'Menyusun Resume...',
            portfolio: 'Portofolio',
            curriculumVitae: 'Curriculum Vitae',
            viewablePdf: 'PDF Siap Cetak',
            executiveGutter: 'Executive Gutter',
            compactAts: 'Ringkas ATS',
            zoomOut: 'Perkecil',
            resetZoom: 'Reset Zoom',
            zoomIn: 'Perbesar',
            shareLink: 'Bagikan Tautan',
            share: 'Bagikan',
            copied: 'Disalin',
            downloadPrefix: 'Unduh',
            pageSize: 'Ukuran Halaman: Standar A4 (210 × 297 mm)',
            executiveSummary: 'Ringkasan Eksekutif',
            professionalSummary: 'Ringkasan Profesional',
            coreTechnologies: 'Teknologi Utama',
            categorizedByDepth: 'Dikategorikan berdasarkan kedalaman produksi',
            primaryDrivers: 'Teknologi Utama (Produksi Harian):',
            coreDrivers: 'Teknologi Utama:',
            systemsCloudInfra: 'Sistem, Cloud & Infrastruktur:',
            infraAndSystems: 'Infrastruktur & Sistem:',
            workExperience: 'Pengalaman Kerja',
            professionalExperience: 'Pengalaman Profesional',
            keyAccomplishments: 'Pencapaian Utama:',
            projectsAndImpact: 'Proyek & Dampak',
            featuredProjectsAndImpact: 'Proyek Unggulan & Dampak',
            verifiableCodeMetrics: 'Kode & metrik terverifikasi',
            impactLabel: 'Dampak:',
            technologiesLabel: 'Teknologi:',
            sourceCode: 'Kode Sumber',
            liveDemo: 'Demo Langsung',
            educationAndCredentials: 'Pendidikan & Kredensial',
            degreeConnector: '—',
            cumulativeGpa: 'IPK Kumulatif:',
            gpaLabel: 'IPK:',
            keyCoursework: 'Fokus Studi:',
            workStatusAndReferences: 'Status Kerja & Referensi',
            currentStatus: 'Status Saat Ini:',
            availability: 'Ketersediaan:',
            references: 'Referensi:',
            referencesText:
                'Referensi profesional tersedia atas permintaan. Hanya repositori kode publik tertentu yang tersedia di GitHub (tidak semua kode proyek bersifat publik karena perjanjian NDA/klien).',
            defaultExecutiveSummary:
                'Backend Developer berorientasi hasil dengan keahlian arsitektur server yang bersih, optimasi basis data relasional, dan desain API yang tangguh. Berpengalaman membangun layanan backend yang mudah dipelihara dan pipeline kontainer CI/CD otomatis.',
            selectedImpact: 'Dampak Utama',
            keyHighlights: 'Sorotan terukur',
            certifications: 'Sertifikasi',
            verifyCredential: 'Verifikasi Kredensial',
            credentialId: 'ID Kredensial:',
            apiDocs: 'Dok API',
            ndaNote: 'Repo Privat / NDA',
            workModeLabel: 'Mode Kerja:',
            noticePeriodLabel: 'Pemberitahuan:',
            openToRolesLabel: 'Target Peran:',
            portfolioLinkLabel: 'Portofolio:',
            atsFriendlyBadge: 'Ramah ATS',
            copyAtsText: 'Salin Ringkasan',
            copiedAtsText: 'Ringkasan Disalin',
            printTip: 'Ringkas ATS (1 Kolom) dipilih bawaan agar lolos parser ATS dengan bersih.',
            otherTechnologies: 'Stack Tambahan',
            expSuffix: 'Pengalaman',
        },
        date: {
            present: 'Sekarang',
            months: ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'],
            yr: 'thn',
            yrs: 'thn',
            mo: 'bln',
            mos: 'bln',
            year: 'Tahun',
            years: 'Tahun',
            month: 'Bulan',
            monthsWord: 'Bulan',
        },
    },
};

export function getDictionary(locale: Locale): Dictionary {
    return dictionaries[locale] ?? dictionaries.en;
}
