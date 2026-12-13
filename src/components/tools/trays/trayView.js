// HTML for the catering tray calculator. Shared by the page frontmatter
// (static default) and the page script (live updates). Only engine data and
// numbers go in; no free text from the user.
import { DISHES, halfTrayServes } from "../../../utils/tools/portions.mjs";

const plural = (n, one, many) => (n === 1 ? one : many);

/** One editable dish row. `service` sets the placeholder (the default serving count). */
export function renderDishRow(dish, i, service) {
  const options = Object.entries(DISHES)
    .map(([k, d]) => `<option value="${k}"${k === dish.type ? " selected" : ""}>${d.label}</option>`)
    .join("");
  const def = DISHES[dish.type];
  const roles = ["main", "side"]
    .map(
      (r) =>
        `<option value="${r}"${r === dish.role ? " selected" : ""}${def[r] ? "" : " disabled"}>${r === "main" ? "Main" : "Side"}</option>`,
    )
    .join("");
  const placeholder = halfTrayServes(dish.type, dish.role, service);
  return `
  <li class="dish-row rounded-box border border-base-300 bg-base-100 p-3" data-row="${i}">
    <div class="mb-1.5 flex items-center justify-between gap-2">
      <span class="text-xs font-semibold" id="dish-${i}-label">Dish ${i + 1}</span>
      <button type="button" class="btn btn-ghost btn-xs -mr-1 text-base-content/70 underline" data-remove="${i}" data-umami-event="tool-action" data-umami-event-tool="catering-tray-calculator" data-umami-event-action="remove-dish" aria-label="Remove dish ${i + 1}">Remove</button>
    </div>
    <div class="grid grid-cols-2 gap-2 sm:grid-cols-[minmax(0,1fr)_6rem_7.5rem] sm:items-end">
      <select name="type" aria-labelledby="dish-${i}-label" class="select select-bordered sm:select-sm col-span-2 w-full sm:col-span-1">${options}</select>
      <label class="form-control">
        <span class="label-text mb-1 text-xs text-base-content/70">Role</span>
        <select name="role" class="select select-bordered sm:select-sm w-full" aria-label="Role">${roles}</select>
      </label>
      <label class="form-control">
        <span class="label-text mb-1 text-xs text-base-content/70">Half tray serves</span>
        <input name="custom" type="number" inputmode="numeric" min="0" max="200" placeholder="${placeholder}" value="${dish.custom > 0 ? dish.custom : ""}" class="input input-bordered w-full sm:input-sm" aria-label="Your caterer's half tray serves (leave empty for ${placeholder})" />
      </label>
    </div>
  </li>`;
}

export function renderDishRows(dishes, service) {
  return dishes.map((d, i) => renderDishRow(d, i, service)).join("");
}

export function renderTrayResult(r) {
  if (!r.rows.length) {
    return `<p class="leading-relaxed">Add a dish to see how many trays to order.</p>`;
  }
  const rows = r.rows
    .map(
      (row) => `
      <tr>
        <th scope="row" class="font-normal">
          <span class="block font-semibold leading-snug">${row.label}</span>
          <span class="block text-xs text-base-content/60">${row.role === "main" ? "Main" : "Side"}, ${row.servings} ${plural(row.servings, "serving", "servings")}, ${row.serves} per half tray${row.custom ? " (your caterer)" : ""}</span>
        </th>
        <td class="text-right"><span class="font-mono text-lg font-bold">${row.halfTrays}</span></td>
        <td class="whitespace-nowrap text-right text-sm">${row.mix}</td>
      </tr>`,
    )
    .join("");
  return `
  <div class="overflow-x-auto">
    <table class="table table-sm tabular-nums">
      <thead>
        <tr class="text-base-content/70">
          <th scope="col">Dish</th>
          <th scope="col" class="text-right">Half trays</th>
          <th scope="col" class="text-right">Or as full</th>
        </tr>
      </thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr class="text-base text-base-content">
          <th scope="row">Total half trays</th>
          <td class="text-right"><span class="font-mono text-lg font-bold">${r.totalHalf}</span></td>
          <td></td>
        </tr>
      </tfoot>
    </table>
  </div>`;
}

export function traySummary(r) {
  const { guests, kids, service } = r.input;
  const who = `${guests} ${plural(guests, "adult", "adults")}${kids ? ` and ${kids} ${plural(kids, "kid", "kids")}` : ""}`;
  const mains = r.mainCount > 1 ? `, ${r.mainCount} mains share the plates` : "";
  return `${who}, ${service === "plated" ? "plated" : "buffet"}${mains}`;
}
