// Filtering and sorting state for the deal list.
import { discountPct, saved, score, verdict } from "./scoring.js";

export const state = {
  q: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  verdict: "All",
  newLowsOnly: false,
  sort: "verdict",
};

const VERDICT_RANK = { "NEW LOW": 0, STRONG: 1, SOLID: 2, ROUTINE: 3 };

export function applyFilters(all) {
  const q = state.q.trim().toLowerCase();
  let list = all.filter((d) => {
    if (state.category !== "All" && d.category !== state.category) return false;
    if (state.store !== "All" && d.store !== state.store) return false;
    if (state.verdict !== "All" && verdict(d) !== state.verdict) return false;
    if (state.newLowsOnly && !d.low) return false;
    if (discountPct(d) < state.minDiscount) return false;
    if (q && !(d.name + " " + d.store + " " + d.category).toLowerCase().includes(q)) return false;
    return true;
  });
  const by = {
    verdict: (a, b) => VERDICT_RANK[verdict(a)] - VERDICT_RANK[verdict(b)] || score(b) - score(a),
    score: (a, b) => score(b) - score(a),
    saved: (a, b) => saved(b) - saved(a),
    pct: (a, b) => discountPct(b) - discountPct(a),
    low: (a, b) => (b.low - a.low) || score(b) - score(a),
  };
  list = [...list].sort(by[state.sort] || by.verdict);
  return list;
}
