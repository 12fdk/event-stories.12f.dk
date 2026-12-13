// HTML for the party food calculator result. Used by the page frontmatter
// (static default result) and by the page script (live updates), so both
// render the same markup. Only engine output goes in; no user text.
import { fmt, shoppingList, STYLES } from "../../../utils/tools/portions.mjs";

const plural = (n, one, many) => (n === 1 ? one : many);

export function summaryLine(r) {
  const { adults, kids, hours } = r.input;
  const who = [`${adults} ${plural(adults, "adult", "adults")}`];
  if (kids) who.push(`${kids} ${plural(kids, "kid", "kids")}`);
  return `${who.join(" and ")}, ${STYLES[r.input.style].toLowerCase()}, ${hours} ${plural(hours, "hour", "hours")}`;
}

export function renderCourses(r) {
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
          ${it.extra ? `<span class="block text-sm text-primary">+${fmt(it.extra)} buffer</span>` : ""}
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

export function renderShopping(r) {
  const list = shoppingList(r);
  if (!list.length) return `<p>Add guests to see the list.</p>`;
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
  <p class="mt-5 text-sm text-base-content/60">Quantities include the 10% buffer where it applies. Round up to package sizes you can buy.</p>`;
}
