// Mini-courbes sur 1 an des cartes « Mes valeurs » (Bourse) et « Mes cryptos » (Crypto), avec une échelle :
// les valeurs à droite, les mois en bas. Couleur verte si la valeur a monté sur l'année, rouge si elle a baissé.
// Les cours viennent de /api/jour?plage=1a (Yahoo Finance via Vercel). Si ça ne répond pas, on garde le widget TradingView.
(function () {
  var SYM = { EUR: "€", USD: "$", GBP: "£", GBp: "p", GBX: "p", CHF: "CHF", JPY: "¥" };
  var MOIS = ["janv.", "févr.", "mars", "avr.", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); };
  function nombre(v, ref) {
    var d = ref >= 1000 ? 0 : ref >= 100 ? 1 : ref >= 1 ? 2 : 4;
    return v.toLocaleString("fr-FR", { minimumFractionDigits: d, maximumFractionDigits: d });
  }
  function court(v, ref) { // étiquettes de l'échelle : 64 k, 1,2 k…
    if (ref >= 10000) return (v / 1000).toLocaleString("fr-FR", { maximumFractionDigits: ref >= 100000 ? 0 : 1 }) + " k";
    return nombre(v, ref);
  }
  function dessiner(zone, d) {
    var W = zone.clientWidth, H = zone.clientHeight; if (W < 60 || H < 60) return;
    var p = d.p, t = d.t || [], n = p.length, der = d.der != null ? d.der : p[n - 1];
    var min = Math.min.apply(null, p), max = Math.max.apply(null, p), ecart = max - min || max * 0.01 || 1;
    var perf = (p[n - 1] / p[0] - 1) * 100, coul = perf >= 0 ? "var(--pos)" : "var(--neg)";
    var dev = SYM[d.dev] || d.dev || "";
    var hautTxt = 26, gauche = 12, droite = 40, bas = 16, haut = hautTxt + 6;
    var lg = W - gauche - droite, hg = H - haut - bas;
    var X = function (i) { return gauche + i / (n - 1) * lg; }, Y = function (v) { return haut + (1 - (v - min) / ecart) * hg; };
    var id = "mc" + Math.random().toString(36).slice(2, 8), s = "";
    s += '<defs><linearGradient id="' + id + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + coul + '" stop-opacity=".22"/><stop offset="1" stop-color="' + coul + '" stop-opacity="0"/></linearGradient></defs>';
    // échelle des valeurs : 3 niveaux (haut, milieu, bas) avec des pointillés
    [max, (max + min) / 2, min].forEach(function (v) {
      var y = Y(v).toFixed(1);
      s += '<line x1="' + gauche + '" x2="' + (W - droite + 4) + '" y1="' + y + '" y2="' + y + '" stroke="var(--border)" stroke-dasharray="2 3"/>';
      s += '<text x="' + (W - 4) + '" y="' + (+y + 3.5) + '" text-anchor="end" class="mc-ax">' + court(v, max) + "</text>";
    });
    // échelle des dates : un repère tous les 3 mois environ
    if (t.length === n) {
      var vus = {}, dernierX = -99;
      for (var i = 0; i < n; i++) {
        var dt = new Date(t[i] * 1000), m = dt.getMonth(), cle = dt.getFullYear() + "-" + m;
        if (vus[cle]) continue; vus[cle] = 1;
        if (i === 0 || m % 3 !== 0) continue;
        var x = X(i); if (x < gauche + 20 || x - dernierX < 40 || x > W - droite - 10) continue; dernierX = x;
        s += '<line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + haut + '" y2="' + (H - bas) + '" stroke="var(--border)" stroke-dasharray="1 4"/>';
        s += '<text x="' + x.toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" class="mc-ax">' + MOIS[m] + (m === 0 ? " " + String(dt.getFullYear()).slice(2) : "") + "</text>";
      }
    }
    var pts = p.map(function (v, i) { return X(i).toFixed(1) + "," + Y(v).toFixed(1); }).join(" ");
    s += '<polygon fill="url(#' + id + ')" points="' + gauche + "," + (H - bas) + " " + pts + " " + (W - droite) + "," + (H - bas) + '"/>';
    s += '<polyline fill="none" stroke="' + coul + '" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round" points="' + pts + '"/>';
    s += '<circle cx="' + X(n - 1).toFixed(1) + '" cy="' + Y(p[n - 1]).toFixed(1) + '" r="2.6" fill="' + coul + '"/>';
    // en haut : dernier cours et variation sur 1 an
    s += '<text x="' + gauche + '" y="17" class="mc-prix">' + esc(nombre(der, der)) + (dev ? " " + esc(dev) : "") + "</text>";
    s += '<text x="' + (W - 4) + '" y="17" text-anchor="end" class="mc-perf" fill="' + coul + '">' + (perf > 0 ? "+" : "") + perf.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " % sur 1 an</text>";
    zone.innerHTML = '<svg class="mini-courbe" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-label="Évolution sur 1 an">' + s + "</svg>";
    // Petite carte (téléphone) : si le prix et la variation se touchent, on raccourcit « sur 1 an », puis on réduit la taille
    try {
      var tp = zone.querySelector(".mc-prix"), tv = zone.querySelector(".mc-perf"), touche = function () { return tp.getComputedTextLength() + 8 > W - 4 - gauche - tv.getComputedTextLength(); };
      if (touche()) tv.textContent = tv.textContent.replace(" sur 1 an", " / 1 an");
      if (touche()) tv.textContent = tv.textContent.replace(" / 1 an", "");
      if (touche()) { tp.style.fontSize = "11.5px"; tv.style.fontSize = "10px"; }
    } catch (e) {}
  }
  function charger(liste, secours) {
    // liste : [{ tv, zone }] ; secours(zone, tv) affiche l'ancien widget si les cours ne viennent pas
    var fait = false, tvs = liste.map(function (x) { return x.tv; });
    function plan_b() { if (fait) return; fait = true; liste.forEach(function (x) { secours(x.zone, x.tv); }); }
    if (!/^https?:$/.test(location.protocol) || !liste.length) { plan_b(); return; }
    var minuterie = setTimeout(plan_b, 8000);
    fetch("/api/jour?plage=1a&tv=" + encodeURIComponent(tvs.join(","))).then(function (r) { if (!r.ok) throw 0; return r.json(); }).then(function (data) {
      if (fait) return; clearTimeout(minuterie); fait = true;
      liste.forEach(function (x) {
        var d = data[x.tv];
        if (!d || !d.p || d.p.length < 2) { secours(x.zone, x.tv); return; }
        x.zone.innerHTML = ""; dessiner(x.zone, d);
        if (window.ResizeObserver) { var l = x.zone.clientWidth; new ResizeObserver(function () { if (Math.abs(x.zone.clientWidth - l) > 4) { l = x.zone.clientWidth; dessiner(x.zone, d); } }).observe(x.zone); }
      });
    }).catch(function () { clearTimeout(minuterie); plan_b(); });
  }
  window.MiniCourbes = { charger: charger, dessiner: dessiner };
})();
