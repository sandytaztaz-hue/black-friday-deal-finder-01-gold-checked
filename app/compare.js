// Cross-store comparison: the same product at two or more stores.
import { deals, COMPARE_GROUPS } from "./deals.js";
import { discountPct, money, saved } from "./scoring.js";
import { esc } from "./render.js";

const byId = new Map(deals.map((d) => [d.id, d]));

export function groupFor(dealId) {
  return COMPARE_GROUPS.find((g) => g.ids.includes(dealId)) || null;
}

export function compareTableHTML(group) {
  const rows = group.ids.map((id) => byId.get(id)).filter(Boolean);
  if (rows.length < 2) return "";
  const best = Math.min(...rows.map((d) => d.price));
  const worst = Math.max(...rows.map((d) => d.price));
  const body = rows
    .map(
      (d) => `<tr class="${d.price === best ? "bestrow" : ""}"><td>${esc(d.store)}</td><td class="${d.price === best ? "best" : ""}">${money(d.price)}${d.price === best ? " ★ best" : ""}</td><td>${money(d.was)}</td><td>${discountPct(d).toFixed(0)}% off</td><td>${money(saved(d))}</td><td><a href="#/deal/${d.id}">Details</a></td></tr>`,
    )
    .join("");
  return `<section class="cmp"><h3>Same product, different stores</h3>
    <p class="lede">${esc(group.name)} — best price <b>${money(best)}</b>. Buying at the cheapest store instead of the dearest saves <b>${money(worst - best)}</b>.</p>
    <table><thead><tr><th>Store</th><th>Sale price</th><th>Usual</th><th>Discount</th><th>You save</th><th></th></tr></thead><tbody>${body}</tbody></table></section>`;
}

export function comparePageHTML() {
  return `<h2>Same product, different stores</h2>
  <p class="lede">Fifteen products where the same item is on sale at two or more stores. The cheapest store is highlighted — the gap between the dearest and the cheapest is money you keep by clicking the right link.</p>
  ${COMPARE_GROUPS.map((g) => compareTableHTML(g)).join("")}
  <p><a class="back" href="#/">&larr; Back to all deals</a></p>`;
}
