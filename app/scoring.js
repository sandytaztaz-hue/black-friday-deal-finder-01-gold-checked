// Deal Score 0-100 and verdict tiers, computed from the two prices and the
// new-low flag. Formula (shown on the site under "How scoring works"):
//   score = 15 + 0.6 x discount% + 20 if new low + up to 15 for dollars saved
//           + 8 if the discount is 50% or deeper, capped at 100.

export function discountPct(d) {
  return ((d.was - d.price) / d.was) * 100;
}

export function saved(d) {
  return +(d.was - d.price).toFixed(2);
}

export function verdict(d) {
  if (d.low) return "NEW LOW";
  const p = discountPct(d);
  const s = saved(d);
  if (p >= 35 || s >= 200) return "STRONG";
  if (p >= 20) return "SOLID";
  return "ROUTINE";
}

export function score(d) {
  const p = discountPct(d);
  const s = saved(d);
  let v = 15 + p * 0.6 + (d.low ? 20 : 0) + Math.min(15, s / 40) + (p >= 50 ? 8 : 0);
  return Math.max(0, Math.min(100, Math.round(v)));
}

export function money(n) {
  return "$" + n.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return "$" + Math.round(n).toLocaleString("en-US");
}

export const STORE_URL = {
  Amazon: (q) => "https://www.amazon.com/s?k=" + encodeURIComponent(q),
  Walmart: (q) => "https://www.walmart.com/search?q=" + encodeURIComponent(q),
  "Best Buy": (q) => "https://www.bestbuy.com/site/searchpage.jsp?st=" + encodeURIComponent(q),
  Target: (q) => "https://www.target.com/s?searchTerm=" + encodeURIComponent(q),
  Samsung: () => "https://www.samsung.com/us/",
  Dyson: () => "https://www.dyson.com/en",
  Sephora: () => "https://www.sephora.com/",
  Ulta: () => "https://www.ulta.com/",
  Peloton: () => "https://www.onepeloton.com/",
  "B&H Photo": (q) => "https://www.bhphotovideo.com/c/search?q=" + encodeURIComponent(q),
  Newegg: (q) => "https://www.newegg.com/p/pl?d=" + encodeURIComponent(q),
  Brooklinen: () => "https://www.brooklinen.com/",
  Away: () => "https://www.awaytravel.com/",
  "Dick's Sporting Goods": (q) => "https://www.dickssportinggoods.com/search/SearchDisplay?searchTerm=" + encodeURIComponent(q),
  Paramount: () => "https://www.paramountplus.com/",
  Ring: () => "https://ring.com/",
  "Disney+": () => "https://www.disneyplus.com/",
};

export function storeUrl(d) {
  const fn = STORE_URL[d.store];
  return fn ? fn(d.name) : "https://www.google.com/search?q=" + encodeURIComponent(d.store + " " + d.name);
}
