// Mini-courbes des cartes « Mes valeurs » (Bourse) et « Mes cryptos » (Crypto), avec une échelle :
// les valeurs à droite, les dates (ou les heures) en bas. Vert si la valeur a monté, rouge si elle a baissé.
// Un bouton en haut à droite de chaque carte choisit la période (1 jour, 1 semaine, 1 mois, 1 an), et la barre
// au-dessus des cartes change toutes les courbes d'un coup. Les choix sont retenus (et suivent le compte Google).
// Les cours viennent de /api/jour (Yahoo Finance via Vercel). Si ça ne répond pas, on garde le widget TradingView.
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
  var PLAGES = { "1j": { lib: "1J", nom: "1 jour", suf: " aujourd'hui", sufc: " / jour" }, "1s": { lib: "1S", nom: "1 semaine", suf: " sur 1 sem.", sufc: " / sem." },
    "1m": { lib: "1M", nom: "1 mois", suf: " sur 1 mois", sufc: " / mois" }, "1a": { lib: "1A", nom: "1 an", suf: " sur 1 an", sufc: " / 1 an" } };
  var ORDRE = ["1j", "1s", "1m", "1a"];
  var JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  function heure(ts) { try { return new Date(ts * 1000).toLocaleString("fr-FR", { hour: "numeric", timeZone: "Europe/Paris" }).replace(/\D/g, "").replace(/^0(?=\d)/, ""); } catch (e) { return String(new Date(ts * 1000).getHours()); } }
  function dessiner(zone, d, plage) {
    var W = zone.clientWidth, H = zone.clientHeight; if (W < 60 || H < 60) return;
    var jour = plage === "1j", p = d.p, t = d.t || [], n = p.length, der = d.der != null ? d.der : p[n - 1];
    var ref = jour && d.pc ? d.pc : p[0]; // la journée se compare à la clôture de la veille
    var vals = jour && d.pc ? p.concat([d.pc]) : p;
    var min = Math.min.apply(null, vals), max = Math.max.apply(null, vals), ecart = max - min || max * 0.01 || 1;
    var perf = ((jour ? der : p[n - 1]) / ref - 1) * 100, coul = perf >= 0 ? "var(--pos)" : "var(--neg)";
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
    // journée : clôture de la veille en pointillés, et les heures en bas
    if (jour && d.pc) { var yp = Y(d.pc).toFixed(1); s += '<line x1="' + gauche + '" x2="' + (W - droite) + '" y1="' + yp + '" y2="' + yp + '" stroke="var(--muted)" stroke-opacity=".6" stroke-dasharray="4 3"/>'; }
    if (jour && t.length === n) {
      var vuH = {}, dX = -99;
      for (var k = 1; k < n; k++) {
        var hh = heure(t[k]); if (vuH[hh] || +hh % 2) continue; vuH[hh] = 1;
        var xh = X(k); if (xh < gauche + 16 || xh - dX < 38 || xh > W - droite - 10) continue; dX = xh;
        s += '<line x1="' + xh.toFixed(1) + '" x2="' + xh.toFixed(1) + '" y1="' + haut + '" y2="' + (H - bas) + '" stroke="var(--border)" stroke-dasharray="1 4"/>';
        s += '<text x="' + xh.toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" class="mc-ax">' + hh + " h</text>";
      }
    }
    // semaine : le jour ; mois : la date
    if ((plage === "1s" || plage === "1m") && t.length === n) {
      var vuJ = {}, dJ = -99;
      for (var q = 1; q < n; q++) {
        var dq = new Date(t[q] * 1000), cj = dq.getFullYear() + "-" + dq.getMonth() + "-" + dq.getDate(); if (vuJ[cj]) continue; vuJ[cj] = 1;
        if (plage === "1m" && dq.getDay() !== 1) continue; // le lundi de chaque semaine
        var xq = X(q); if (xq < gauche + 16 || xq - dJ < 36 || xq > W - droite - 10) continue; dJ = xq;
        s += '<line x1="' + xq.toFixed(1) + '" x2="' + xq.toFixed(1) + '" y1="' + haut + '" y2="' + (H - bas) + '" stroke="var(--border)" stroke-dasharray="1 4"/>';
        s += '<text x="' + xq.toFixed(1) + '" y="' + (H - 3) + '" text-anchor="middle" class="mc-ax">' + (plage === "1s" ? JOURS[dq.getDay()] : dq.getDate() + " " + MOIS[dq.getMonth()]) + "</text>";
      }
    }
    // échelle des dates : un repère tous les 3 mois environ
    if (plage === "1a" && t.length === n) {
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
    s += '<text x="' + (W - 4) + '" y="17" text-anchor="end" class="mc-perf" fill="' + coul + '">' + (perf > 0 ? "+" : "") + perf.toLocaleString("fr-FR", { maximumFractionDigits: 1 }) + " %" + PLAGES[plage].suf + "</text>";
    zone.innerHTML = '<svg class="mini-courbe" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + " " + H + '" aria-label="Évolution sur ' + PLAGES[plage].nom + '">' + s + "</svg>";
    // Petite carte (téléphone) : si le prix et la variation se touchent, on raccourcit « sur 1 an », puis on réduit la taille
    try {
      var tp = zone.querySelector(".mc-prix"), tv = zone.querySelector(".mc-perf"), touche = function () { return tp.getComputedTextLength() + 8 > W - 4 - gauche - tv.getComputedTextLength(); };
      if (touche()) tv.textContent = tv.textContent.replace(PLAGES[plage].suf, PLAGES[plage].sufc);
      if (touche()) tv.textContent = tv.textContent.replace(PLAGES[plage].sufc, "");
      if (touche()) { tp.style.fontSize = "11.5px"; tv.style.fontSize = "10px"; }
    } catch (e) {}
  }
  // Choix retenus : une période pour toutes les courbes (« _tous »), et éventuellement une par valeur
  var CLE = "ma-bourse-plages";
  function lirePlages() { try { var o = JSON.parse(localStorage.getItem(CLE)); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } }
  function ecrirePlages(o) { try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (e) {} }
  function valide(pl) { return ORDRE.indexOf(pl) >= 0 ? pl : null; }
  function plageTous() { return valide(lirePlages()._tous) || "1a"; }
  function plageDe(tv) { var o = lirePlages(); return valide(o[tv]) || valide(o._tous) || "1a"; }
  function garderPlage(tv, pl) { var o = lirePlages(); if (pl === (valide(o._tous) || "1a")) delete o[tv]; else o[tv] = pl; ecrirePlages(o); }
  var DONNEES = { "1j": {}, "1s": {}, "1m": {}, "1a": {} }, ATTENTE = {}, LISTE = [];
  function recuperer(plage, tvs) { // une seule requête par période et par lot de valeurs
    var cle = plage + "|" + tvs.join(",");
    if (!ATTENTE[cle]) ATTENTE[cle] = fetch("/api/jour?" + (plage === "1j" ? "" : "plage=" + plage + "&") + "tv=" + encodeURIComponent(tvs.join(",")))
      .then(function (r) { if (!r.ok) throw 0; return r.json(); })
      .then(function (data) { for (var k in data) DONNEES[plage][k] = data[k]; return data; })
      .catch(function (e) { delete ATTENTE[cle]; throw e; });
    return ATTENTE[cle];
  }
  function stop(el) { ["pointerdown", "mousedown", "touchstart"].forEach(function (ev) { el.addEventListener(ev, function (e) { e.stopPropagation(); }, { passive: true }); }); }
  function fermerMenus(sauf) { LISTE.forEach(function (x) { if (x.bouton && x.bouton !== sauf) x.bouton.classList.remove("ouvert"); }); }
  document.addEventListener("click", function () { fermerMenus(); });
  function bouton(x) { // bouton de période en haut à droite de la carte, qui ouvre un petit menu
    var carte = x.zone.parentNode; if (!carte || carte.querySelector(".mc-plage")) return;
    var b = document.createElement("div"); b.className = "mc-plage";
    b.innerHTML = '<button type="button" class="mc-choix" aria-haspopup="true" title="Changer la période de la courbe"></button><div class="mc-menu" role="menu">'
      + ORDRE.map(function (pl) { return '<button type="button" role="menuitemradio" data-p="' + pl + '">' + PLAGES[pl].nom + "</button>"; }).join("") + "</div>";
    stop(b);
    b.addEventListener("click", function (e) { e.stopPropagation();
      var bt = e.target.closest("button"); if (!bt) return;
      if (bt.classList.contains("mc-choix")) { fermerMenus(b); b.classList.toggle("ouvert"); return; }
      b.classList.remove("ouvert"); if (bt.dataset.p === x.plage) return;
      garderPlage(x.tv, bt.dataset.p); afficher(x, bt.dataset.p); majBarre(); });
    carte.appendChild(b); carte.classList.add("avec-plage"); x.bouton = b;
  }
  function marquer(x) { if (!x.bouton) return; x.bouton.querySelector(".mc-choix").innerHTML = PLAGES[x.plage].lib + ' <span aria-hidden="true">▾</span>';
    x.bouton.querySelectorAll(".mc-menu button").forEach(function (b) { b.classList.toggle("on", b.dataset.p === x.plage); b.setAttribute("aria-checked", b.dataset.p === x.plage); }); }
  function afficher(x, plage) {
    x.plage = plage; marquer(x);
    var d = DONNEES[plage][x.tv];
    if (d) { x.zone.style.opacity = ""; x.zone.innerHTML = ""; dessiner(x.zone, d, plage); return; }
    x.zone.style.opacity = ".45";
    recuperer(plage, [x.tv]).then(function () {
      x.zone.style.opacity = ""; if (x.plage !== plage) return;
      var d2 = DONNEES[plage][x.tv];
      if (d2 && d2.p && d2.p.length > 1) { x.zone.innerHTML = ""; dessiner(x.zone, d2, plage); }
      else { x.zone.innerHTML = '<div class="mc-vide">Courbe sur ' + PLAGES[plage].nom + " indisponible pour le moment</div>"; }
    }).catch(function () { x.zone.style.opacity = ""; });
  }
  // Barre au-dessus des cartes : une période pour toutes les courbes
  var barre = null;
  function majBarre() { if (!barre) return; var toutes = LISTE.length && LISTE.every(function (x) { return x.plage === LISTE[0].plage; }) ? LISTE[0].plage : null;
    barre.querySelectorAll("button").forEach(function (b) { b.classList.toggle("on", b.dataset.p === toutes); }); }
  function construireBarre(liste) {
    var grille = liste[0] && liste[0].zone.closest(".grid"); if (!grille || document.getElementById("plages-tous")) return;
    barre = document.createElement("div"); barre.className = "plages-tous"; barre.id = "plages-tous";
    barre.innerHTML = '<span>Toutes les courbes :</span><div class="seg">' + ORDRE.map(function (pl) { return '<button type="button" data-p="' + pl + '" title="Toutes les courbes sur ' + PLAGES[pl].nom + '">' + PLAGES[pl].nom + "</button>"; }).join("") + "</div>";
    grille.parentNode.insertBefore(barre, grille);
    barre.addEventListener("click", function (e) { var bt = e.target.closest("button"); if (!bt) return;
      var pl = bt.dataset.p, o = lirePlages(); for (var k in o) delete o[k]; if (pl !== "1a") o._tous = pl; ecrirePlages(o);
      var manque = LISTE.filter(function (x) { return !DONNEES[pl][x.tv]; }).map(function (x) { return x.tv; });
      var suite = function () { LISTE.forEach(function (x) { afficher(x, pl); }); majBarre(); };
      if (manque.length) { LISTE.forEach(function (x) { x.zone.style.opacity = ".45"; }); recuperer(pl, manque).then(suite, suite); } else suite(); });
  }
  function charger(liste, secours) {
    // liste : [{ tv, zone }] ; secours(zone, tv) affiche l'ancien widget si les cours ne viennent pas
    var fait = false; LISTE = liste;
    function plan_b() { if (fait) return; fait = true; liste.forEach(function (x) { secours(x.zone, x.tv); }); }
    if (!/^https?:$/.test(location.protocol) || !liste.length) { plan_b(); return; }
    var minuterie = setTimeout(plan_b, 8000);
    liste.forEach(function (x) { x.plage = plageDe(x.tv); });
    var parPlage = {}; liste.forEach(function (x) { (parPlage[x.plage] = parPlage[x.plage] || []).push(x.tv); });
    Promise.all(Object.keys(parPlage).map(function (pl) { return recuperer(pl, parPlage[pl]); })).then(function () {
      if (fait) return; clearTimeout(minuterie); fait = true;
      construireBarre(liste);
      liste.forEach(function (x) {
        var d = DONNEES[x.plage][x.tv];
        if (!d || !d.p || d.p.length < 2) { secours(x.zone, x.tv); return; }
        bouton(x); marquer(x);
        x.zone.innerHTML = ""; dessiner(x.zone, d, x.plage);
        if (window.ResizeObserver) { var l = x.zone.clientWidth; new ResizeObserver(function () { if (Math.abs(x.zone.clientWidth - l) > 4) { l = x.zone.clientWidth; var dd = DONNEES[x.plage][x.tv]; if (dd) dessiner(x.zone, dd, x.plage); } }).observe(x.zone); }
      });
      majBarre();
    }).catch(function () { clearTimeout(minuterie); plan_b(); });
  }
  window.MiniCourbes = { charger: charger, dessiner: dessiner };
})();
