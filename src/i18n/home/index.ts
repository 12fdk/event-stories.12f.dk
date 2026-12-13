/**
 * Builds the TemplateConfig of a localized home page (/pt-br/, /fr/, /de/)
 * from the English config plus the locale's HomeCopy. The home modules
 * (src/modules/home) render it unchanged; their fixed labels come from
 * src/i18n/ui.ts via ConfigContext.locale.
 */
import type { TemplateConfig } from "../../utils/configType";
import { siteAppStoreUrl } from "../../utils/appStoreCampaign.mjs";
import { localizePath } from "../locales.mjs";
import type { Locale } from "../locales.mjs";
import { t } from "../ui";
import type { HomeCopy } from "./types";
import { PAGE_TRANSLATIONS } from "../translations.mjs";
import { readBlogEntries } from "../contentScan.mjs";
import ptBr from "./pt-br";
import fr from "./fr";
import de from "./de";

export const HOME_COPY: Record<Exclude<Locale, "en">, HomeCopy> = { "pt-br": ptBr, fr, de };

/** Zip translated text onto the English entries, by index. Throws on a count mismatch. */
function zip<E, T>(what: string, en: E[], tr: T[]): (E & T)[] {
  if (en.length !== tr.length) {
    throw new Error(`Home copy: ${what} has ${tr.length} entries, English has ${en.length}.`);
  }
  return en.map((e, i) => ({ ...e, ...tr[i]! }));
}

/**
 * @param locale  a non-English locale
 * @param base    the English config, already enriched with App Store data
 */
export function localizedHomeConfig(locale: Exclude<Locale, "en">, base: TemplateConfig): TemplateConfig {
  const copy = HOME_COPY[locale];
  const home = base.home;

  return {
    ...base,
    ...localizedChrome(locale, base, localeIndexes(locale)),
    seo: copy.seo,
    appBanner: base.appBanner && { ...base.appBanner, ...copy.appBanner },
    home: {
      ...home,
      seo: copy.seo,
      header: {
        ...home.header,
        eyebrow: copy.header.eyebrow,
        headline: copy.header.headline,
        headlineMark: copy.header.headlineMark,
        subtitle: copy.header.subtitle,
        usersDescription: copy.header.usersDescription,
        programme: home.header.programme && {
          title: copy.header.programme.title,
          caption: copy.header.programme.caption,
          items: zip("programme", home.header.programme.items, copy.header.programme.items),
        },
      },
      features: home.features && {
        ...home.features,
        title: copy.features.title,
        subtitle: copy.features.subtitle,
        cards: zip("features", home.features.cards, copy.features.cards),
      },
      useCases: home.useCases && {
        ...home.useCases,
        title: copy.useCases.title,
        subtitle: copy.useCases.subtitle,
        cards: zip("useCases", home.useCases.cards, copy.useCases.cards),
      },
      howItWorks: home.howItWorks && {
        ...home.howItWorks,
        title: copy.howItWorks.title,
        subtitle: copy.howItWorks.subtitle,
        steps: zip("howItWorks", home.howItWorks.steps, copy.howItWorks.steps),
      },
      demo: home.demo && {
        ...home.demo,
        title: copy.demo.title,
        subtitle: copy.demo.subtitle,
        videos: zip(
          "demo",
          home.demo.videos,
          copy.demo.labels.map((label) => ({ label })),
        ),
      },
      gallery: home.gallery && {
        ...home.gallery,
        title: copy.gallery.title,
        subtitle: copy.gallery.subtitle,
        images: zip(
          "gallery",
          home.gallery.images,
          copy.gallery.captions.map((caption) => ({ caption })),
        ),
      },
      faq: home.faq && { ...home.faq, title: copy.faq.title, qa: copy.faq.qa },
      // The testimonials are English quotes; they are not put into other
      // people's mouths in another language.
      testimonials: undefined,
    },
  };
}

/**
 * The localized blog index exists when the locale has a published post
 * (src/pages/[locale]/blog/index.astro); the tools index when
 * PAGE_TRANSLATIONS.tools has the locale.
 */
export function localeIndexes(locale: Exclude<Locale, "en">) {
  const hasPosts = readBlogEntries().some((e) => e.locale === locale && !e.draft);
  return {
    blogIndex: hasPosts ? localizePath("/blog/", locale) : null,
    toolsIndex: PAGE_TRANSLATIONS.tools?.[locale] ?? null,
  };
}

/**
 * Navbar + footer of any page in a non-English locale (home, blog, tools):
 * section links go to the localized home, Blog/Tools go to the localized
 * index when one exists. Without one, the footer links the English index
 * (marked "(EN)", hreflang=en) and the top bar leaves it out.
 */
export function localizedChrome(
  locale: Exclude<Locale, "en">,
  base: TemplateConfig,
  { blogIndex, toolsIndex }: { blogIndex?: string | null; toolsIndex?: string | null } = {},
): Pick<TemplateConfig, "locale" | "appStoreLink" | "topNavbar" | "footer"> {
  const ui = t(locale);
  const anchor = (id: string) => `${localizePath("/", locale)}#${id}`;
  const link = (title: string, local: string | null | undefined, en: string) =>
    local ? { title, href: local } : { title: `${title} (EN)`, href: en, hrefLang: "en" };
  const blog = link(ui.nav.blog, blogIndex, "/blog/");
  return {
    locale,
    appStoreLink: siteAppStoreUrl(locale),
    topNavbar: {
      ...base.topNavbar,
      cta: ui.nav.getApp,
      links: [
        { title: ui.nav.features, href: anchor("features") },
        { title: ui.nav.useCases, href: anchor("use-cases") },
        { title: ui.nav.howItWorks, href: anchor("how-it-works") },
        // English-only sections stay out of the top bar (the footer links
        // them): translated labels are longer and the bar must fit at 768px.
        ...(blogIndex ? [blog] : []),
        ...(toolsIndex ? [{ title: ui.nav.tools, href: toolsIndex }] : []),
        { title: ui.nav.faq, href: anchor("faq") },
      ],
    },
    footer: {
      ...base.footer,
      links: [
        { title: ui.nav.features, href: anchor("features") },
        { title: ui.nav.useCases, href: anchor("use-cases") },
        { title: ui.nav.howItWorks, href: anchor("how-it-works") },
        { title: ui.nav.gallery, href: anchor("gallery") },
        blog,
        link(ui.nav.freeTools, toolsIndex, "/tools/"),
        { title: ui.nav.faq, href: anchor("faq") },
      ],
    },
  };
}
