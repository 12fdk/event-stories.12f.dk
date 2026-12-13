import type { AppStoreMetadata } from "./appStoreData";
import type { Locale } from "../i18n/locales.mjs";
import type { Alternate } from "../i18n/translations.mjs";

export type BlogPost = {
    slug: string;
    title: string;
    description: string;
    date: string;
    image?: string;
    tags: string[];
    readingTime: number;
    author: string;
};

export type TemplateConfig = {
    appStore?: AppStoreMetadata;
    /** Page language (src/i18n). Omitted = English. */
    locale?: Locale | undefined;
    /** Every language the current page exists in (feeds the language switcher). */
    alternates?: Alternate[] | undefined;
    name: string;
    seo: {
        title: string;
        description: string;
    };
    logo: string;
    theme: string;
    backgroundGrid: boolean;
    forceTheme: boolean;
    showThemeSwitch: boolean;
    googlePlayLink?: string | undefined;
    appStoreLink?: string | undefined;
    termsAndConditions: {
        seo: {
            title: string;
            description: string;
        };
        content: string;
    };
    privacyPolicy: {
        seo: {
            title: string;
            description: string;
        };
        content: string;
    };
    cookiesPolicy: {
        seo: {
            title: string;
            description: string;
        };
        content: string;
    };
    footer: {
        links: {
            title: string;
            href: string;
            /** Set when the link goes to a page in another language. */
            hrefLang?: string | undefined;
        }[];
        legalLinks: {
            termsAndConditions: boolean;
            privacyPolicy: boolean;
            cookiesPolicy: boolean;
        };
        socials?: {
            facebook?: string | undefined;
            instagram?: string | undefined;
            twitter?: string | undefined;
        } | undefined;
    };
    topNavbar: {
        cta?: string | undefined;
        disableWidthAnimation?: boolean | undefined;
        links: {
            title: string;
            href: string;
            /** Set when the link goes to a page in another language. */
            hrefLang?: string | undefined;
            /** Desktop bar only from the lg breakpoint (the bar must fit at 768px); always in the phone menu. */
            wideOnly?: boolean | undefined;
        }[];
        hideGooglePlay?: boolean | undefined;
        hideAppStore?: boolean | undefined;
    };
    appBanner?: {
        id?: string | undefined;
        title: string;
        subtitle: string;
        screenshots: string[];
    } | undefined;
    home: {
        seo: {
            title: string;
            description: string;
        };
        header: {
            id?: string | undefined;
            eyebrow?: string | undefined;
            headline: string;
            subtitle: string;
            headlineMark?: number[] | undefined;
            screenshots: string[];
            rewards?: string[] | undefined;
            usersDescription?: string | undefined;
            /** Run-of-show sample rendered as the hero signature. */
            programme?: {
                title: string;
                caption?: string | undefined;
                items: {
                    time: string;
                    title: string;
                    note?: string | undefined;
                }[];
            } | undefined;
        };
        testimonials?: {
            id?: string | undefined;
            title: string;
            subtitle?: string | undefined;
            cards: {
                name: string;
                comment: string;
            }[];
        } | undefined;
        partners?: {
            id?: string | undefined;
            title: string;
            logos: string[];
        } | undefined;
        faq?: {
            id?: string | undefined;
            title: string;
            qa: {
                question: string;
                answer: string;
            }[];
        } | undefined;
        howItWorks?: {
            id?: string | undefined;
            title: string;
            subtitle?: string | undefined;
            steps: {
                image: string;
                title: string;
                subtitle: string;
            }[];
        } | undefined;
        features?: {
            id?: string | undefined;
            title: string;
            subtitle?: string | undefined;
            cards: {
                emoji: string;
                title: string;
                subtitle: string;
            }[];
        } | undefined;
        useCases?: {
            id?: string | undefined;
            title: string;
            subtitle?: string | undefined;
            cards: {
                emoji: string;
                title: string;
                subtitle: string;
            }[];
        } | undefined;
        demo?: {
            id?: string | undefined;
            title: string;
            subtitle?: string | undefined;
            /** Short clips built from real app screenshots (public/videos/). */
            videos: {
                src: string;
                poster: string;
                label: string;
            }[];
        } | undefined;
        gallery?: {
            id?: string | undefined;
            title: string;
            subtitle?: string | undefined;
            images: {
                src: string;
                caption: string;
            }[];
        } | undefined;
        pricing?: {
            id?: string | undefined;
            title: string;
            actionText?: string | undefined;
            subtitle?: string | undefined;
plans?: {
                featured?: boolean | undefined;
                title: string;
                price: string;
                rows: string[];
            }[] | undefined;
        };
        writing?: {
            id?: string | undefined;
            title: string;
            subtitle?: string | undefined;
            posts: BlogPost[];
            allPostsLink: string;
        } | undefined;
    };
    blog: {
        seo: {
            title: string;
            description: string;
        };
        title: string;
        subtitle?: string | undefined;
    };
}