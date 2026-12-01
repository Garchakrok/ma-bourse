// Mini-courbes du jour pour « Mes lignes » (Vercel l'exécute tout seul : /api/jour?tv=EURONEXT:AI,BITSTAMP:BTCEUR)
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

async function jour(sym){
  const r = await fetch("https://query1.finance.yahoo.com/v8/finance/chart/" + encodeURIComponent(sym) + "?interval=5m&range=1d",
    { headers: { "User-Agent": "Mozilla/5.0" } });
  if (!r.ok) return null;
  const j = await r.json(), res = j && j.chart && j.chart.result && j.chart.result[0];
  if (!res) return null;
  const prix = ((res.indicators.quote[0] || {}).close || []).filter(x => x != null);
  if (prix.length < 2) return null;
  const pas = Math.max(1, Math.ceil(prix.length / 60)), p = [];
  for (let i = 0; i < prix.length; i += pas) p.push(+prix[i].toPrecision(6));
  if ((prix.length - 1) % pas) p.push(+prix[prix.length - 1].toPrecision(6));
  const pc = res.meta.chartPreviousClose ?? res.meta.previousClose;
  return { p, pc: pc != null ? +(+pc).toPrecision(6) : null };
}

module.exports = async (req, res) => {
  const liste = String((req.query && req.query.tv) || "").split(",").filter(Boolean).slice(0, 40);
  const out = {};
  await Promise.all(liste.map(async tv => {
    for (const s of candidats(tv)) {
      try { const d = await jour(s); if (d) { out[tv] = d; return; } } catch (e) {}
    }
  }));
  res.setHeader("Cache-Control", "s-maxage=300, stale-while-revalidate=600");
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.status(200).send(JSON.stringify(out));
};
