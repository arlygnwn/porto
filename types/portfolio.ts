export interface ProfileData {
    id?: string;
    name?: string | null;
    full_name?: string | null;
    job?: string | null;
    location?: string | null;
    email?: string | null;
    no_hp?: string | null;
    description?: string | null;
    prof_pic?: string | null;
    current_status?: string | null;
    availability?: string | null;
    link_1?: string | null;
    link_2?: string | null;
    link_3?: string | null;
    social_1?: string | null;
    social_2?: string | null;
    social_3?: string | null;
    summary?: string | null;
    work_mode?: string | null;
    notice_period?: string | null;
    calendar_url?: string | null;
    open_to_roles?: string | null;
}

export interface SkillItem {
    id?: string;
    skill_nm: string;
    icon_url?: string | null;
    services?: string | null;
    proficiency?: string | null;
    is_core?: boolean | null;
}

export interface ProjectItem {
    id: string;
    name: string;
    company: string;
    period: string;
    summary?: string | null;
    details: string;
    architecture?: string | null;
    architecture_img_url?: string | null;
    tech: string[];
    experience_id?: string | null;
    education_id?: string | null;
    repo_url?: string | null;
    demo_url?: string | null;
    api_docs_url?: string | null;
    is_private_repo?: boolean;
    is_featured?: boolean;
    rank?: number | null;
    category?: string | null;
    metrics?: string | null;
    _dateForSort?: string | null;
}

export interface ExperienceItem {
    id?: string;
    startDate?: string | null;
    endDate?: string | null;
    period: string;
    durationLabel?: string | null;
    role: string;
    company: string;
    employmentType?: string | null;
    location?: string | null;
    description?: string | null;
    achievements?: string[];
    tech?: string[];
    linkedProjects?: string[];
}

export interface EducationItem {
    id?: string;
    profile_id?: string;
    start_date?: string | null;
    end_date?: string | null;
    institution: string;
    degree: string;
    field_of_study: string;
    gpa?: string | null;
    education_desc?: string | null;
    linkedProjects?: string[];
}

export interface CertificationItem {
    id?: string;
    name: string;
    issuer: string;
    issued_date?: string | null;
    credential_id?: string | null;
    credential_url?: string | null;
}

export interface SiteSettingItem {
    section_key: string;
    title?: string | null;
    subtitle?: string | null;
    badge_text?: string | null;
    meta?: Record<string, string | null | undefined>;
}

export interface NavMenuItem {
    id?: string;
    label: string;
    target_id: string;
    path?: string | null;
    icon_key?: string | null;
    description?: string | null;
    sort_order?: number;
    is_visible?: boolean;
}

export interface EngineeringPrincipleItem {
    id?: string;
    title: string;
    description: string;
    icon_key?: string | null;
    sort_order?: number;
}

export interface CommissionServiceItem {
    id?: string;
    title: string;
    turnaround: string;
    description: string;
    deliverables: string[];
    tech: string[];
    icon_key?: string | null;
    sort_order?: number;
}

export interface CommissionOptionItem {
    id?: string;
    option_type: 'timeline' | 'budget' | 'process_step';
    code?: string | null;
    label: string;
    description?: string | null;
    sort_order?: number;
}

export interface CommissionFaqItem {
    id?: string;
    question: string;
    answer: string;
    sort_order?: number;
}

export interface CommissionCmsData {
    services: CommissionServiceItem[];
    timelines: CommissionOptionItem[];
    budgets: CommissionOptionItem[];
    processSteps: CommissionOptionItem[];
    faqs: CommissionFaqItem[];
    heroSetting?: SiteSettingItem | null;
}

export interface ProcessedPortfolioData {
    myProfile: ProfileData | null;
    experiences: ExperienceItem[];
    educations: EducationItem[];
    projectLibrary: ProjectItem[];
    skills: SkillItem[];
    certifications: CertificationItem[];
    siteSettings?: Record<string, SiteSettingItem>;
    navMenus?: NavMenuItem[];
    engineeringPrinciples?: EngineeringPrincipleItem[];
    skillProjectCounts: Record<string, number>;
    totalExperienceYears: number;
    totalExperienceLabel: string;
}
