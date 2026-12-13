// HTML for the party food calculator result. Used by the calculator's server
// render (static default result) and by its script (live updates), so both
// render the same markup. Only engine output goes in; no user text.
//
// `locale` picks the text and number format (src/utils/tools/portionsLocale.mjs).
// Pass a result from calculateFoodFor(raw, locale) with the same locale.
import { fmtFor, foodText, shoppingListFor, summaryFor } from "../../../utils/tools/portionsLocale.mjs";

export function summaryLine(r, locale = "en") {
  return summaryFor(r, locale);
}

export function renderCourses(r, locale = "en") {
  const T = foodText(locale);
  const fmt = (n) => fmtFor(n, locale);
  const notes = r.notes
    .map((n) => `<p class="mb-4 rounded-box bg-base-200 px-4 py-3 text-sm leading-relaxed">${n}</p>`)
    .join("");
  const groups = r.groups
    .map(
      (g) => `
  <section class="food-group">
    <h3 class="mb-1 font-display text-lg font-bold tracking-tight">${g.title}</h3>
    <dl class="divide-y divide-base-300 border-t border-base-300">
      ${g.items
        .map(
          (it) => `
      <div class="flex items-baseline justify-between gap-4 py-2.5${it.id === "wine" || it.id === "hearty" ? " pl-4 text-base-content/70" : ""}">
        <dt class="min-w-0">
          <span class="block leading-snug">${it.label}</span>
          ${it.note ? `<span class="block text-sm text-base-content/60">${it.note}</span>` : ""}
        </dt>
        <dd class="shrink-0 text-right tabular-nums">
          <span class="font-mono font-bold">${fmt(it.qty)}</span>
          <span class="text-sm text-base-content/70"> ${it.unit}</span>
          ${it.extra ? `<span class="block text-sm text-primary">${T.view.buffer(fmt(it.extra))}</span>` : ""}
        </dd>
      </div>`,
        )
        .join("")}
    </dl>
  </section>`,
    )
    .join("");
  return notes + `<div class="grid gap-7">${groups}</div>`;
}

export function renderShopping(r, locale = "en") {
  const T = foodText(locale);
  const list = shoppingListFor(r, locale);
  if (!list.length) return `<p>${T.view.empty}</p>`;
  return `<div class="grid gap-6 sm:grid-cols-2">${list
    .map(
      (a) => `
  <section>
    <h3 class="mb-2 font-display text-lg font-bold tracking-tight">${a.aisle}</h3>
    <ul class="space-y-1.5">
      ${a.items
        .map(
          (t) =>
            `<li class="flex gap-2.5 leading-snug"><span class="mt-1 inline-block h-3.5 w-3.5 shrink-0 rounded-sm border border-base-content/40" aria-hidden="true"></span><span>${t}</span></li>`,
        )
        .join("")}
    </ul>
  </section>`,
    )
    .join("")}</div>
  <p class="mt-5 text-sm text-base-content/60">${T.view.listFoot}</p>`;
}
