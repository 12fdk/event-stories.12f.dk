/**
 * Blog App Store CTAs: topic-aware copy and the mid-article placement rule.
 *
 * Shared by the rehype plugin that renders the mid-article CTA
 * (src/plugins/rehype-inline-cta.mjs) and the post template's end CTA. Plain
 * .mjs on purpose so the rule stays Node-readable without a TypeScript step.
 *
 * The subtle-promotion rule (prompt.md) is "mention the app once or twice at
 * most" in the body, plus the standard end CTA. The mid-article CTA lives
 * inside that budget, never on top of it:
 *
 *   - "upgrade": the post already has a mention in a mid-article section.
 *     That paragraph is *re-rendered* as the CTA card — same words, plus an
 *     App Store button. Mention count unchanged.
 *   - "insert": the post's only mention sits in its closing section (or in
 *     the frontmatter). A short topic-aware card is added after the section
 *     nearest the middle of the article. It counts as a mention, so this
 *     only happens when the body prose has at most one.
 *   - "none": neither fits. Nothing is added; the end CTA still renders.
 *
 * Frontmatter knobs (all optional):
 *   inlineCta: false        — no mid-article CTA on this post
 *   inlineCtaAfter: "…"     — insert after the H2 whose text contains this
 *   inlineCtaText: "…"      — custom sentence for an inserted card
 */

/** Surface id of the mid-article card (its data-cta-id prefix). */
export const INLINE_SURFACE = "blog-inline-cta";
/** Surface id of the end-of-article box (its data-cta-id prefix). */
export const END_SURFACE = "blog-cta-end";

/**
 * Copy per topic. Every claim matches the App Store listing: guest list with
 * RSVPs, budget with running total, schedule, reminders, vendor details,
 * PDF report, offline, free with a one-time premium upgrade. The `inline`
 * and `end` sentences differ on purpose — they must not repeat each other.
 */
export const TOPICS = {
  wedding: {
    label: "Planning the wedding",
    inline:
      "If you'd rather not juggle the group chat, the spreadsheet, and 47 conversations, Event Stories keeps the guest list, budget, and timeline on the wedding — with a reminder when each phase is due.",
    end: "A wedding breaks the person who keeps it in their head. Event Stories keeps the guests, the budget, the vendors, and the timeline on the event itself — free on the App Store, no account.",
  },
  budget: {
    label: "Keeping the budget",
    inline:
      "If you'd rather not track event costs in a spreadsheet, Event Stories logs each payment against the budget, with a running total of what is left.",
    end: "Event budgets slip a vendor at a time. Event Stories keeps the running total on one screen, so an overrun shows up while you can still act on it — free on the App Store.",
  },
  food: {
    label: "Feeding the party",
    inline:
      "If you'd rather not guess portions from memory, Event Stories keeps the headcount and the per-person amounts next to the order, so the numbers match on the day.",
    end: "Ordering food for a party is math with consequences. Event Stories keeps the headcount and the per-person amounts on the event, so the order matches the guests — free on the App Store.",
  },
  guests: {
    label: "Knowing who is coming",
    inline:
      "If you'd rather not track RSVPs in a notes app, Event Stories keeps the guest list, who confirmed, and who still needs chasing in one place.",
    end: "Half of party stress is not knowing who is actually coming. Event Stories keeps the guest list and the RSVPs on the event, so the numbers are live — free on the App Store.",
  },
  general: {
    label: "One place for the event",
    inline:
      "If you'd rather not juggle a notes app, a spreadsheet, and the group chat, Event Stories keeps the guests, the budget, and the schedule of the event in one offline iPhone app.",
    end: "Most party stress comes from information scattered across the group chat, the spreadsheet, and your head. Event Stories keeps the guests, budget, and schedule on the event — free on the App Store, no account.",
  },
};

/**
 * The same five topics for translated posts (src/content/blog/<locale>/).
 * Same facts as the English copy, written for each market, not translated
 * word for word.
 */
