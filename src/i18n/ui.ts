/**
 * UI strings: the site chrome every page shares (nav, footer, App Store
 * badges and CTAs, blog chrome, tool chrome, the language switcher).
 *
 * `en` holds the exact strings the English pages rendered before i18n, so the
 * English site does not change. Every other locale must provide every key
 * (TypeScript enforces it). Page copy (home sections, a post, a tool's own
 * text) does not belong here: it lives with the page (src/i18n/home/<locale>.ts,
 * the post's Markdown, the tool route).
 *
 * Usage:  import { t } from "i18n/ui";  const ui = t(locale);  ui.blog.minRead(7)
 */
import { LOCALE_META } from "./locales.mjs";
import type { Locale } from "./locales.mjs";

export interface UIStrings {
  nav: {
    home: string;
    features: string;
    useCases: string;
    howItWorks: string;
    gallery: string;
    blog: string;
    tools: string;
    freeTools: string;
    faq: string;
    /** Navbar App Store button. */
    getApp: string;
  };
  switcher: {
    /** Visible label / summary of the language menu. */
    label: string;
    /** aria-label of the language nav. */
    navLabel: string;
  };
  footer: {
    tagline: string;
    onThisPage: string;
    moreApps: string;
    moreAppsList: { title: string; href: string }[];
    rights: (year: number, name: string) => string;
    terms: string;
    privacy: string;
    cookies: string;
  };
  appStore: {
    /** Plain badge alt text (navbar menu, banner). */
    badgeAlt: string;
    /** Badge alt in the mobile nav menu. */
    menuBadgeAlt: string;
    /** Hero badge alt text, names the app. */
    heroBadgeAlt: string;
    playBadgeAlt: string;
    playHeroBadgeAlt: string;
    downloadFree: string;
    downloadFreeLong: string;
    /** SectionCta default sentence. */
    ctaFallback: string;
    reviews: (count: number) => string;
    screenshotAlt: (n: number) => string;
  };
  home: {
    eyebrowFallback: string;
    featuresLabel: string;
    useCasesLabel: string;
    howItWorksLabel: string;
    galleryLabel: string;
    demoLabel: string;
    demoPlay: string;
    demoPause: string;
    testimonialsLabel: string;
    testimonialsPause: string;
    testimonialsPlay: string;
    faqLabel: string;
    faqSubtitle: string;
    writingLabel: string;
    writingTitle: string;
    allPosts: string;
    minutesShort: (n: number) => string;
    bannerLabel: string;
    ctaReady: string;
    ctaJoin: string;
  };
  blog: {
    name: string;
    breadcrumb: string;
    indexTitle: string;
    indexHeading: string;
    indexIntro: string;
    indexDescription: string;
    noPosts: string;
    readMore: string;
    by: (author: string) => string;
    updated: (date: string) => string;
    minRead: (n: number) => string;
    minutesShort: (n: number) => string;
    toc: string;
    tldr: string;
    keyTakeaways: string;
    faqTitle: string;
    writtenBy: string;
    aboutAuthor: string;
    keepReading: string;
    endCtaHeading: string;
    endCtaButton: string;
    /** Mid-article card (src/plugins/rehype-inline-cta.mjs mirrors these in blogCta.mjs). */
    inlineCtaButton: string;
    inlineCtaMeta: string;
    inlineCtaAria: string;
  };
  tool: {
    breadcrumb: string;
    faqTitle: string;
    ctaButton: string;
    ctaFinePrint: string;
    print: string;
    reset: string;
    result: string;
  };
  /** <head> metadata (src/Layout.astro). The RSS feed itself is English only. */
  head: {
    rssTitle: string;
    ogImageAlt: string;
    twitterImageAlt: string;
  };
  schema: {
    breadcrumbHome: string;
    howToName: string;
    howToDescription: string;
  };
}

