// Thème « Terminal » : barre d'état des marchés, raccourcis clavier, flash des chiffres
(function () {
  var PAGES = [["index.html", "Accueil"], ["bourse.html", "Bourse"], ["crypto.html", "Crypto"], ["portefeuille.html", "Portefeuille"], ["macro.html", "Macro"], ["cours/", "Cours"], ["simulateur.html", "Simulateur"], ["classement.html", "Classement"], ["forum.html", "Forum"]];
  var ici = (location.pathname.split("/").pop() || "index.html").toLowerCase() || "index.html";

  // Boutons du haut : on remplace les émojis par la touche de raccourci
  document.querySelectorAll(".switch a").forEach(function (a) {
    var cible = (a.getAttribute("href") || "").toLowerCase(), n = PAGES.findIndex(function (p) { return p[0] === cible; });
    var texte = a.textContent.replace(/^[^\wÀ-ÿ]+/, "").trim();
    if (n === 0) texte = "Accueil";
    a.innerHTML = (n >= 0 ? '<span class="k">' + n + "</span>" : "") + texte;
  });
  // Sur téléphone, la barre défile : on montre l'onglet de la page en cours
  var actif = document.querySelector(".switch a.on");
  if (actif && actif.parentNode.scrollWidth > actif.parentNode.clientWidth) actif.parentNode.scrollLeft = actif.offsetLeft - actif.parentNode.offsetLeft - 40;

  // Page d'accueil : numéros et touches sur les cartes, ligne d'invite
  document.querySelectorAll(".porte").forEach(function (p, i) {
    var d = document.createElement("div"); d.className = "num";
    d.innerHTML = "<span>0" + (i + 1) + " /</span>";
    p.insertBefore(d, p.firstChild);
  });
  var h1 = document.querySelector("main > h1");
  if (h1) { var inv = document.createElement("div"); inv.className = "invite"; h1.parentNode.insertBefore(inv, h1); }

  // Heure de Paris
  function paris() {
    var s = new Date().toLocaleString("en-GB", { timeZone: "Europe/Paris", hour12: false, weekday: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" });
    var m = s.match(/(\w+),?\s+(\d+):(\d+):(\d+)/) || [];
    return { jour: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(m[1]), h: +m[2], mi: +m[3], s: +m[4], txt: (m[2] || "") + ":" + (m[3] || "") + ":" + (m[4] || "") };
  }
  function duree(min) { var h = Math.floor(min / 60), m = min % 60; return (h ? h + " h " : "") + (m < 10 && h ? "0" : "") + m + " min"; }
  // Horaires habituels (heure de Paris), jours fériés non pris en compte
  var MARCHES = [
    { nom: "PARIS", o: 9 * 60, f: 17 * 60 + 30, pre: 7 * 60 + 15 },
    { nom: "NEW YORK", o: 15 * 60 + 30, f: 22 * 60, pre: 10 * 60 }
  ];
  function etatMarche(mk, t) {
    var min = t.h * 60 + t.mi, semaine = t.jour >= 1 && t.jour <= 5;
    if (semaine && min >= mk.o && min < mk.f) return { c: "ouvert", txt: "ouvert", det: "ferme dans " + duree(mk.f - min) };
    if (semaine && min >= mk.pre && min < mk.o) return { c: "pre", txt: "pré-ouverture", det: "ouvre dans " + duree(mk.o - min) };
    var j = t.jour, prochain = (semaine && min < mk.o) ? "aujourd'hui" : (j === 5 || j === 6 || j === 0) ? "lundi" : "demain";
    if (semaine && min >= mk.f && j === 5) prochain = "lundi";
    var hh = Math.floor(mk.o / 60), mm = mk.o % 60;
    return { c: "", txt: "fermé", det: "ouvre " + prochain + " à " + hh + ":" + (mm < 10 ? "0" : "") + mm };
  }

  var barre = document.createElement("div"); barre.className = "etat"; barre.setAttribute("aria-label", "État des marchés");
  document.body.appendChild(barre);
  function majBarre() {
    var t = paris();
    var html = MARCHES.map(function (mk) { var e = etatMarche(mk, t);
      return '<span class="m"><span class="pt ' + e.c + '"></span><b>' + mk.nom + "</b> " + e.txt + ' <span class="detail">· ' + e.det + "</span></span>"; }).join("");
    html += '<span class="m"><span class="pt ouvert"></span><b>CRYPTO</b> 24 h/24</span>';
    html += '<span class="droite"><span class="raccourcis"><kbd>0</kbd> Accueil <kbd>1</kbd> Bourse <kbd>2</kbd> Crypto <kbd>3</kbd> Portefeuille <kbd>4</kbd> Macro <kbd>5</kbd> Cours <kbd>6</kbd> Simulateur</span><span class="horloge">PARIS ' + t.txt + "</span></span>";
    barre.innerHTML = html;
    if (inv) {
      var d = new Date().toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "Europe/Paris" });
      inv.innerHTML = "&gt; session du " + d + " · <b>" + t.txt + "</b>";
    }
  }
  majBarre(); setInterval(majBarre, 1000);

  // Raccourcis clavier : 0 à 5 pour changer de page, / pour chercher une valeur
  document.addEventListener("keydown", function (e) {
    var el = document.activeElement, tag = el && el.tagName;
    if (e.metaKey || e.ctrlKey || e.altKey || tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA" || (el && el.isContentEditable)) return;
    if (/^[0-8]$/.test(e.key)) { var p = PAGES[+e.key][0]; if (p !== ici || /\/cours\//.test(location.pathname)) location.href = (/\/cours\//.test(location.pathname) ? "../" : "") + p; }
    else if (e.key === "/") { var b = document.getElementById("ouvrir-ajout"), a = document.getElementById("ajout");
      if (b) { e.preventDefault(); if (a && !a.classList.contains("ouvert")) b.click(); var c = document.getElementById("ajout-code"); if (c) c.focus(); } }
  });

  // Flash vert / rouge quand un chiffre important change
  var anciens = new WeakMap();
  function nombre(t) { var x = parseFloat(String(t).replace(/\s| | /g, "").replace("€", "").replace(",", ".")); return isNaN(x) ? null : x; }
  setInterval(function () {
    document.querySelectorAll(".tuile .v, .grande .val, .porte .gros").forEach(function (el) {
      var v = nombre(el.textContent), a = anciens.get(el);
      if (a != null && v != null && v !== a) { el.classList.remove("flash-up", "flash-down"); void el.offsetWidth; el.classList.add(v > a ? "flash-up" : "flash-down"); }
      anciens.set(el, v);
    });
  }, 700);
})();
