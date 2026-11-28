// Entrypoint: hash routing, list view with search and filters, detail,
// compare, not-a-deal and scoring pages.
import { deals, COMPARE_GROUPS, NOT_A_DEAL, CHECKED_LABEL } from "./deals.js";
import { score, verdict, money } from "./scoring.js";
import { cardHTML, statsHTML, railHTML, esc } from "./render.js";
import { state, applyFilters } from "./filters.js";
import { detailHTML } from "./detail.js";
import { comparePageHTML } from "./compare.js";

const app = document.getElementById("app");

function optionList(values, current) {
  return values.map((v) => `<option${v === current ? " selected" : ""}>${esc(v)}</option>`).join("");
}

function listHTML() {
  const cats = ["All", ...new Set(deals.map((d) => d.category))];
  const stores = ["All", ...new Set(deals.map((d) => d.store))].sort();
  const list = applyFilters(deals);
  return `${statsHTML(list, deals)}
  ${railHTML(deals)}
  <section class="controls" aria-label="Search and filters">
    <input type="search" id="q" placeholder="Search 217 deals — try &quot;AirPods&quot;, &quot;OLED&quot;, &quot;Vitamix&quot;…" value="${esc(state.q)}" aria-label="Search deals">
    <select id="f-cat" aria-label="Category">${optionList(cats, state.category)}</select>
    <select id="f-store" aria-label="Store">${optionList(stores, state.store)}</select>
    <select id="f-verdict" aria-label="Verdict">${optionList(["All", "NEW LOW", "STRONG", "SOLID", "ROUTINE"], state.verdict)}</select>
    <select id="f-disc" aria-label="Minimum discount">
      ${[0, 20, 30, 40, 50].map((n) => `<option value="${n}"${state.minDiscount === n ? " selected" : ""}>${n === 0 ? "Any discount" : n + "% off or more"}</option>`).join("")}
    </select>
    <select id="f-sort" aria-label="Sort">
      ${[["verdict", "Best verdict first"], ["score", "Top scored"], ["saved", "Biggest $ saved"], ["pct", "Biggest % off"], ["low", "Newest lows"]].map(([v, l]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${l}</option>`).join("")}
    </select>
    <div class="chips">
      <button class="chip${state.newLowsOnly ? " on" : ""}" id="chip-lows" type="button">New lows only (${deals.filter((d) => d.low).length})</button>
      <button class="chip" id="chip-clear" type="button">Clear all filters</button>
      <span class="count">${list.length} of ${deals.length} deals &middot; checked ${esc(CHECKED_LABEL)}</span>
    </div>
  </section>
  <div class="grid">${list.map(cardHTML).join("") || "<p>No deals match those filters. Try clearing them.</p>"}</div>`;
}

function notADealHTML() {
  return `<h2>Not a deal — routine sales, not worth chasing</h2>
  <p class="lede">A deal finder that calls everything a bargain is useless. These four are on sale, but the cut is thin, the price was seen before, or another store sells the same thing cheaper. We list them so you do not waste money on them.</p>
  ${NOT_A_DEAL.map((n) => `<section class="warn"><h3>${esc(n.name)}</h3>
    <p><b>${money(n.price)}</b> was ${money(n.was)} at ${esc(n.store)} — ${Math.round((n.was - n.price) / n.was * 100)}% off.</p>
    <p>${esc(n.why)}</p></section>`).join("")}
  <p><a class="back" href="#/">&larr; Back to all deals</a></p>`;
}

function howHTML() {
  return `<h2>How scoring works</h2>
  <section class="how">
    <p>Every deal carries a <b>Deal Score from 0 to 100</b>, computed the same way for all 217 deals — no hand-tuned numbers:</p>
    <p><code>score = 15 + 0.6 &times; discount% + 20 if new low + up to 15 for dollars saved + 8 if the discount is 50% or deeper</code>, capped at 100.</p>
    <p>Verdicts come from the score's ingredients: <b>NEW LOW</b> means the current price beats every price our sources recorded before this sale. <b>STRONG</b> is a cut of 35% or more, or $200 saved. <b>SOLID</b> is a good price of 20% or more. <b>ROUTINE</b> is an ordinary sale — we say so honestly instead of dressing it up.</p>
    <p>Price history on every card shows the previous lowest price and when it was seen, plus the typical 30-day price, with the source that reported it. Where no lower price was recorded, the previous low equals the usual price — and the deal gets no new-low claim.</p>
    <p>Average score across the ledger: <b>${Math.round(deals.reduce((a, d) => a + score(d), 0) / deals.length)}/100</b>. ${deals.filter((d) => d.low).length} of ${deals.length} deals are new lows. Cross-store groups: ${COMPARE_GROUPS.length} products compared across stores.</p>
  </section>
  <p><a class="back" href="#/">&larr; Back to all deals</a></p>`;
}

function render() {
  const hash = location.hash || "#/";
  if (hash === "#/lows") state.newLowsOnly = true;
  if (hash.startsWith("#/deal/")) {
    app.innerHTML = detailHTML(decodeURIComponent(hash.slice(7)));
  } else if (hash === "#/compare") {
    app.innerHTML = comparePageHTML();
  } else if (hash === "#/not-a-deal") {
    app.innerHTML = notADealHTML();
  } else if (hash === "#/how") {
    app.innerHTML = howHTML();
  } else {
    app.innerHTML = listHTML();
    const q = document.getElementById("q");
    q.addEventListener("input", () => { state.q = q.value; render(); const nq = document.getElementById("q"); nq.focus(); nq.setSelectionRange(nq.value.length, nq.value.length); });
    document.getElementById("f-cat").addEventListener("change", (e) => { state.category = e.target.value; render(); });
    document.getElementById("f-store").addEventListener("change", (e) => { state.store = e.target.value; render(); });
    document.getElementById("f-verdict").addEventListener("change", (e) => { state.verdict = e.target.value; render(); });
    document.getElementById("f-disc").addEventListener("change", (e) => { state.minDiscount = Number(e.target.value); render(); });
    document.getElementById("f-sort").addEventListener("change", (e) => { state.sort = e.target.value; render(); });
    document.getElementById("chip-lows").addEventListener("click", () => { state.newLowsOnly = !state.newLowsOnly; render(); });
    document.getElementById("chip-clear").addEventListener("click", () => {
      Object.assign(state, { q: "", category: "All", store: "All", minDiscount: 0, verdict: "All", newLowsOnly: false, sort: "verdict" });
      render();
    });
  }
  window.scrollTo(0, 0);
}

window.addEventListener("hashchange", render);
render();
