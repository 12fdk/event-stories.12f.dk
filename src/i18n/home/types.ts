/**
 * Text of a localized home page. Only words: images, emojis, times and the
 * section order come from the English config (src/utils/config.ts), matched
 * by index, so a translation can never point at a missing screenshot.
 */
export interface HomeCopy {
  seo: { title: string; description: string };
  header: {
    eyebrow: string;
    headline: string;
    /** [start, end) word indices of `headline` to italicise + underline. */
    headlineMark: [number, number];
    subtitle: string;
    usersDescription: string;
    programme: {
      title: string;
      caption: string;
      /** Same order and count as the English programme (times are reused). */
      items: { title: string; note: string }[];
    };
  };
  /** Same count and order as the English cards (emojis are reused). */
  features: { title: string; subtitle: string; cards: { title: string; subtitle: string }[] };
  useCases: { title: string; subtitle: string; cards: { title: string; subtitle: string }[] };
  /** Same count and order as the English steps (screenshots are reused). */
  howItWorks: { title: string; subtitle: string; steps: { title: string; subtitle: string }[] };
  /** One label per English demo video (the clips' own captions are English). */
  demo: { title: string; subtitle: string; labels: string[] };
  /** One caption per English gallery image. */
  gallery: { title: string; subtitle: string; captions: string[] };
  faq: { title: string; qa: { question: string; answer: string }[] };
  appBanner: { title: string; subtitle: string };
}
