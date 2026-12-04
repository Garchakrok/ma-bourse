// Mini-courbes (Vercel l'exécute tout seul) :
//   /api/jour?tv=EURONEXT:AI,BITSTAMP:BTCEUR           → la journée (pour « Mes lignes » du portefeuille)
//   /api/jour?plage=1a&tv=EURONEXT:AI,BITSTAMP:BTCEUR  → l'année, avec les dates (pour « Mes valeurs » et « Mes cryptos »)
//   /api/jour?plage=1s ou plage=1m                      → la semaine ou le mois
// Va chercher les cours de la journée chez Yahoo Finance côté serveur, puis renvoie une petite liste de prix par valeur.
const SUFFIXES = {
  EURONEXT: [".PA", ".AS", ".BR", ".LS", ".IR"], XETR: [".DE"], FWB: [".F"], LSE: [".L"], LSIN: [".L"], MIL: [".MI"],
  BME: [".MC"], SIX: [".SW"], NASDAQ: [""], NYSE: [""], AMEX: [""], NYSEARCA: [""], CBOE: [""], OTC: [""],
  OMXSTO: [".ST"], OMXCOP: [".CO"], OMXHEX: [".HE"], OSL: [".OL"], VIE: [".VI"], TSX: [".TO"], TSE: [".T"], HKEX: [".HK"], ASX: [".AX"]
};
const CRYPTO = ["BITSTAMP", "KRAKEN", "COINBASE", "BINANCE", "BITFINEX", "BYBIT", "OKX", "CRYPTO", "CRYPTOCAP"];

function candidats(tv){
  const [place, code] = String(tv).split(":");
  if (!code) return [];
  if (CRYPTO.includes(place)) {
    const m = code.match(/^(.+?)(EUR|USDT|USDC|USD)$/);
    return m ? [m[1] + "-" + (m[2] === "EUR" ? "EUR" : "USD")] : [code + "-EUR"];
  }
  const c = code.replace(/\./g, "-");
  return (SUFFIXES[place] || [".PA", ""]).map(s => c + s);
}

// plage : "1j" (la journée), "1s" (7 jours), "1m" (30 jours), "1a" (1 an)
const REQ = { "1j": "?interval=5m&range=1d", "1a": "?interval=1d&range=1y" };
function requete(plage){
  if (REQ[plage]) return REQ[plage];
  const fin = Math.floor(Date.now() / 1000), jours = plage === "1s" ? 7 : 30;
  return "?interval=" + (plage === "1s" ? "30m" : "60m") + "&period1=" + (fin - jours * 86400) + "&period2=" + fin;
}
async function jour(sym, plage){
  const an = plage !== "1j";
  const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(sym) + requete(plage),
    { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) return null;
  const j = await r.json(), res = j && j.chart && j.chart.result && j.chart.result[0];
  if (!res) return null;
  const brut = (res.indicators.quote[0] || {}).close || [], ts = res.timestamp || [], prix = [], temps = [];
  brut.forEach((x, i) => { if (x != null) { prix.push(x); temps.push(ts[i]); } });
  if (prix.length < 2) return null;
  const pas = Math.max(1, Math.ceil(prix.length / (an ? 90 : 60))), p = [], t = [];
  for (let i = 0; i < prix.length; i += pas) { p.push(+prix[i].toPrecision(6)); t.push(temps[i]); }
  if ((prix.length - 1) % pas) { p.push(+prix[prix.length - 1].toPrecision(6)); t.push(temps[temps.length - 1]); }
  const pc = res.meta.chartPreviousClose ?? res.meta.previousClose;
  const d = { p, pc: pc != null ? +(+pc).toPrecision(6) : null };
  // dates (ou heures), devise et dernier cours : pour les échelles des mini-courbes
  d.t = t; d.dev = res.meta.currency || null; d.der = res.meta.regularMarketPrice != null ? +(+res.meta.regularMarketPrice).toPrecision(6) : null;
  return d;
}

module.exports = async (req, res) => {
  const liste = String((req.query && req.query.tv) || "").split(",").filter(Boolean).slice(0, 40);
  const plage = ["1s", "1m", "1a"].includes(req.query && req.query.plage) ? req.query.plage : "1j";
  const out = {};
  await Promise.all(liste.map(async tv => {
    for (const s of candidats(tv)) {
      try { const d = await jour(s, plage); if (d) { out[tv] = d; return; } } catch (e) {}
    }
  }));
  res.setHeader("Cache-Control", plage === "1a" ? "s-maxage=3600, stale-while-revalidate=7200" : plage === "1j" ? "s-maxage=300, stale-while-revalidate=600" : "s-maxage=900, stale-while-revalidate=1800");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).send(JSON.stringify(out));
};