export const TOPICS_BY_LOCALE = {
  en: TOPICS,
  "pt-br": {
    wedding: {
      label: "Organizando o casamento",
      inline:
        "Se você não quer se virar entre o grupo do WhatsApp, a planilha e mil conversas, o Event Stories guarda a lista de convidados, o orçamento e o cronograma do casamento — e avisa quando cada etapa vence.",
      end: "Casamento cansa quem guarda tudo de cabeça. O Event Stories deixa convidados, orçamento, fornecedores e cronograma no próprio evento — grátis na App Store, sem cadastro.",
    },
    budget: {
      label: "Controlando o orçamento",
      inline:
        "Se você não quer controlar os gastos numa planilha, o Event Stories registra cada pagamento no orçamento e mostra quanto ainda sobra.",
      end: "O orçamento estoura um fornecedor de cada vez. O Event Stories mostra o total numa tela só, para você ver o estouro enquanto ainda dá para agir — grátis na App Store.",
    },
    food: {
      label: "Comida para a festa",
      inline:
        "Se você não quer calcular as porções de cabeça, o Event Stories guarda o número de convidados e as quantidades por pessoa junto do pedido, para a conta fechar no dia.",
      end: "Encomendar comida para festa é matemática com consequência. O Event Stories guarda o número de convidados e as quantidades por pessoa no evento, para o pedido bater com a lista — grátis na App Store.",
    },
    guests: {
      label: "Quem vem, afinal",
      inline:
        "Se você não quer controlar as confirmações num bloco de notas, o Event Stories reúne a lista de convidados, quem confirmou e quem ainda precisa de um lembrete.",
      end: "Metade do estresse de uma festa é não saber quem vem. O Event Stories mantém a lista de convidados e as confirmações no evento, com os números sempre atualizados — grátis na App Store.",
    },
    general: {
      label: "A festa num lugar só",
      inline:
        "Se você não quer se dividir entre bloco de notas, planilha e grupo do WhatsApp, o Event Stories reúne convidados, orçamento e programação da festa num app de iPhone que funciona offline.",
      end: "Quase todo estresse de festa vem de informação espalhada pelo WhatsApp, pela planilha e pela sua cabeça. O Event Stories guarda convidados, orçamento e programação no evento — grátis na App Store, sem cadastro.",
    },
  },
  fr: {
    wedding: {
      label: "Organiser le mariage",
      inline:
        "Si vous préférez ne pas jongler entre le groupe WhatsApp, le tableur et cinquante conversations, Event Stories garde la liste d'invités, le budget et le rétroplanning du mariage — avec un rappel à chaque étape.",
      end: "Un mariage épuise celui qui garde tout en tête. Event Stories range invités, budget, prestataires et rétroplanning dans l'événement lui-même — gratuit sur l'App Store, sans compte.",
    },
    budget: {
      label: "Tenir le budget",
      inline:
        "Si vous préférez ne pas suivre vos dépenses dans un tableur, Event Stories enregistre chaque paiement dans le budget et affiche ce qu'il reste.",
      end: "Un budget dérape un prestataire à la fois. Event Stories affiche le total sur un seul écran, pour voir le dépassement quand il est encore temps d'agir — gratuit sur l'App Store.",
    },
    food: {
      label: "Nourrir les invités",
      inline:
        "Si vous préférez ne pas deviner les quantités de mémoire, Event Stories garde le nombre d'invités et les quantités par personne à côté de la commande, pour que tout colle le jour J.",
      end: "Commander à manger pour une fête, ce sont des calculs qui comptent. Event Stories garde le nombre d'invités et les quantités par personne dans l'événement, pour que la commande corresponde aux invités — gratuit sur l'App Store.",
    },
    guests: {
      label: "Savoir qui vient",
      inline:
        "Si vous préférez ne pas suivre les réponses dans une appli de notes, Event Stories réunit la liste d'invités, ceux qui ont confirmé et ceux qu'il faut encore relancer.",
      end: "La moitié du stress d'une fête, c'est de ne pas savoir qui vient vraiment. Event Stories garde la liste d'invités et les réponses dans l'événement, avec des chiffres à jour — gratuit sur l'App Store.",
    },
    general: {
      label: "Toute la fête au même endroit",
      inline:
        "Si vous préférez ne pas jongler entre notes, tableur et groupe WhatsApp, Event Stories réunit invités, budget et déroulé de la fête dans une app iPhone qui fonctionne hors ligne.",
      end: "Le stress d'une fête vient surtout d'infos éparpillées entre le groupe WhatsApp, le tableur et votre tête. Event Stories garde invités, budget et déroulé dans l'événement — gratuit sur l'App Store, sans compte.",
    },
  },
  de: {
    wedding: {
      label: "Die Hochzeit planen",
      inline:
        "Wenn du nicht zwischen WhatsApp-Gruppe, Tabelle und 47 Unterhaltungen jonglieren willst: Event Stories hält Gästeliste, Budget und Zeitplan der Hochzeit zusammen — mit einer Erinnerung, wenn eine Phase fällig ist.",
      end: "Eine Hochzeit zermürbt den, der alles im Kopf behält. Event Stories hält Gäste, Budget, Dienstleister und Zeitplan direkt am Event fest — kostenlos im App Store, ohne Konto.",
    },
    budget: {
      label: "Das Budget im Griff",
      inline:
        "Wenn du deine Ausgaben nicht in einer Tabelle führen willst: Event Stories bucht jede Zahlung aufs Budget und zeigt laufend, was noch übrig ist.",
      end: "Ein Budget kippt Dienstleister für Dienstleister. Event Stories zeigt die Summe auf einem Bildschirm, damit du eine Überschreitung siehst, solange du noch gegensteuern kannst — kostenlos im App Store.",
    },
    food: {
      label: "Essen für die Party",
      inline:
        "Wenn du Portionen nicht aus dem Gedächtnis schätzen willst: Event Stories hält Gästezahl und Mengen pro Person neben der Bestellung fest, damit am Tag alles aufgeht.",
      end: "Essen für eine Party zu bestellen ist Rechnen mit Folgen. Event Stories hält Gästezahl und Mengen pro Person am Event fest, damit die Bestellung zu den Gästen passt — kostenlos im App Store.",
    },
    guests: {
      label: "Wer kommt wirklich",
      inline:
        "Wenn du Zusagen nicht in einer Notiz-App verfolgen willst: Event Stories zeigt Gästeliste, wer zugesagt hat und wen du noch erinnern musst, an einem Ort.",
      end: "Der halbe Party-Stress kommt daher, nicht zu wissen, wer wirklich kommt. Event Stories hält Gästeliste und Zusagen am Event fest, mit Zahlen, die immer stimmen — kostenlos im App Store.",
    },
    general: {
      label: "Das ganze Fest an einem Ort",
      inline:
        "Wenn du nicht zwischen Notiz-App, Tabelle und WhatsApp-Gruppe hin- und herspringen willst: Event Stories hält Gäste, Budget und Ablauf deiner Feier in einer iPhone-App zusammen, die offline funktioniert.",
      end: "Der meiste Party-Stress entsteht, weil Infos über WhatsApp, Tabellen und deinen Kopf verstreut sind. Event Stories hält Gäste, Budget und Ablauf am Event fest — kostenlos im App Store, ohne Konto.",
    },
  },
};