const en: UIStrings = {
  nav: {
    home: "Home",
    features: "Features",
    useCases: "Use cases",
    howItWorks: "How it works",
    gallery: "Gallery",
    blog: "Blog",
    tools: "Tools",
    freeTools: "Free tools",
    faq: "FAQ",
    getApp: "Get the app",
  },
  switcher: { label: "Language", navLabel: "Choose language" },
  footer: {
    tagline:
      "The party planner that keeps every guest, every euro, and every moment in one place.",
    onThisPage: "On this page",
    moreApps: "More apps from 12f",
    moreAppsList: [
      { title: "Home Stories – renovation planner & budget tracker", href: "https://home-stories.12f.dk/" },
      { title: "Travel Stories – trip planner & travel journal", href: "https://travel-stories.12f.dk/" },
      { title: "Bike Stories – bike maintenance log", href: "https://bike-stories.12f.dk/" },
    ],
    rights: (year, name) => `All rights reserved © ${year} ${name}`,
    terms: "Terms & conditions",
    privacy: "Privacy policy",
    cookies: "Cookies policy",
  },
  appStore: {
    badgeAlt: "Download on the App Store",
    menuBadgeAlt: "Download on App Store",
    heroBadgeAlt: "Download Event Stories on the App Store",
    playBadgeAlt: "Download on Google Play",
    playHeroBadgeAlt: "Get Event Stories on Google Play",
    downloadFree: "Download free",
    downloadFreeLong: "Download free on the App Store",
    ctaFallback: "Ready to plan your event?",
    reviews: (n) => (n === 1 ? "review" : "reviews"),
    screenshotAlt: (n) => `Event Stories on iPhone, screen ${n}`,
  },
  home: {
    eyebrowFallback: "Party planner for iPhone",
    featuresLabel: "The suite",
    useCasesLabel: "On the guest list",
    howItWorksLabel: "Order of the day",
    galleryLabel: "A closer look",
    demoLabel: "In motion",
    demoPlay: "Play video",
    demoPause: "Pause video",
    testimonialsLabel: "The guest book",
    testimonialsPause: "Pause testimonials",
    testimonialsPlay: "Play testimonials",
    faqLabel: "Before you RSVP",
    faqSubtitle: "Everything hosts ask before they start planning.",
    writingLabel: "Writing",
    writingTitle: "What we've written",
    allPosts: "All posts",
    minutesShort: (n) => `${n} min`,
    bannerLabel: "The last detail",
    ctaReady: "Ready to plan your perfect event?",
    ctaJoin: "Join event planners organizing memorable celebrations",
  },
  blog: {
    name: "Event Stories Blog",
    breadcrumb: "Blog",
    indexTitle: "Blog — Event Stories",
    indexHeading: "Tips and guides for planning memorable events.",
    indexIntro:
      "Practical advice for event planners — from budgets and timelines to guest lists and day-of execution.",
    indexDescription: "Practical guides on planning, budgeting, and running great events.",
    noPosts: "No posts yet — coming soon.",
    readMore: "Read more",
    by: (a) => `By ${a}`,
    updated: (d) => `Updated ${d}`,
    minRead: (n) => `${n} min read`,
    minutesShort: (n) => `${n} min`,
    toc: "On this page",
    tldr: "TL;DR — Key takeaways",
    keyTakeaways: "Key takeaways",
    faqTitle: "Frequently asked questions",
    writtenBy: "Written by",
    aboutAuthor: "About the author",
    keepReading: "Keep reading",
    endCtaHeading: "Plan the event. Keep the story.",
    endCtaButton: "Get Event Stories — Free on the App Store",
    inlineCtaButton: "Get Event Stories — Free",
    inlineCtaMeta: "iPhone · works offline · no account",
    inlineCtaAria: "About the Event Stories app",
  },
  tool: {
    breadcrumb: "Tools",
    faqTitle: "Questions hosts ask",
    ctaButton: "Get Event Stories free on the App Store",
    ctaFinePrint:
      "iPhone, iOS 17+. Free for one event with up to 10 guests. Pro adds unlimited guests, budgets and sharing: try it free for 7 days, then keep it with a one-time purchase. No subscription.",
    print: "Print",
    reset: "Reset",
    result: "Result",
  },
  head: {
    rssTitle: "Event Stories Blog",
    ogImageAlt:
      "Event Stories - Party Planner app for iPhone showing guest lists, budget tracking, and event schedules",
    twitterImageAlt: "Event Stories - Party Planner app for iPhone",
  },
  schema: {
    breadcrumbHome: "Home",
    howToName: "How to plan your event with Event Stories",
    howToDescription:
      "Plan your perfect event from start to finish with the Event Stories iPhone app.",
  },
};

