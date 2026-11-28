// Deal detail view: full facts table, full price history, cross-store block.
import { deals, CHECKED_LABEL } from "./deals.js";
import { discountPct, saved, score, verdict, money, storeUrl } from "./scoring.js";
import { esc, badgeClass, historyLine } from "./render.js";
import { groupFor, compareTableHTML } from "./compare.js";

export function detailHTML(id) {
  const d = deals.find((x) => x.id === id);
  if (!d) return `<h2>Deal not found</h2><p>No deal with that address. <a href="#/">Back to all deals</a></p>`;
  const v = verdict(d);
  const s = score(d);
  const g = groupFor(id);
  return `<article class="detail">
    <span class="badge ${badgeClass(v)}">${v}</span>
    <h2>${esc(d.name)}</h2>
    <p class="lede">${esc(d.store)} &middot; ${esc(d.category)} &middot; Deal Score <b>${s}/100</b></p>
    <table class="facts">
      <tr><th>Sale price</th><td><b>${money(d.price)}</b></td></tr>
      <tr><th>Usual price</th><td>${money(d.was)}</td></tr>
      <tr><th>Discount</th><td>${discountPct(d).toFixed(1)}% off — you save ${money(saved(d))}</td></tr>
      <tr><th>Store</th><td>${esc(d.store)} — <a href="${storeUrl(d)}" target="_blank" rel="noopener">View at ${esc(d.store)} &rarr;</a></td></tr>
      <tr><th>Verdict</th><td><b>${v}</b> — ${v === "NEW LOW" ? "the lowest price our sources have ever recorded for this product." : v === "STRONG" ? "a genuinely deep cut on a current product." : v === "SOLID" ? "a good price, not a record." : "an ordinary sale — say so honestly, and do not chase it."}</td></tr>
      <tr><th>Price history</th><td>${historyLine(d)}</td></tr>
      <tr><th>History source</th><td>${esc(d.source)} — ${esc(d.evidence)}</td></tr>
      ${d.note ? `<tr><th>Heads up</th><td>${esc(d.note)}</td></tr>` : ""}
      <tr><th>Checked</th><td>${esc(CHECKED_LABEL)} — prices move and stock runs out; check the store link before you buy.</td></tr>
    </table>
    <p><a class="buy" href="${storeUrl(d)}" target="_blank" rel="noopener" style="display:inline-block;background:var(--gold);color:#111;font-weight:800;text-decoration:none;border-radius:8px;padding:9px 16px;">View at ${esc(d.store)} &rarr;</a></p>
    ${g ? compareTableHTML(g) : ""}
    <p><a class="back" href="#/">&larr; Back to all deals</a></p>
  </article>`;
}