/** Topic copy for a locale (English when the locale has none). */
export function topicsFor(locale = "en") {
  return TOPICS_BY_LOCALE[locale] ?? TOPICS;
}

/** Button, meta line and aria-label of the mid-article card, per locale (mirrors src/i18n/ui.ts → blog). */
export const CARD_CHROME = {
  en: { button: "Get Event Stories — Free", meta: "iPhone · works offline · no account", aria: "About the Event Stories app" },
  "pt-br": { button: "Baixe o Event Stories — grátis", meta: "iPhone · funciona offline · sem cadastro", aria: "Sobre o app Event Stories" },
  fr: { button: "Télécharger Event Stories — gratuit", meta: "iPhone · hors ligne · sans compte", aria: "À propos de l'app Event Stories" },
  de: { button: "Event Stories laden – kostenlos", meta: "iPhone · funktioniert offline · ohne Konto", aria: "Über die App Event Stories" },
};

/** Topic words of translated posts' slugs, keywords and tags (checked after the English ones). */
// Accent-tolerant: slugs are usually ASCII (orcamento, gaeste), tags are not.
const TOPIC_WORDS_I18N = {
  budget: /or[cç]amento|custo|gastos|pre[cç]o|co[uû]t|budget|d[eé]pense|prix|kosten|ausgaben|preis/,
  food: /comida|card[aá]pio|bebida|por[cç][aã]o|salgad|nourriture|repas|buffet|boisson|quantit|essen|getr(ae|ä)nk|menge/,
  guests: /convidad|confirma[cç]|invit[eé]|plan.de.table|faire.part|g(ae|ä)st|zusage|sitzplan/,
  wedding: /casamento|noiva|mariage|hochzeit/,
};

/** Pick a topic from slug, keyword and tags. Order matters: most specific first.
 *  Budget outranks wedding on purpose: a "wedding under 10k" or "cost per
 *  guest" post is a budget post that happens to be about a wedding.
 *  `locale` (anything but "en") also matches the topic words of that language. */
export function topicFor({ slug = "", keyword = "", tags = [], locale = "en" } = {}) {
  const hay = [slug, keyword, ...(Array.isArray(tags) ? tags : [])].join(" ").toLowerCase();
  const i18n = locale !== "en";
  if (/budget|cost|expense|money|price|afford|per person/.test(hay) || (i18n && TOPIC_WORDS_I18N.budget.test(hay))) return "budget";
  if (/food|catering|portion|menu|drink|feast/.test(hay) || (i18n && TOPIC_WORDS_I18N.food.test(hay))) return "food";
  if (/guest|rsvp|headcount|seating|no.show|reception/.test(hay) || (i18n && TOPIC_WORDS_I18N.guests.test(hay))) return "guests";
  if (/wedding|marriage/.test(hay) || (i18n && TOPIC_WORDS_I18N.wedding.test(hay))) return "wedding";
  return "general";
}