const ptBr: UIStrings = {
  nav: {
    home: "Início",
    features: "Recursos",
    useCases: "Para quê",
    howItWorks: "Como funciona",
    gallery: "Galeria",
    blog: "Blog",
    tools: "Ferramentas",
    freeTools: "Ferramentas grátis",
    faq: "Dúvidas",
    getApp: "Baixar o app",
  },
  switcher: { label: "Idioma", navLabel: "Escolher idioma" },
  footer: {
    tagline:
      "O planejador de festas que guarda cada convidado, cada real e cada momento num lugar só.",
    onThisPage: "Nesta página",
    moreApps: "Mais apps da 12f",
    moreAppsList: [
      { title: "Home Stories – planejador de reforma e orçamento", href: "https://home-stories.12f.dk/" },
      { title: "Travel Stories – planejador de viagem e diário", href: "https://travel-stories.12f.dk/" },
      { title: "Bike Stories – manutenção da bike", href: "https://bike-stories.12f.dk/" },
    ],
    rights: (year, name) => `Todos os direitos reservados © ${year} ${name}`,
    terms: "Termos e condições",
    privacy: "Política de privacidade",
    cookies: "Política de cookies",
  },
  appStore: {
    badgeAlt: "Baixar na App Store",
    menuBadgeAlt: "Baixar na App Store",
    heroBadgeAlt: "Baixe o Event Stories na App Store",
    playBadgeAlt: "Disponível no Google Play",
    playHeroBadgeAlt: "Baixe o Event Stories no Google Play",
    downloadFree: "Baixar grátis",
    downloadFreeLong: "Baixar grátis na App Store",
    ctaFallback: "Pronto para organizar sua festa?",
    reviews: (n) => (n === 1 ? "avaliação" : "avaliações"),
    screenshotAlt: (n) => `Event Stories no iPhone, tela ${n}`,
  },
  home: {
    eyebrowFallback: "Organizador de festas para iPhone",
    featuresLabel: "O que vem no app",
    useCasesLabel: "Para toda ocasião",
    howItWorksLabel: "Passo a passo",
    galleryLabel: "Por dentro do app",
    demoLabel: "Em movimento",
    demoPlay: "Reproduzir vídeo",
    demoPause: "Pausar vídeo",
    testimonialsLabel: "Quem usa",
    testimonialsPause: "Pausar depoimentos",
    testimonialsPlay: "Reproduzir depoimentos",
    faqLabel: "Antes de começar",
    faqSubtitle: "O que todo anfitrião pergunta antes de começar a planejar.",
    writingLabel: "Blog",
    writingTitle: "Dicas para planejar",
    allPosts: "Todos os artigos",
    minutesShort: (n) => `${n} min`,
    bannerLabel: "O último detalhe",
    ctaReady: "Pronto para planejar a sua festa?",
    ctaJoin: "Casamento, aniversário ou chá de bebê: tudo num app só",
  },
  blog: {
    name: "Blog do Event Stories",
    breadcrumb: "Blog",
    indexTitle: "Blog — Event Stories",
    indexHeading: "Dicas e guias para organizar festas inesquecíveis.",
    indexIntro:
      "Conselhos práticos para quem organiza festas — do orçamento e do cronograma à lista de convidados e ao grande dia.",
    indexDescription: "Guias práticos para planejar, orçar e organizar festas e casamentos.",
    noPosts: "Ainda não há artigos — em breve.",
    readMore: "Ler mais",
    by: (a) => `Por ${a}`,
    updated: (d) => `Atualizado em ${d}`,
    minRead: (n) => `${n} min de leitura`,
    minutesShort: (n) => `${n} min`,
    toc: "Nesta página",
    tldr: "Resumo — o essencial",
    keyTakeaways: "O essencial",
    faqTitle: "Perguntas frequentes",
    writtenBy: "Escrito por",
    aboutAuthor: "Sobre o autor",
    keepReading: "Continue lendo",
    endCtaHeading: "Planeje a festa. Guarde a história.",
    endCtaButton: "Baixe o Event Stories — grátis na App Store",
    inlineCtaButton: "Baixe o Event Stories — grátis",
    inlineCtaMeta: "iPhone · funciona offline · sem cadastro",
    inlineCtaAria: "Sobre o app Event Stories",
  },
  tool: {
    breadcrumb: "Ferramentas",
    faqTitle: "Perguntas de quem organiza",
    ctaButton: "Baixe o Event Stories grátis na App Store",
    ctaFinePrint:
      "iPhone, iOS 17 ou posterior. Grátis para um evento com até 10 convidados. O Pro libera convidados ilimitados, orçamento e compartilhamento: teste grátis por 7 dias e depois fique com ele numa compra única. Sem assinatura.",
    print: "Imprimir",
    reset: "Recomeçar",
    result: "Resultado",
  },
  head: {
    rssTitle: "Blog do Event Stories (em inglês)",
    ogImageAlt:
      "Event Stories - app para organizar festas no iPhone com lista de convidados, controle de orçamento e cronograma do evento",
    twitterImageAlt: "Event Stories - app para organizar festas no iPhone",
  },
  schema: {
    breadcrumbHome: "Início",
    howToName: "Como organizar sua festa com o Event Stories",
    howToDescription:
      "Planeje sua festa do começo ao fim com o app Event Stories para iPhone.",
  },
};

