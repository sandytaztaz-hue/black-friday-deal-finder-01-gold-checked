// Rendering: deal cards, the stats strip, the top-5 savings rail.
import { discountPct, saved, score, verdict, money, money0, storeUrl } from "./scoring.js";
import { CHECKED_LABEL } from "./deals.js";

export function esc(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

export function badgeClass(v) {
  return v.replace(" ", "").toUpperCase();
}

export function historyLine(d) {
  const beat = d.price < d.prev;
  const prevText = beat
    ? `Previous low <b>${money(d.prev)}</b> (${esc(d.prevWhen)}) — this price beats it`
    : `Previous low <b>${money(d.prev)}</b> (${esc(d.prevWhen)}) — no lower price recorded`;
  return `${prevText} &middot; Typical 30-day price <b>${money(d.typical)}</b>`;
}

export function cardHTML(d) {
  const v = verdict(d);
  const s = score(d);
  const p = discountPct(d);
  return `<article class="card${d.low ? " newlow" : ""}">
    <span class="badge ${badgeClass(v)}">${v}</span>
    <h3><a href="#/deal/${d.id}">${esc(d.name)}</a></h3>
    <div class="meta">${esc(d.store)} &middot; ${esc(d.category)}</div>
    <div class="price"><span class="now">${money(d.price)}</span><span class="was">${money(d.was)}</span><span class="pct">${p.toFixed(0)}% off</span></div>
    <div class="save">You save ${money(saved(d))}</div>
    <div class="scorebar"><span>Deal Score</span><span class="bar"><i style="width:${s}%"></i></span><b>${s}/100</b></div>
    <p class="hist">${historyLine(d)}</p>
    <p class="ev"><b>Evidence:</b> ${esc(d.evidence)} <span class="src">(${esc(d.source)})</span></p>
    ${d.note ? `<p class="note">Heads up: ${esc(d.note)}</p>` : ""}
    <div class="buy"><a href="${storeUrl(d)}" target="_blank" rel="noopener">View at ${esc(d.store)} &rarr;</a></div>
    <div class="checked">Checked ${esc(CHECKED_LABEL)}</div>
  </article>`;
}

export function statsHTML(list, all) {
  const lows = all.filter((d) => d.low).length;
  const total = all.reduce((a, d) => a + saved(d), 0);
  const avg = Math.round(all.reduce((a, d) => a + score(d), 0) / all.length);
  const stores = new Set(all.map((d) => d.store)).size;
  return `<section class="stats" aria-label="Ledger totals">
    <div class="stat"><b>${all.length}</b><span>Deals checked</span></div>
    <div class="stat"><b>${stores}</b><span>Stores</span></div>
    <div class="stat"><b>${lows}</b><span>New lows</span></div>
    <div class="stat"><b>${money0(total)}</b><span>Total savings</span></div>
    <div class="stat"><b>${avg}</b><span>Average score</span></div>
    <div class="stat"><b>29 Nov</b><span>Checked 2026</span></div>
  </section>`;
}

export function railHTML(all) {
  const top = [...all].sort((a, b) => saved(b) - saved(a)).slice(0, 5);
  return `<section class="rail"><h3>Biggest dollar savings</h3><ol>${top
    .map((d) => `<li><a href="#/deal/${d.id}">${esc(d.name)}</a> — <b>${money(saved(d))} off</b> at ${esc(d.store)} (${money(d.price)} was ${money(d.was)})</li>`)
    .join("")}</ol></section>`;
}