/** Section headings that are wrap-ups, sources or FAQs — never a mid-article spot. */
const CLOSING = /sources|further reading|wrapping up|bottom line|summary|ready to|putting it together|what's next|frequently asked|\bfaq\b|in short|final thoughts|honest recommendation/i;

/** The same wrap-up headings in the translated languages (only used for their posts). */
const CLOSING_I18N = {
  "pt-br": /fontes|referências|resumo|conclusão|em resumo|perguntas frequentes|pronto para|para terminar/i,
  fr: /sources|références|en résumé|en bref|conclusion|questions fréquentes|pour finir|prêt à/i,
  de: /quellen|weiterlesen|zusammenfassung|fazit|kurz gesagt|häufige fragen|bereit/i,
};
const SOURCES_I18N = {
  "pt-br": /fontes|referências|perguntas frequentes/i,
  fr: /sources|références|questions fréquentes/i,
  de: /quellen|weiterlesen|häufige fragen/i,
};

/**
 * Decide the mid-article CTA for one post.
 *
 * @param {object} p
 * @param {{heading: string, words: number, mentions: number}[]} p.sections
 *   index 0 = intro before the first H2; then one entry per H2 section.
 *   `mentions` = paragraphs in that section that name Event Stories or link
 *   the App Store.
 * @param {number} p.proseMentions "Event Stories" count in the rendered prose
 * @param {object} p.frontmatter
 * @param {string} [p.locale] the post's locale ("en" default)
 * @returns {{mode: "upgrade"|"insert"|"none", section: number, reason: string}}
 */
export function planInlineCta({ sections, proseMentions, frontmatter = {}, locale = "en" }) {
  const closing = (h) => CLOSING.test(h) || Boolean(CLOSING_I18N[locale]?.test(h));
  const sources = (h) => /sources|further reading|frequently asked|\bfaq\b/i.test(h) || Boolean(SOURCES_I18N[locale]?.test(h));
  const fm = frontmatter ?? {};
  if (fm.inlineCta === false || fm.inlineCta === "false") {
    return { mode: "none", section: -1, reason: "disabled in frontmatter" };
  }
  // The last section that is not Sources/FAQ is the closing one; a mention in
  // it is the closing nudge and sits right above the end CTA box anyway.
  const content = sections
    .map((s, i) => ({ ...s, i }))
    .filter((s) => s.i > 0 && !sources(s.heading));
  const lastContent = content.length ? content[content.length - 1].i : -1;
  const eligible = (s) => s.i >= 1 && s.i !== lastContent && !closing(s.heading);

  // 1. Upgrade an existing mid-article mention (no change to the count).
  const withMention = content.find((s) => eligible(s) && s.mentions > 0);
  if (withMention && !fm.inlineCtaAfter) {
    return { mode: "upgrade", section: withMention.i, reason: `upgrades the mention in "${withMention.heading}"` };
  }

  // 2. Insert a card — only if it keeps the body at ≤ 2 mentions.
  if (proseMentions > 1) {
    return {
      mode: "none",
      section: -1,
      reason: fm.inlineCtaAfter
        ? `inlineCtaAfter is set but the body already has ${proseMentions} mentions`
        : `body already has ${proseMentions} mentions, none mid-article`,
    };
  }
  if (fm.inlineCtaAfter) {
    const needle = String(fm.inlineCtaAfter).toLowerCase();
    const hit = content.find((s) => s.heading.toLowerCase().includes(needle));
    if (!hit) return { mode: "none", section: -1, reason: `inlineCtaAfter "${fm.inlineCtaAfter}" matches no H2` };
    return { mode: "insert", section: hit.i, reason: `inserted after "${hit.heading}" (frontmatter)` };
  }
  const total = sections.reduce((n, s) => n + s.words, 0);
  let run = 0;
  let best = null;
  sections.forEach((s, i) => {
    run += s.words;
    const at = run / (total || 1);
    // At least two sections in and past 30% — the reader has had real value
    // before anything asks for their attention — and not in the last 20%.
    if (i < 2 || at < 0.3 || at > 0.8 || !eligible({ ...s, i })) return;
    const d = Math.abs(at - 0.5);
    if (!best || d < best.d) best = { i, d, heading: s.heading };
  });
  if (!best) return { mode: "none", section: -1, reason: "no section between 30% and 80% of the article" };
  return { mode: "insert", section: best.i, reason: `inserted after "${best.heading}"` };
}