const fr: UIStrings = {
  nav: {
    home: "Accueil",
    features: "Fonctionnalités",
    useCases: "Occasions",
    howItWorks: "Comment ça marche",
    gallery: "Aperçu",
    blog: "Blog",
    tools: "Outils",
    freeTools: "Outils gratuits",
    faq: "FAQ",
    getApp: "Télécharger l'app",
  },
  switcher: { label: "Langue", navLabel: "Choisir la langue" },
  footer: {
    tagline:
      "L'organisateur de fête qui garde chaque invité, chaque euro et chaque moment au même endroit.",
    onThisPage: "Sur cette page",
    moreApps: "Autres apps de 12f",
    moreAppsList: [
      { title: "Home Stories – planificateur de travaux et budget", href: "https://home-stories.12f.dk/" },
      { title: "Travel Stories – planificateur de voyage et carnet", href: "https://travel-stories.12f.dk/" },
      { title: "Bike Stories – carnet d'entretien vélo", href: "https://bike-stories.12f.dk/" },
    ],
    rights: (year, name) => `Tous droits réservés © ${year} ${name}`,
    terms: "Conditions générales",
    privacy: "Politique de confidentialité",
    cookies: "Politique relative aux cookies",
  },
  appStore: {
    badgeAlt: "Télécharger dans l'App Store",
    menuBadgeAlt: "Télécharger dans l'App Store",
    heroBadgeAlt: "Télécharger Event Stories dans l'App Store",
    playBadgeAlt: "Disponible sur Google Play",
    playHeroBadgeAlt: "Télécharger Event Stories sur Google Play",
    downloadFree: "Télécharger gratuitement",
    downloadFreeLong: "Télécharger gratuitement sur l'App Store",
    ctaFallback: "Prêt à organiser votre événement ?",
    reviews: () => "avis",
    screenshotAlt: (n) => `Event Stories sur iPhone, écran ${n}`,
  },
  home: {
    eyebrowFallback: "Organisateur de fête pour iPhone",
    featuresLabel: "Dans l'app",
    useCasesLabel: "Pour chaque occasion",
    howItWorksLabel: "Le déroulé",
    galleryLabel: "En images",
    demoLabel: "En mouvement",
    demoPlay: "Lire la vidéo",
    demoPause: "Mettre la vidéo en pause",
    testimonialsLabel: "Ils l'utilisent",
    testimonialsPause: "Mettre les témoignages en pause",
    testimonialsPlay: "Faire défiler les témoignages",
    faqLabel: "Avant de commencer",
    faqSubtitle: "Les questions que l'on se pose avant d'organiser une fête.",
    writingLabel: "Blog",
    writingTitle: "Nos guides",
    allPosts: "Tous les articles",
    minutesShort: (n) => `${n} min`,
    bannerLabel: "Le dernier détail",
    ctaReady: "Prêt à organiser votre fête ?",
    ctaJoin: "Mariage, anniversaire ou baby shower : tout dans une seule app",
  },
  blog: {
    name: "Le blog Event Stories",
    breadcrumb: "Blog",
    indexTitle: "Blog — Event Stories",
    indexHeading: "Conseils et guides pour organiser une fête réussie.",
    indexIntro:
      "Des conseils concrets pour ceux qui reçoivent — du budget et du rétroplanning à la liste d'invités et au jour J.",
    indexDescription: "Guides pratiques pour organiser, budgéter et réussir vos fêtes et votre mariage.",
    noPosts: "Pas encore d'articles — bientôt.",
    readMore: "Lire la suite",
    by: (a) => `Par ${a}`,
    updated: (d) => `Mis à jour le ${d}`,
    minRead: (n) => `${n} min de lecture`,
    minutesShort: (n) => `${n} min`,
    toc: "Sur cette page",
    tldr: "En bref — l'essentiel",
    keyTakeaways: "L'essentiel",
    faqTitle: "Questions fréquentes",
    writtenBy: "Écrit par",
    aboutAuthor: "À propos de l'auteur",
    keepReading: "À lire aussi",
    endCtaHeading: "Organisez la fête. Gardez l'histoire.",
    endCtaButton: "Event Stories — gratuit sur l'App Store",
    inlineCtaButton: "Télécharger Event Stories — gratuit",
    inlineCtaMeta: "iPhone · hors ligne · sans compte",
    inlineCtaAria: "À propos de l'app Event Stories",
  },
  tool: {
    breadcrumb: "Outils",
    faqTitle: "Les questions des hôtes",
    ctaButton: "Télécharger Event Stories gratuitement sur l'App Store",
    ctaFinePrint:
      "iPhone, iOS 17 ou ultérieur. Gratuit pour un événement jusqu'à 10 invités. Pro débloque les invités illimités, le budget et le partage : essai gratuit de 7 jours, puis achat unique. Sans abonnement.",
    print: "Imprimer",
    reset: "Réinitialiser",
    result: "Résultat",
  },
  head: {
    rssTitle: "Blog Event Stories (en anglais)",
    ogImageAlt:
      "Event Stories - l'app iPhone pour organiser une fête : liste des invités, suivi du budget et programme de l'événement",
    twitterImageAlt: "Event Stories - l'app iPhone pour organiser une fête",
  },
  schema: {
    breadcrumbHome: "Accueil",
    howToName: "Comment organiser votre fête avec Event Stories",
    howToDescription:
      "Organisez votre événement de A à Z avec l'app Event Stories pour iPhone.",
  },
};

