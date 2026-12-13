import { useContext } from "react";
import { ConfigContext } from "../../utils/configContext";
import { LOCALE_META } from "../../i18n/locales.mjs";
import type { Locale } from "../../i18n/locales.mjs";
import { t } from "../../i18n/ui";

interface Props {
  /** `menu`: compact dropdown for the navbar. `inline`: a plain list for the footer. */
  variant: "menu" | "inline";
  /** Wrap the menu in an <li> (desktop navbar list). */
  asListItem?: boolean;
  /** Which edge of the button the menu lines up with (`end` near the right edge of the screen). */
  align?: "start" | "end";
}

const short = (locale: Locale) => locale.split("-")[0]!.toUpperCase();

/**
 * Links to the other languages of the current page, and only those: the list
 * comes from `config.alternates` (src/i18n/translations.mjs), so a page with no
 * translation renders nothing at all.
 *
 * The menu is a native <details>, so it opens with keyboard and without JS.
 * Each link names its language in that language (`lang` + `hreflang`), and the
 * current one is `aria-current="page"`. Umami: `language-switch` with `to`.
 */
function LanguageSwitcher({ variant, asListItem = false, align = "end" }: Props) {
  const { locale = "en", alternates = [] } = useContext(ConfigContext)!;
  if (alternates.length < 2) return null;
  const ui = t(locale);

  const links = alternates.map(({ locale: l, path }) => {
    const meta = LOCALE_META[l];
    const current = l === locale;
    return (
      <li key={l}>
        <a
          href={path}
          hrefLang={meta.hreflang}
          lang={meta.hreflang}
          aria-current={current ? "page" : undefined}
          className={current ? "font-semibold text-primary" : undefined}
          {...(current
            ? {}
            : { "data-umami-event": "language-switch", "data-umami-event-to": l })}
        >
          {meta.label}
        </a>
      </li>
    );
  });

  if (variant === "inline") {
    return (
      <nav aria-label={ui.switcher.navLabel} className="language-switcher">
        <ul className="m-0 flex list-none flex-wrap gap-x-4 gap-y-2 p-0 [&_a:hover]:text-primary">
          {links}
        </ul>
      </nav>
    );
  }

  const menu = (
    <details className={`dropdown ${align === "end" ? "dropdown-end" : ""} language-switcher`}>
      <summary
        className="btn btn-ghost btn-sm gap-1.5 px-2 font-semibold"
        aria-label={`${ui.switcher.label}: ${LOCALE_META[locale].label}`}
      >
        <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6} aria-hidden="true">
          <circle cx="12" cy="12" r="9" />
          <path d="M3 12h18M12 3c2.5 2.5 3.8 5.5 3.8 9s-1.3 6.5-3.8 9c-2.5-2.5-3.8-5.5-3.8-9S9.5 5.5 12 3z" />
        </svg>
        <span aria-hidden="true">{short(locale)}</span>
      </summary>
      <nav aria-label={ui.switcher.navLabel}>
        <ul className="menu dropdown-content z-[60] mt-2 w-52 rounded-box bg-base-100 p-2 shadow-lg ring-1 ring-base-300">
          {links}
        </ul>
      </nav>
    </details>
  );

  return asListItem ? <li>{menu}</li> : menu;
}

export default LanguageSwitcher;
