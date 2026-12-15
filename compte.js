// Apparence : un thème par page (accueil, bourse, crypto, portefeuille, macro, simulateur), appliqué avant l'affichage.
// Tout est rangé dans « ma-bourse-apparence » (sauvegardé avec le compte Google) : {"themes":{"accueil":"clair",...},"cahier":"1"}
(function () {
  var THEMES = [["clair", "Clair", "linear-gradient(135deg,#fcfbf8 50%,#b45309 50%)"], ["doux", "Doux", "linear-gradient(135deg,#eef5f1 50%,#0e7a60 50%)"],
    ["ocean", "Océan", "linear-gradient(135deg,#06111f 50%,#2dd4bf 50%)"], ["terminal", "Terminal", "linear-gradient(135deg,#0a0a0b 50%,#f5a524 50%)"],
    ["neon", "Néon", "linear-gradient(135deg,#07040f 40%,#ff2bd6 40%,#ff2bd6 70%,#00e5ff 70%)"], ["vert", "Vert", "linear-gradient(135deg,#010603 50%,#39ff88 50%)"],
    ["noel", "Noël", "linear-gradient(135deg,#0a1630 45%,#d62839 45%,#d62839 70%,#ffffff 70%)"]];
  var FONDS = { terminal: "#111113", neon: "#0f0a1c", clair: "#fcfbf8", doux: "#ffffff", ocean: "#0b1a2e", vert: "#03100a", noel: "#102044" };
  var valide = function (t) { return /^(doux|terminal|neon|clair|ocean|vert|noel)$/.test(t || ""); };
  var chemin = location.pathname.toLowerCase();
  var nomFichier = (chemin.split("/").pop() || "index.html").replace(".html", "") || "index";
  var page = /\/(cours|resume)\//.test(chemin) ? "cours" : nomFichier === "index" ? "accueil" : /^(simulateur-|tableau-mensualites|flat-tax)/.test(nomFichier) ? "simulateur" : nomFichier;
  var AVEC_CHOIX = ["accueil", "bourse", "crypto", "portefeuille", "macro", "simulateur", "personnaliser", "cours", "classement", "forum"];
  function lireApp() {
    var a = null; try { a = JSON.parse(localStorage.getItem("ma-bourse-apparence")); } catch (e) {}
    if (!a || typeof a !== "object") a = {};
    if (!a.themes || typeof a.themes !== "object") a.themes = {};
    return a;
  }
  function ancien() { var t = null; try { t = localStorage.getItem("ma-bourse-theme"); } catch (e) {} return valide(t) ? t : null; }
  function themeDe(p) {
    var a = lireApp(), t = a.themes[p];
    if (!valide(t) && (p === "cours" || p === "mentions-legales" || p === "confidentialite")) t = a.themes.accueil; // les cours et les pages légales suivent l'accueil
    if (!valide(t)) t = ancien() || "doux"; // première visite : thème Doux sur toutes les pages
    return t;
  }
  function ecrireApp(a) { try { localStorage.setItem("ma-bourse-apparence", JSON.stringify(a)); } catch (e) {} }
  var t = themeDe(page), EST_NOEL = t === "noel";
  document.documentElement.setAttribute("data-theme", t);
  window.TV_THEME = (t === "clair" || t === "doux") ? "light" : "dark";
  window.TV_FOND = FONDS[t];
  // Fond cahier : un réglage par page (cahierPages), sinon l'ancien réglage commun, sinon activé
  function cahierDe(p) { var a = lireApp(), c = a.cahierPages && a.cahierPages[p]; if (c == null) c = a.cahier; if (c == null) { try { c = localStorage.getItem("ma-bourse-cahier"); } catch (e) {} } return (c || "0") === "1"; } // première visite : sans le fond cahier
  if (page !== "accueil" && page !== "cours") document.documentElement.classList.toggle("cahier", cahierDe(page));

  window.MPB_APPARENCE = {
    page: page, themes: THEMES, theme: function (p) { return themeDe(p || page); },
    choisir: function (nouveau, p) {
      if (!valide(nouveau)) return; var a = lireApp(); a.themes[p || page] = nouveau; ecrireApp(a);
    },
    cahier: function (p) { return cahierDe(p || page); },
    choisirCahier: function (on, p) { var a = lireApp(); a.cahierPages = a.cahierPages || {}; a.cahierPages[p || page] = on ? "1" : "0"; ecrireApp(a); },
    // Blocs affichés ou masqués, page par page (ex. accueil : resume, mot, cartes, google)
    bloc: function (p, nom) { var a = lireApp(); return !(a.blocs && a.blocs[p] && a.blocs[p][nom] === false); },
    choisirBloc: function (p, nom, on) { var a = lireApp(); a.blocs = a.blocs || {}; a.blocs[p] = a.blocs[p] || {}; a.blocs[p][nom] = !!on; ecrireApp(a); },
    // Style de la page (portefeuille : « moderne », mélange avec l'accueil, ou « terminal », l'ancien)
    style: function (p) { var a = lireApp(); return (a.styles && a.styles[p]) || "moderne"; },
    choisirStyle: function (p, s) { var a = lireApp(); a.styles = a.styles || {}; a.styles[p] = s; ecrireApp(a); },
    reinitialiser: function (p) { var a = lireApp(); delete a.themes[p]; if (a.blocs) delete a.blocs[p]; if (a.styles) delete a.styles[p]; if (a.cahierPages) delete a.cahierPages[p]; ecrireApp(a); }
  };

  // Petit bouton « Thème » dans la barre du haut des pages Bourse, Crypto, Portefeuille, Macro et Simulateur
  function bouton() {
    if (page === "accueil" || AVEC_CHOIX.indexOf(page) < 0 || document.querySelector(".choix-theme")) return;
    // Les boutons « Thème » et « Personnaliser » sont posés dans la page, en haut à droite (pas dans la barre du haut)
    var main = document.querySelector("main"); if (!main) return;
    var hote = main.querySelector(".colonne") || main;
    var barre = document.createElement("div"); barre.className = "outils-page";
    hote.insertBefore(barre, hote.firstChild);
    var actuel = THEMES.filter(function (x) { return x[0] === t; })[0] || THEMES[0];
    var z = document.createElement("div"); z.className = "choix-theme";
    z.innerHTML = '<button type="button" aria-haspopup="true" aria-expanded="false" title="Thème de cette page"><span class="rond" style="background:' + actuel[2] + '"></span><span class="nom">Thème</span></button>' +
      '<div class="pop" role="dialog" aria-label="Thème de cette page"><b>Thème de cette page</b><div class="liste-t" role="radiogroup">' +
      THEMES.map(function (x) { return '<button type="button" role="radio" aria-checked="' + (x[0] === t) + '" data-t="' + x[0] + '"' + (x[0] === t ? ' class="on"' : "") + '><span class="rond" style="background:' + x[2] + '"></span>' + x[1] + "</button>"; }).join("") +
      "</div><small>Chaque page garde son propre thème. Connecté avec Google, il vous suit sur tous vos écrans.</small>" +
      (page === "personnaliser" ? "" : '<a class="tous" href="' + (page === "cours" ? "../" : "") + 'personnaliser.html#' + page + '">Tous les réglages →</a>') + "</div>";
    barre.appendChild(z);
    if (page !== "personnaliser") { var lien = document.createElement("a"); lien.className = "btn-perso"; lien.href = (page === "cours" ? "../" : "") + "personnaliser.html#" + page;
      lien.innerHTML = '<span aria-hidden="true">✎</span> Personnaliser'; lien.title = "Tous les réglages de cette page"; barre.appendChild(lien); }
    var b = z.querySelector("button");
    b.onclick = function (e) { e.stopPropagation(); var o = z.classList.toggle("ouvert"); b.setAttribute("aria-expanded", o); };
    // Interrupteur « Cahier » visible à côté du bouton Thème : fond cahier de CETTE page
    var bc = document.createElement("button"); bc.type = "button"; bc.className = "cahier-opt"; bc.setAttribute("role", "switch");
    bc.setAttribute("aria-checked", document.documentElement.classList.contains("cahier")); bc.title = "Fond cahier sur cette page";
    bc.innerHTML = '<span class="interr" aria-hidden="true"><i></i></span>Cahier';
    bc.onclick = function () { var on = !document.documentElement.classList.contains("cahier");
      document.documentElement.classList.toggle("cahier", on); bc.setAttribute("aria-checked", on); window.MPB_APPARENCE.choisirCahier(on); };
    barre.insertBefore(bc, z);
    z.querySelectorAll(".pop .liste-t button").forEach(function (x) { x.onclick = function () {
      if (x.dataset.t === t) { z.classList.remove("ouvert"); return; }
      window.MPB_APPARENCE.choisir(x.dataset.t); location.reload(); }; });
    document.addEventListener("click", function (e) { if (!z.contains(e.target)) { z.classList.remove("ouvert"); b.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") z.classList.remove("ouvert"); });
  }
  window.MPB_APPARENCE.bouton = bouton;

  // Petits dessins au crayon (visibles seulement en mode cahier) : un petit à côté des titres, un plus grand dans les coins vides
  var S = function (w, h, r, corps, cls) { return '<svg class="' + (cls || "griffon-t") + '" aria-hidden="true" viewBox="0 0 ' + w + " " + h + '" width="' + w + '" height="' + h + '" style="--r:' + r + 'deg">' + corps + "</svg>"; };
  var PETITS = [
    S(70, 30, -4, '<path d="M4 24 C18 6 34 26 48 12 L62 6"/><path d="M54 4 L63 6 L59 14"/>'),
    S(56, 30, -2, '<path d="M4 26 L52 26"/><rect x="8" y="16" width="8" height="10"/><rect x="22" y="9" width="8" height="17"/><rect x="36" y="4" width="8" height="22"/>'),
    S(72, 34, 4, '<text x="4" y="25" font-size="24">€ $</text><g transform="translate(36.5 -0.5) scale(.875)"><circle cx="20" cy="20" r="16"/><g transform="rotate(12 20 20)"><path d="M15 10 V30 M13 10 H22 C26.5 10 26.5 19.6 22 19.6 H15 M15 19.6 H23 C28.2 19.6 28.2 30 23 30 H13 M17.5 7 V10 M21 7 V10 M17.5 30 V33 M21 30 V33"/></g></g>'), // euro, dollar et un petit bitcoin dessiné
    S(40, 30, 6, '<path d="M20 4 L24 13 L34 14 L26 20 L29 29 L20 24 L11 29 L14 20 L6 14 L16 13 Z"/>'),
    S(80, 30, -3, '<text x="4" y="23" font-size="22">à suivre !</text>'),
    S(46, 30, 3, '<circle cx="16" cy="15" r="11"/><path d="M16 4 L16 15 L26 20"/><path d="M34 8 L42 8 M38 4 L38 12"/>')
  ];
  var GRANDS = [
    // Tirelire
    S(200, 80, -4, '<path d="M30 46 C30 26 52 18 76 20 C98 22 112 34 112 48 C112 60 104 66 98 68 L96 76 L86 76 L84 70 L56 70 L54 76 L44 76 L42 68 C34 64 30 56 30 46 Z"/><path d="M60 22 L66 10 L74 20"/><circle cx="96" cy="38" r="2"/><path d="M112 46 L120 44 L120 52 L112 52"/><path d="M64 28 L84 28"/><circle cx="74" cy="8" r="6"/><text x="70" y="11" font-size="9" stroke="none">€</text><text x="122" y="30" font-size="20">épargne</text>', "griffon-coin"),
    // Chandeliers
    S(200, 80, 3, '<path d="M8 72 L142 72"/><path d="M24 20 L24 60"/><rect x="18" y="30" width="12" height="20"/><path d="M50 26 L50 66"/><rect x="44" y="36" width="12" height="22"/><path d="M76 10 L76 50"/><rect x="70" y="16" width="12" height="26"/><path d="M102 4 L102 40"/><rect x="96" y="8" width="12" height="20"/><text x="114" y="22" font-size="18">↗</text>', "griffon-coin"),
    // Pile de pièces
    S(200, 80, -2, '<ellipse cx="50" cy="66" rx="26" ry="8"/><path d="M24 66 L24 58 M76 66 L76 58"/><ellipse cx="50" cy="58" rx="26" ry="8"/><path d="M24 58 L24 50 M76 58 L76 50"/><ellipse cx="50" cy="50" rx="26" ry="8"/><path d="M24 50 L24 42 M76 50 L76 42"/><ellipse cx="50" cy="42" rx="26" ry="8"/><text x="45" y="47" font-size="14">€</text><text x="88" y="40" font-size="22">intérêts</text><text x="92" y="62" font-size="22">composés</text>', "griffon-coin"),
    // Camembert
    S(200, 80, 4, '<circle cx="42" cy="42" r="30"/><path d="M42 12 L42 42 L68 56"/><path d="M42 42 L16 58"/><text x="82" y="34" font-size="20">ne pas tout</text><text x="82" y="58" font-size="20">miser au même</text><text x="96" y="78" font-size="20">endroit</text>', "griffon-coin"),
    // Formule
    S(200, 80, -3, '<text x="6" y="34" font-size="24">PER = cours / BPA</text><path d="M8 44 C40 52 90 38 140 46"/><text x="30" y="72" font-size="20">r = 3 % / an</text>', "griffon-coin"),
    // Loupe sur une courbe
    S(200, 80, 2, '<path d="M6 66 L26 54 L40 60 L60 36 L76 44 L96 20"/><circle cx="104" cy="34" r="20"/><path d="M118 48 L134 66"/><text x="94" y="40" font-size="14">?</text>', "griffon-coin"),
    // Billet
    S(200, 80, -5, '<rect x="10" y="16" width="110" height="52" rx="6"/><rect x="16" y="22" width="98" height="40" rx="3"/><circle cx="65" cy="42" r="13"/><text x="59" y="49" font-size="20">€</text><text x="22" y="38" font-size="12">100</text><text x="94" y="58" font-size="12">100</text>', "griffon-coin"),
    // Inflation
    S(200, 80, 3, '<text x="4" y="30" font-size="22">inflation ↑</text><text x="4" y="60" font-size="22">pouvoir d\'achat ↓</text><path d="M118 10 C130 20 130 40 118 50"/>', "griffon-coin")
  ];
  // Thème Noël : les petits dessins deviennent des sapins, flocons, cadeaux…
  var PETITS_NOEL = [
    S(40, 34, -4, '<path d="M20 3 L30 15 L25 15 L33 25 L7 25 L15 15 L10 15 Z"/><path d="M20 25 L20 31"/>'),
    S(40, 34, 5, '<path d="M20 3 V31 M8 10 L32 24 M8 24 L32 10"/><path d="M16 5 L20 9 L24 5 M16 29 L20 25 L24 29"/>'),
    S(44, 34, -3, '<rect x="6" y="13" width="32" height="18" rx="2"/><path d="M22 13 V31 M6 21 H38"/><path d="M22 13 C14 4 10 12 22 13 C34 4 30 12 22 13"/>'),
    S(40, 30, 6, '<path d="M20 4 L24 13 L34 14 L26 20 L29 29 L20 24 L11 29 L14 20 L6 14 L16 13 Z"/>'),
    S(96, 30, -3, '<text x="4" y="23" font-size="22">ho ho ho !</text>'),
    S(36, 36, 3, '<circle cx="18" cy="21" r="12"/><path d="M15 9 L21 9 L21 5 L15 5 Z M18 5 C18 1 24 1 24 4"/><path d="M11 19 C15 15 21 15 25 19"/>')
  ];
  // Le petit chiffre du portefeuille : la vraie variation du jour, mise à jour avec les cours
  function majChiffre() {
    var g = document.getElementById("griffon-jour"), src = document.getElementById("t-jourp"); if (!g || !src) return;
    var v = (src.textContent || "").trim(), txt = g.querySelector("text");
    txt.textContent = v ? v + " auj." : "… auj.";
    g.style.color = /^-|^−/.test(v) ? "var(--neg)" : /^\+/.test(v) ? "var(--pos)" : "";
  }
  function griffons() {
    if (page === "accueil" || page === "cours" || page === "mentions-legales" || page === "confidentialite") return;
    var h = document.querySelectorAll("main .tete h2"), k = 0;
    Array.prototype.forEach.call(h, function (x) {
      if (x.id === "titre-detail" || x.querySelector(".griffon-t") || k >= 6) return;
      var html = (function (L) { return L[k % L.length]; })(EST_NOEL ? PETITS_NOEL : PETITS);
      if (page === "portefeuille" && k === 1) html = '<svg class="griffon-t" id="griffon-jour" aria-hidden="true" viewBox="0 0 120 30" width="120" height="30" style="--r:3deg"><text x="4" y="23" font-size="24">… auj.</text></svg>';
      x.insertAdjacentHTML("beforeend", html); k++;
    });
    // Grands dessins dans les en-têtes de section qui n'ont rien à droite
    var t = document.querySelectorAll("main .tete"), n = 0, depart = ["bourse", "crypto", "portefeuille", "macro", "simulateur", "personnaliser", "forum", "classement"].indexOf(page) * 3;
    Array.prototype.forEach.call(t, function (x) {
      if (x.children.length !== 1 || x.querySelector("button, input, select, a, .griffon-coin") || x.querySelector("#titre-detail")) return;
      return; // remplacés par les grands schémas derrière les cartes
    });
    majChiffre();
  }
  window.MPB_APPARENCE.majChiffre = majChiffre;

  // Grands schémas d'économie au crayon, glissés DERRIÈRE les cartes (on ne les voit qu'en partie, entre les blocs)
  var F = function (titre, corps) { return '<svg viewBox="0 0 380 270" width="380" height="270" aria-hidden="true">' + corps + '<text x="190" y="262" font-size="22" text-anchor="middle">' + titre + "</text></svg>"; };
  var AXES = function (x, y) { return '<path d="M40 20 L40 220 L360 220"/><path d="M34 30 L40 20 L46 30 M350 214 L360 220 L350 226"/><text x="8" y="22" font-size="20">' + y + '</text><text x="318" y="246" font-size="20">' + x + "</text>"; };
  var SCHEMAS = [
    F("courbe de Phillips", AXES("u", "π") + '<path d="M70 40 C90 150 160 190 340 200"/><circle cx="120" cy="140" r="4"/><path d="M120 140 L120 220 M40 140 L120 140" stroke-dasharray="5 6"/><text x="128" y="134" font-size="18">court terme</text><path d="M250 30 L250 210" stroke-dasharray="2 8"/><text x="256" y="48" font-size="18">NAIRU</text>'),
    F("règle de Taylor", '<text x="12" y="60" font-size="26">i = r* + π + ½(π − π*) + ½(y − y*)</text><path d="M14 74 C120 84 250 66 370 78"/>' + '<path d="M40 110 L40 220 L360 220"/><path d="M50 200 C110 180 150 120 210 140 S300 120 350 100"/><path d="M50 210 C110 190 150 150 210 160 S300 140 350 130" stroke-dasharray="6 6"/><text x="300" y="96" font-size="18">taux BCE</text><text x="292" y="160" font-size="18">Taylor</text>'),
    F("IS – LM", AXES("Y", "r") + '<path d="M70 50 C140 120 220 170 340 200"/><path d="M70 200 C160 180 250 120 340 50"/><text x="330" y="192" font-size="20">IS</text><text x="330" y="44" font-size="20">LM</text><path d="M204 136 L204 220 M40 136 L204 136" stroke-dasharray="5 6"/><text x="196" y="242" font-size="18">Y*</text><text x="12" y="142" font-size="18">r*</text>'),
    F("offre et demande", AXES("Q", "P") + '<path d="M70 50 L330 200"/><path d="M70 200 L330 50"/><text x="334" y="206" font-size="20">D</text><text x="334" y="50" font-size="20">O</text><circle cx="200" cy="125" r="4"/><path d="M200 125 L200 220 M40 125 L200 125" stroke-dasharray="5 6"/><text x="12" y="130" font-size="18">P*</text><text x="192" y="242" font-size="18">Q*</text>'),
    F("courbe de Laffer", AXES("t", "recettes") + '<path d="M40 220 C110 20 250 20 350 220"/><path d="M195 70 L195 220" stroke-dasharray="5 6"/><text x="186" y="242" font-size="18">t*</text><text x="70" y="60" font-size="18">trop d\'impôt</text><text x="80" y="80" font-size="18">tue l\'impôt</text>'),
    F("courbe des taux", AXES("maturité", "taux") + '<path d="M60 170 C120 110 220 90 340 80"/><path d="M60 90 C120 120 220 140 340 150" stroke-dasharray="6 6"/><text x="56" y="242" font-size="16">2 a</text><text x="190" y="242" font-size="16">10 a</text><text x="320" y="242" font-size="16">30 a</text><text x="250" y="70" font-size="18">normale</text><text x="250" y="172" font-size="18">inversée !</text>'),
    F("frontière efficiente", AXES("σ", "E(r)") + '<path d="M150 210 C90 170 90 110 140 80 C200 50 270 40 350 34"/><path d="M40 170 L350 40"/><circle cx="210" cy="96" r="4"/><text x="218" y="118" font-size="18">portefeuille tangent</text><circle cx="250" cy="150" r="3"/><circle cx="290" cy="120" r="3"/><circle cx="220" cy="170" r="3"/><text x="44" y="164" font-size="16">r<tspan font-size="12" dy="4">f</tspan></text>'),
    F("cycle économique", '<path d="M20 220 L370 220"/><path d="M20 160 C60 100 90 60 130 60 C170 60 200 200 240 200 C280 200 320 70 370 60"/><path d="M20 190 L370 90" stroke-dasharray="4 8"/><text x="112" y="48" font-size="18">pic</text><text x="222" y="214" font-size="18">creux</text><text x="40" y="96" font-size="18">expansion</text><text x="150" y="150" font-size="18">récession</text><text x="290" y="120" font-size="16">tendance</text>'),
    F("Black-Scholes", '<text x="14" y="70" font-size="26">C = S·N(d₁) − K·e<tspan dy="-10" font-size="16">−rT</tspan><tspan dy="10">·N(d₂)</tspan></text><text x="14" y="120" font-size="22">d₁ = [ln(S/K) + (r + σ²/2)T] / σ√T</text><path d="M60 220 C120 220 150 150 190 150 C230 150 260 220 320 220"/><path d="M190 150 L190 220" stroke-dasharray="4 6"/>'),
    F("intérêts composés", AXES("t", "€") + '<path d="M40 200 C160 196 260 150 350 30"/><path d="M40 200 L350 150" stroke-dasharray="6 6"/><text x="16" y="60" font-size="22">C·(1 + r)ⁿ</text><text x="280" y="140" font-size="16">simples</text>')
  ];
  var SCHEMAS_NOEL = [
    F("joyeux Noël !", '<path d="M190 18 L196 32 L211 33 L199 42 L203 57 L190 49 L177 57 L181 42 L169 33 L184 32 Z"/><path d="M190 60 L240 112 L218 112 L270 166 L242 166 L300 222 L80 222 L138 166 L110 166 L162 112 L140 112 Z"/><path d="M176 222 L176 244 L204 244 L204 222"/><path d="M150 104 C175 122 210 118 232 104 M128 158 C170 180 220 176 254 158" stroke-dasharray="3 7"/><circle cx="168" cy="134" r="6"/><circle cx="222" cy="140" r="6"/><circle cx="150" cy="196" r="6"/><circle cx="246" cy="200" r="6"/><circle cx="198" cy="182" r="6"/>'),
    F("le sapin des marchés", '<path d="M30 226 L350 226"/><path d="M190 22 L190 54"/><rect x="182" y="30" width="16" height="18"/><path d="M160 60 L160 100 M220 60 L220 100"/><rect x="152" y="68" width="16" height="22"/><rect x="212" y="66" width="16" height="24"/><path d="M128 104 L128 150 M190 104 L190 150 M252 104 L252 150"/><rect x="120" y="112" width="16" height="28"/><rect x="182" y="110" width="16" height="30"/><rect x="244" y="114" width="16" height="26"/><path d="M96 156 L96 214 M150 156 L150 214 M230 156 L230 214 M284 156 L284 214"/><rect x="88" y="166" width="16" height="36"/><rect x="142" y="162" width="16" height="38"/><rect x="222" y="164" width="16" height="36"/><rect x="276" y="168" width="16" height="34"/><text x="198" y="22" font-size="20">★</text>'),
    F("bonhomme de neige", '<circle cx="190" cy="186" r="44"/><circle cx="190" cy="112" r="32"/><circle cx="190" cy="58" r="24"/><path d="M168 36 L212 36 M174 36 L176 8 L204 8 L206 36"/><circle cx="182" cy="54" r="2.5"/><circle cx="198" cy="54" r="2.5"/><path d="M190 62 L208 66 L190 68"/><path d="M166 84 C180 92 200 92 214 84 L222 108 M214 84 L230 102"/><circle cx="190" cy="112" r="3"/><circle cx="190" cy="132" r="3"/><circle cx="190" cy="176" r="3"/><path d="M160 106 L112 76 L104 62 M122 82 L108 86 M220 106 L270 80 L282 70 M260 84 L274 90"/><text x="276" y="128" font-size="20">€</text><path d="M30 230 C110 222 270 222 350 230"/>'),
    F("un cadeau : des dividendes", '<rect x="100" y="100" width="180" height="120" rx="6"/><rect x="88" y="76" width="204" height="30" rx="4"/><path d="M190 76 L190 220"/><path d="M190 76 C150 30 120 64 190 76 C260 30 230 64 190 76"/><text x="124" y="176" font-size="40">€</text><text x="226" y="176" font-size="40">€</text><path d="M300 60 L306 74 L320 76 L310 84 L312 98 L300 90 L288 98 L290 84 L280 76 L294 74 Z"/>'),
    F("le rallye du Père Noël", AXES("déc.", "€") + '<path d="M50 190 L90 196 L130 176 L170 182 L210 150 L250 156 L290 110 L330 70"/><path d="M330 46 L335 58 L348 59 L338 67 L341 80 L330 73 L319 80 L322 67 L312 59 L325 58 Z"/><text x="160" y="96" font-size="20">24</text><text x="196" y="96" font-size="20">25</text><path d="M150 76 L228 76 L228 104 L150 104 Z"/>'),
    F("flocon (pas krach !)", '<path d="M190 30 V210 M112 75 L268 165 M112 165 L268 75"/><path d="M174 46 L190 62 L206 46 M174 194 L190 178 L206 194 M120 96 L142 88 L136 64 M260 144 L238 152 L244 176 M120 144 L142 152 L136 176 M260 96 L238 88 L244 64"/><circle cx="190" cy="120" r="12"/><text x="40" y="60" font-size="20">*</text><text x="320" y="200" font-size="20">*</text><text x="60" y="210" font-size="16">*</text><text x="310" y="50" font-size="16">*</text>')
  ];
  function fondSchemas() {
    var main = document.querySelector("main");
    if (!main || page === "accueil" || page === "cours" || page === "mentions-legales" || page === "confidentialite") return;
    var fond = document.createElement("div"); fond.className = "fond-schemas"; fond.setAttribute("aria-hidden", "true");
    main.insertBefore(fond, main.firstChild);
    var depart = ["bourse", "crypto", "portefeuille", "macro", "simulateur", "personnaliser", "forum", "classement"].indexOf(page) * 2, dernier = "";
    // Cherche les zones vides de la page (ni carte, ni texte, ni bouton) et y pose les schémas :
    // la plus grande partie se voit, un bord passe sous une carte (effet « easter egg »)
    var CASE = 20, LS = 440, HS = 310;
    function occupe(m, l, h) {
      var hb = m.getBoundingClientRect(), cols = Math.ceil(l / CASE), lignes = Math.ceil(h / CASE), g = new Uint8Array(cols * lignes);
      var els = m.querySelectorAll("*");
      for (var i = 0; i < els.length; i++) {
        var e = els[i];
        if (e.closest(".fond-schemas") || e.closest("svg") && e.tagName.toLowerCase() !== "svg") continue;
        var cs = getComputedStyle(e); if (cs.display === "none" || cs.visibility === "hidden") continue;
        var plein = (cs.backgroundColor !== "rgba(0, 0, 0, 0)" && cs.backgroundColor !== "transparent") || cs.backgroundImage !== "none" || /^(INPUT|SELECT|TEXTAREA|BUTTON|IMG|CANVAS|IFRAME|TABLE)$/.test(e.tagName) || e.tagName.toLowerCase() === "svg";
        if (!plein) { for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) { plein = true; break; } }
        if (!plein) continue;
        var r = e.getBoundingClientRect(); if (!r.width || !r.height) continue;
        var x0 = Math.max(0, Math.floor((r.left - hb.left - 6) / CASE)), x1 = Math.min(cols, Math.ceil((r.right - hb.left + 6) / CASE));
        var y0 = Math.max(0, Math.floor((r.top - hb.top - 6) / CASE)), y1 = Math.min(lignes, Math.ceil((r.bottom - hb.top + 6) / CASE));
        for (var y = y0; y < y1; y++) for (var x = x0; x < x1; x++) g[y * cols + x] = 1;
      }
      return { g: g, cols: cols, lignes: lignes };
    }
    function placer() {
      // hauteur réelle du contenu (certaines vues débordent de <main>, comme l'accueil de la page Macro)
      var hb = main.getBoundingClientRect(), h = main.scrollHeight, l = main.clientWidth;
      Array.prototype.forEach.call(main.children, function (e) { if (e !== fond) h = Math.max(h, e.getBoundingClientRect().bottom - hb.top); });
      h = Math.round(h); var cle = h + ":" + l; if (cle === dernier) return; dernier = cle;
      fond.innerHTML = ""; fond.style.height = h + "px";
      var o = occupe(main, l, h), cols = o.cols, lignes = o.lignes, g = o.g;
      var html = "", vus = 0, max = Math.max(2, Math.round(h / 480)), tailles = [1, .72], ti = 0;
      while (vus < max && ti < tailles.length) {
        var k = tailles[ti], cw = Math.ceil(LS * k / CASE), ch = Math.ceil(HS * k / CASE);
        // sommes cumulées pour compter vite les cases occupées sous chaque emplacement possible
        var P = new Uint32Array((cols + 1) * (lignes + 1));
        for (var y = 0; y < lignes; y++) for (var x = 0; x < cols; x++) P[(y + 1) * (cols + 1) + x + 1] = g[y * cols + x] + P[y * (cols + 1) + x + 1] + P[(y + 1) * (cols + 1) + x] - P[y * (cols + 1) + x];
        var mieux = null, note = 0, total = cw * ch;
        for (var y = 0; y + ch <= lignes; y++) for (var x = 0; x + cw <= cols; x++) {
          var pris = P[(y + ch) * (cols + 1) + x + cw] - P[y * (cols + 1) + x + cw] - P[(y + ch) * (cols + 1) + x] + P[y * (cols + 1) + x];
          var vu = 1 - pris / total, n = vu >= .97 ? .8 : vu; // on préfère qu'un petit bout soit caché
          if (n > note) { note = n; mieux = [x, y]; }
        }
        if (!mieux || note < .5) { ti++; continue; }
        var r = [-5, 4, -3, 6, -4, 3][vus % 6];
        html += '<div class="schema" style="left:' + mieux[0] * CASE + "px;top:" + mieux[1] * CASE + "px;transform:rotate(" + r + 'deg)">' + (function (L) { return L[(depart + vus) % L.length]; })(EST_NOEL ? SCHEMAS_NOEL : SCHEMAS).replace('width="380" height="270"', 'width="' + Math.round(LS * k) + '" height="' + Math.round(HS * k) + '"') + "</div>";
        // la zone prise ne sert plus (pas deux schémas l'un sur l'autre)
        for (var yy = Math.max(0, mieux[1] - 2); yy < Math.min(lignes, mieux[1] + ch + 2); yy++) for (var xx = Math.max(0, mieux[0] - 2); xx < Math.min(cols, mieux[0] + cw + 2); xx++) g[yy * cols + xx] = 1;
        vus++;
      }
      fond.innerHTML = html;
    }
    var attente; function plus_tard() { clearTimeout(attente); attente = setTimeout(placer, 400); }
    plus_tard(); window.addEventListener("load", function () { dernier = ""; plus_tard(); });
    if (window.ResizeObserver) new ResizeObserver(plus_tard).observe(main); else setInterval(placer, 3000);
  }
  window.MPB_APPARENCE.fondSchemas = fondSchemas;
  window.MPB_APPARENCE.griffons = griffons;
})();
// Comptes Google + sauvegarde en ligne (Firebase Auth + Firestore)
// Les données restent aussi dans le navigateur (localStorage) : le site marche sans compte.
(function () {
  var DONNEES = ["ma-bourse-portefeuille", "ma-bourse-objectifs", "ma-bourse-liquidites", "ma-bourse-mouvements", "ma-bourse-valeurs", "ma-bourse-cryptos"];
  var CLES = DONNEES.concat(["ma-bourse-apparence", "ma-bourse-journal", "ma-bourse-classement", "ma-bourse-plages"]); // l'apparence est sauvegardée aussi, mais ne compte pas comme « données »
  var CLE_MAJ = "ma-bourse-maj", VERSION_SDK = "10.14.1";
  var config = window.FIREBASE_CONFIG;
  var enLigne = /^https?:$/.test(location.protocol);
  var ls = window.localStorage, setOrig, removeOrig, minuterie = null, utilisateur = null, db = null, applique = false, derniereSync = null, etatSync = "";

  // 1. Suivre les modifications locales pour les envoyer en ligne
  try {
    setOrig = Storage.prototype.setItem; removeOrig = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { setOrig.call(this, k, v); if (this === ls && CLES.indexOf(k) >= 0 && !applique) modifie(); };
    Storage.prototype.removeItem = function (k) { removeOrig.call(this, k); if (this === ls && CLES.indexOf(k) >= 0 && !applique) modifie(); };
  } catch (e) {}
  function modifie() {
    try { setOrig.call(ls, CLE_MAJ, String(Date.now())); } catch (e) {}
    if (!utilisateur) return;
    clearTimeout(minuterie); etat("envoi"); minuterie = setTimeout(envoyer, 1200);
  }
  function donneesLocales() {
    var d = {}; CLES.forEach(function (k) { var v = null; try { v = ls.getItem(k); } catch (e) {} d[k.replace("ma-bourse-", "")] = v; }); return d;
  }
  function envoyer() {
    if (!utilisateur || !db) return;
    var maj = +(ls.getItem(CLE_MAJ) || Date.now());
    db.collection("portefeuilles").doc(utilisateur.uid).set({ donnees: donneesLocales(), maj: maj })
      .then(function () { derniereSync = new Date(); etat("ok"); })
      .catch(function () { etat("erreur"); });
  }
  function appliquer(donnees, maj) {
    applique = true;
    try {
      CLES.forEach(function (k) { var v = donnees[k.replace("ma-bourse-", "")];
        if (v != null && k === "ma-bourse-journal") { // journal : on fusionne les jours notés sur chaque appareil
          try { var loc = JSON.parse(ls.getItem(k) || "{}") || {}, dist = JSON.parse(v) || {}; for (var j in loc) if (!(j in dist)) dist[j] = loc[j]; v = JSON.stringify(dist); } catch (e) {} }
        if (v == null) { if (DONNEES.indexOf(k) >= 0) removeOrig.call(ls, k); } else setOrig.call(ls, k, v); });
      setOrig.call(ls, CLE_MAJ, String(maj));
    } catch (e) {}
    applique = false;
  }
  function viderLocal() { applique = true; try { DONNEES.concat([CLE_MAJ, "ma-bourse-journal", "ma-bourse-classement"]).forEach(function (k) { removeOrig.call(ls, k); }); } catch (e) {} applique = false; }

  // 2. Interface : bouton / menu du compte
  var zone, menu;
  function construire() {
    if (!config) return;
    var ancre = document.querySelector(".date"); if (!ancre) return;
    zone = document.createElement("div"); zone.className = "compte";
    ancre.parentNode.insertBefore(zone, ancre);
    rendre();
    document.addEventListener("click", function (e) { if (menu && zone && !zone.contains(e.target)) fermerMenu(); });
  }
  function initiales(u) { var n = (u.displayName || u.email || "?").trim(); return n.split(/\s+/).map(function (x) { return x[0]; }).join("").slice(0, 2).toUpperCase(); }
  function esc(s) { return String(s || "").replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function rendre() {
    if (!zone) return;
    if (!utilisateur) {
      zone.innerHTML = '<button class="btn-compte" type="button" aria-label="Se connecter avec Google"' + (enLigne ? "" : ' title="La connexion fonctionne sur le site en ligne, pas depuis le fichier"') + '>' +
        '<svg viewBox="0 0 48 48" width="14" height="14" aria-hidden="true"><path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/><path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z"/><path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z"/><path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z"/></svg>' +
        "<span>Se connecter</span></button>";
      zone.querySelector("button").onclick = connexion;
    } else {
      zone.innerHTML = '<button class="avatar" type="button" title="Mon compte">' +
        (utilisateur.photoURL ? '<img src="' + esc(utilisateur.photoURL) + '" alt="" referrerpolicy="no-referrer">' : esc(initiales(utilisateur))) +
        '<i class="sync ' + etatSync + '"></i></button>';
      zone.querySelector(".avatar").onclick = function (e) { e.stopPropagation(); menu ? fermerMenu() : ouvrirMenu(); };
    }
  }
  function texteEtat() {
    if (etatSync === "envoi") return "Synchronisation…";
    if (etatSync === "erreur") return "Synchronisation impossible pour le moment";
    if (derniereSync) return "Synchronisé à " + derniereSync.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
    return "Connecté";
  }
  function ouvrirMenu() {
    menu = document.createElement("div"); menu.className = "menu-compte";
    menu.innerHTML = '<div class="qui"><b>' + esc(utilisateur.displayName || "Mon compte") + "</b><span>" + esc(utilisateur.email || "") + "</span></div>" +
      '<div class="etat-sync ' + etatSync + '">● ' + texteEtat() + "</div>" +
      '<button type="button" data-a="sortir">Se déconnecter</button>' +
      '<a href="' + (/\/cours\//.test(location.pathname) ? "../" : "") + 'confidentialite.html">Confidentialité</a>' +
      '<a href="' + (/\/cours\//.test(location.pathname) ? "../" : "") + 'mentions-legales.html">Mentions légales</a>' +
      '<button type="button" data-a="supprimer" class="danger">Supprimer mon compte et mes données</button>';
    zone.appendChild(menu);
    menu.querySelector('[data-a="sortir"]').onclick = deconnexion;
    menu.querySelector('[data-a="supprimer"]').onclick = supprimer;
  }
  function fermerMenu() { if (menu) { menu.remove(); menu = null; } }
  function etat(e) { etatSync = e; if (zone && utilisateur) { var i = zone.querySelector(".sync"); if (i) i.className = "sync " + e; }
    if (menu) { var m = menu.querySelector(".etat-sync"); if (m) { m.className = "etat-sync " + e; m.textContent = "● " + texteEtat(); } } }

  // 3. Firebase
  function charger(src) { return new Promise(function (ok, ko) { var s = document.createElement("script"); s.src = src; s.onload = ok; s.onerror = ko; document.head.appendChild(s); }); }
  var pret = null;
  function demarrer() {
    if (pret) return pret;
    var base = "https://www.gstatic.com/firebasejs/" + VERSION_SDK + "/";
    pret = charger(base + "firebase-app-compat.js")
      .then(function () { return Promise.all([charger(base + "firebase-auth-compat.js"), charger(base + "firebase-firestore-compat.js")]); })
      .then(function () {
        firebase.initializeApp(config); db = firebase.firestore();
        firebase.auth().onAuthStateChanged(surChangement);
        return firebase.auth().getRedirectResult().catch(function () {});
      });
    return pret;
  }
  // Pour les autres scripts (classement) : être prévenu de la connexion
  var abonnes = [];
  window.MPB_COMPTE = {
    ecouter: function (cb) { abonnes.push(cb); if (db) cb(utilisateur, db); },
    connexion: function () { connexion(); },
    actif: !!(config && enLigne)
  };
  function surChangement(u) {
    utilisateur = u || null; rendre(); fermerMenu();
    abonnes.forEach(function (cb) { try { cb(utilisateur, db); } catch (e) {} });
    if (!u) return;
    etat("envoi");
    db.collection("portefeuilles").doc(u.uid).get().then(function (doc) {
      var localMaj = +(ls.getItem(CLE_MAJ) || 0);
      if (doc.exists && doc.data() && doc.data().donnees) {
        var d = doc.data(), distant = +(d.maj || 0);
        var vide = function (o) { return !o || DONNEES.every(function (k) { var v = o[k.replace("ma-bourse-", "")]; return v == null || v === "[]" || v === "{}" || v === "" || v === "0"; }); };
        if (vide(d.donnees) && !vide(donneesLocales())) envoyer(); // en ligne vide : on garde ce qui est sur l'appareil
        else if (vide(donneesLocales()) && !vide(d.donnees) || distant > localMaj || !localMaj) {
          var avant = JSON.stringify(donneesLocales());
          appliquer(d.donnees, distant || Date.now());
          derniereSync = new Date(); etat("ok");
          if (JSON.stringify(donneesLocales()) !== avant && !sessionStorage.getItem("ma-bourse-recharge")) {
            try { sessionStorage.setItem("ma-bourse-recharge", "1"); } catch (e) {}
            location.reload(); return;
          }
        } else if (localMaj > distant) envoyer();
        else { derniereSync = new Date(); etat("ok"); }
      } else {
        envoyer(); // première connexion : on envoie les données déjà présentes sur cet appareil
      }
      try { sessionStorage.removeItem("ma-bourse-recharge"); } catch (e) {}
    }).catch(function () { etat("erreur"); });
  }
  function connexion() {
    if (!enLigne) { alert("La connexion Google fonctionne sur le site en ligne (votre adresse vercel.app), pas en ouvrant le fichier depuis l'ordinateur."); return; }
    demarrer().then(function () {
      var p = new firebase.auth.GoogleAuthProvider(); p.setCustomParameters({ prompt: "select_account" });
      return firebase.auth().signInWithPopup(p).catch(function (e) {
        if (e && (e.code === "auth/popup-blocked" || e.code === "auth/operation-not-supported-in-this-environment")) return firebase.auth().signInWithRedirect(p);
        if (e && e.code !== "auth/popup-closed-by-user" && e.code !== "auth/cancelled-popup-request") alert("Connexion impossible : " + (e.message || e.code));
      });
    });
  }
  function deconnexion() {
    clearTimeout(minuterie);
    var fin = function () { firebase.auth().signOut().then(function () { viderLocal(); location.reload(); }); };
    if (etatSync === "envoi") { envoyer(); setTimeout(fin, 800); } else fin();
  }
  function supprimer() {
    if (!confirm("Supprimer définitivement votre compte et toutes vos données enregistrées en ligne (lignes, objectifs, liquidités, liste de valeurs, place au classement) ? Cette action est irréversible.")) return;
    var u = firebase.auth().currentUser; if (!u) return;
    db.collection("classement").doc(u.uid).delete().catch(function () {})
      .then(function () { return db.collection("portefeuilles").doc(u.uid).delete(); })
      .then(function () { return u.delete().catch(function (e) {
        if (e && e.code === "auth/requires-recent-login") return u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider()).then(function () { return u.delete(); });
        throw e; }); })
      .then(function () { viderLocal(); alert("Votre compte et vos données ont été supprimés."); location.reload(); })
      .catch(function (e) { alert("Suppression impossible : " + ((e && e.message) || e)); });
  }

  // ---------- Thème Noël : quelques flocons qui tombent doucement ----------
  function noelActif() { var h = document.documentElement; return (h.getAttribute("data-accueil") || h.getAttribute("data-theme")) === "noel"; }
  function neige() {
    var cv = null, ctx, flocons = [], anim = 0, W = 0, H = 0, calme = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
    function taille() { var r = window.devicePixelRatio || 1; W = innerWidth; H = innerHeight; cv.width = W * r; cv.height = H * r; ctx.setTransform(r, 0, 0, r, 0, 0); }
    function nouveau(haut) { return { x: Math.random() * W, y: haut ? -10 : Math.random() * H, r: 1 + Math.random() * 2.2, v: .25 + Math.random() * .55, a: Math.random() * 6.28, o: .35 + Math.random() * .45 }; }
    function tour() {
      ctx.clearRect(0, 0, W, H);
      for (var i = 0; i < flocons.length; i++) { var f = flocons[i]; f.y += f.v; f.a += .01; f.x += Math.sin(f.a) * .3;
        if (f.y > H + 6) flocons[i] = nouveau(true);
        ctx.globalAlpha = f.o; ctx.beginPath(); ctx.arc(f.x, f.y, f.r, 0, 6.283); ctx.fill(); }
      anim = requestAnimationFrame(tour);
    }
    function maj() {
      var on = noelActif() && !calme;
      if (on && !cv) {
        cv = document.createElement("canvas"); cv.className = "noel-neige"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
        ctx = cv.getContext("2d"); taille(); ctx.fillStyle = "#ffffff"; addEventListener("resize", function () { if (cv) { taille(); ctx.fillStyle = "#ffffff"; } });
        var n = W < 700 ? 22 : 45; flocons = []; for (var i = 0; i < n; i++) flocons.push(nouveau(false)); tour();
      } else if (!on && cv) { cancelAnimationFrame(anim); cv.remove(); cv = null; }
    }
    maj(); new MutationObserver(maj).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-accueil"] });
  }

  function init() { construire(); if (window.MPB_APPARENCE) { window.MPB_APPARENCE.bouton(); window.MPB_APPARENCE.griffons(); window.MPB_APPARENCE.fondSchemas(); } neige(); if (config && enLigne) demarrer().catch(function () {}); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