const de: UIStrings = {
  nav: {
    home: "Start",
    features: "Funktionen",
    useCases: "Anlässe",
    howItWorks: "So funktioniert's",
    gallery: "Einblicke",
    blog: "Blog",
    tools: "Tools",
    freeTools: "Kostenlose Tools",
    faq: "FAQ",
    getApp: "App laden",
  },
  switcher: { label: "Sprache", navLabel: "Sprache wählen" },
  footer: {
    tagline:
      "Der Partyplaner, der jeden Gast, jeden Euro und jeden Moment an einem Ort festhält.",
    onThisPage: "Auf dieser Seite",
    moreApps: "Weitere Apps von 12f",
    moreAppsList: [
      { title: "Home Stories – Renovierungsplaner & Budget", href: "https://home-stories.12f.dk/" },
      { title: "Travel Stories – Reiseplaner & Reisetagebuch", href: "https://travel-stories.12f.dk/" },
      { title: "Bike Stories – Fahrrad-Wartungsheft", href: "https://bike-stories.12f.dk/" },
    ],
    rights: (year, name) => `Alle Rechte vorbehalten © ${year} ${name}`,
    terms: "AGB",
    privacy: "Datenschutz",
    cookies: "Cookie-Richtlinie",
  },
  appStore: {
    badgeAlt: "Laden im App Store",
    menuBadgeAlt: "Laden im App Store",
    heroBadgeAlt: "Event Stories im App Store laden",
    playBadgeAlt: "Jetzt bei Google Play",
    playHeroBadgeAlt: "Event Stories bei Google Play laden",
    downloadFree: "Kostenlos laden",
    downloadFreeLong: "Kostenlos im App Store laden",
    ctaFallback: "Bereit, dein Event zu planen?",
    reviews: (n) => (n === 1 ? "Bewertung" : "Bewertungen"),
    screenshotAlt: (n) => `Event Stories auf dem iPhone, Bildschirm ${n}`,
  },
  home: {
    eyebrowFallback: "Partyplaner fürs iPhone",
    featuresLabel: "Alles drin",
    useCasesLabel: "Für jeden Anlass",
    howItWorksLabel: "Der Ablauf",
    galleryLabel: "Ein Blick hinein",
    demoLabel: "In Bewegung",
    demoPlay: "Video abspielen",
    demoPause: "Video anhalten",
    testimonialsLabel: "Das Gästebuch",
    testimonialsPause: "Stimmen anhalten",
    testimonialsPlay: "Stimmen abspielen",
    faqLabel: "Vorab geklärt",
    faqSubtitle: "Was Gastgeber fragen, bevor sie mit der Planung loslegen.",
    writingLabel: "Blog",
    writingTitle: "Ratgeber",
    allPosts: "Alle Artikel",
    minutesShort: (n) => `${n} Min.`,
    bannerLabel: "Das letzte Detail",
    ctaReady: "Bereit, deine Party zu planen?",
    ctaJoin: "Hochzeit, Geburtstag oder Babyparty: alles in einer App",
  },
  blog: {
    name: "Event Stories Blog",
    breadcrumb: "Blog",
    indexTitle: "Blog — Event Stories",
    indexHeading: "Tipps und Ratgeber, um Feste entspannt zu planen.",
    indexIntro:
      "Praktische Tipps für Gastgeber – vom Budget und Zeitplan bis zur Gästeliste und zum großen Tag.",
    indexDescription: "Praktische Ratgeber zum Planen, Budgetieren und Feiern von Partys und Hochzeiten.",
    noPosts: "Noch keine Artikel – bald mehr.",
    readMore: "Weiterlesen",
    by: (a) => `Von ${a}`,
    updated: (d) => `Aktualisiert am ${d}`,
    minRead: (n) => `${n} Min. Lesezeit`,
    minutesShort: (n) => `${n} Min.`,
    toc: "Auf dieser Seite",
    tldr: "Kurz gesagt – das Wichtigste",
    keyTakeaways: "Das Wichtigste",
    faqTitle: "Häufige Fragen",
    writtenBy: "Geschrieben von",
    aboutAuthor: "Über den Autor",
    keepReading: "Weiterlesen",
    endCtaHeading: "Plane das Fest. Bewahre die Geschichte.",
    endCtaButton: "Event Stories – kostenlos im App Store",
    inlineCtaButton: "Event Stories laden – kostenlos",
    inlineCtaMeta: "iPhone · funktioniert offline · ohne Konto",
    inlineCtaAria: "Über die App Event Stories",
  },
  tool: {
    breadcrumb: "Tools",
    faqTitle: "Was Gastgeber fragen",
    ctaButton: "Event Stories kostenlos im App Store laden",
    ctaFinePrint:
      "iPhone, ab iOS 17. Kostenlos für ein Event mit bis zu 10 Gästen. Pro schaltet unbegrenzt Gäste, Budget und Teilen frei: 7 Tage kostenlos testen, danach per Einmalkauf behalten. Kein Abo.",
    print: "Drucken",
    reset: "Zurücksetzen",
    result: "Ergebnis",
  },
  head: {
    rssTitle: "Event Stories Blog (auf Englisch)",
    ogImageAlt:
      "Event Stories - Partyplaner-App fürs iPhone mit Gästeliste, Budgetplanung und Ablaufplan",
    twitterImageAlt: "Event Stories - Partyplaner-App fürs iPhone",
  },
  schema: {
    breadcrumbHome: "Start",
    howToName: "So planst du dein Event mit Event Stories",
    howToDescription:
      "Plane dein Event von Anfang bis Ende mit der iPhone-App Event Stories.",
  },
};

export const ui: Record<Locale, UIStrings> = { en, "pt-br": ptBr, fr, de };

/** The UI strings of a locale (English for an unknown one). */
export function t(locale: string | undefined): UIStrings {
  return ui[(locale as Locale) ?? "en"] ?? en;
}

/** Format a date the way a locale writes it (`long` = "December 11, 2026" / "11 décembre 2026"). */
export function formatDate(
  locale: Locale,
  date: Date,
  month: "long" | "short" = "long",
): string {
  const dateLocale = LOCALE_META[locale]?.dateLocale ?? "en-US";
  return date.toLocaleDateString(dateLocale, { year: "numeric", month, day: "numeric" });
}
