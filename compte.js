// Apparence : un thème par page (accueil, bourse, crypto, portefeuille, macro, simulateur), appliqué avant l'affichage.
// Tout est rangé dans « ma-bourse-apparence » (sauvegardé avec le compte Google) : {"themes":{"accueil":"clair",...},"cahier":"1"}
(function () {
  var THEMES = [["clair", "Clair", "linear-gradient(135deg,#fcfbf8 50%,#b45309 50%)"], ["doux", "Doux", "linear-gradient(135deg,#eef5f1 50%,#0e7a60 50%)"],
    ["ocean", "Océan", "linear-gradient(135deg,#06111f 50%,#2dd4bf 50%)"], ["terminal", "Terminal", "linear-gradient(135deg,#0a0a0b 50%,#f5a524 50%)"],
    ["neon", "Néon", "linear-gradient(135deg,#07040f 40%,#ff2bd6 40%,#ff2bd6 70%,#00e5ff 70%)"], ["vert", "Vert", "linear-gradient(135deg,#010603 50%,#39ff88 50%)"]];
  var FONDS = { terminal: "#111113", neon: "#0f0a1c", clair: "#fcfbf8", doux: "#ffffff", ocean: "#0b1a2e", vert: "#03100a" };
  var valide = function (t) { return /^(doux|terminal|neon|clair|ocean|vert)$/.test(t || ""); };
  var chemin = location.pathname.toLowerCase();
  var nomFichier = (chemin.split("/").pop() || "index.html").replace(".html", "") || "index";
  var page = /\/cours\//.test(chemin) ? "cours" : nomFichier === "index" ? "accueil" : nomFichier;
  var AVEC_CHOIX = ["accueil", "bourse", "crypto", "portefeuille", "macro", "simulateur", "personnaliser", "cours"];
  function lireApp() {
    var a = null; try { a = JSON.parse(localStorage.getItem("ma-bourse-apparence")); } catch (e) {}
    if (!a || typeof a !== "object") a = {};
    if (!a.themes || typeof a.themes !== "object") a.themes = {};
    return a;
  }
  function ancien() { var t = null; try { t = localStorage.getItem("ma-bourse-theme"); } catch (e) {} return valide(t) ? t : null; }
  function themeDe(p) {
    var a = lireApp(), t = a.themes[p];
    if (!valide(t) && p === "cours") t = a.themes.accueil; // les cours suivent l'accueil
    if (!valide(t)) t = ancien() || "clair";
    return t;
  }
  function ecrireApp(a) { try { localStorage.setItem("ma-bourse-apparence", JSON.stringify(a)); } catch (e) {} }
  var t = themeDe(page);
  document.documentElement.setAttribute("data-theme", t);
  window.TV_THEME = (t === "clair" || t === "doux") ? "light" : "dark";
  window.TV_FOND = FONDS[t];

  window.MPB_APPARENCE = {
    page: page, themes: THEMES, theme: function (p) { return themeDe(p || page); },
    choisir: function (nouveau, p) {
      if (!valide(nouveau)) return; var a = lireApp(); a.themes[p || page] = nouveau; ecrireApp(a);
      if ((p || page) === "accueil") { try { localStorage.setItem("ma-bourse-theme", nouveau === "doux" ? "clair" : nouveau); } catch (e) {} }
    },
    cahier: function () { var a = lireApp(); if (a.cahier == null) { try { a.cahier = localStorage.getItem("ma-bourse-cahier") || "1"; } catch (e) { a.cahier = "1"; } } return a.cahier === "1"; },
    choisirCahier: function (on) { var a = lireApp(); a.cahier = on ? "1" : "0"; ecrireApp(a); },
    // Blocs affichés ou masqués, page par page (ex. accueil : resume, mot, cartes, google)
    bloc: function (p, nom) { var a = lireApp(); return !(a.blocs && a.blocs[p] && a.blocs[p][nom] === false); },
    choisirBloc: function (p, nom, on) { var a = lireApp(); a.blocs = a.blocs || {}; a.blocs[p] = a.blocs[p] || {}; a.blocs[p][nom] = !!on; ecrireApp(a); },
    // Style de la page (portefeuille : « moderne », mélange avec l'accueil, ou « terminal », l'ancien)
    style: function (p) { var a = lireApp(); return (a.styles && a.styles[p]) || "moderne"; },
    choisirStyle: function (p, s) { var a = lireApp(); a.styles = a.styles || {}; a.styles[p] = s; ecrireApp(a); },
    reinitialiser: function (p) { var a = lireApp(); delete a.themes[p]; if (a.blocs) delete a.blocs[p]; if (a.styles) delete a.styles[p]; if (p === "accueil") delete a.cahier; ecrireApp(a); }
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
    z.querySelectorAll(".pop button").forEach(function (x) { x.onclick = function () {
      if (x.dataset.t === t) { z.classList.remove("ouvert"); return; }
      window.MPB_APPARENCE.choisir(x.dataset.t); location.reload(); }; });
    document.addEventListener("click", function (e) { if (!z.contains(e.target)) { z.classList.remove("ouvert"); b.setAttribute("aria-expanded", "false"); } });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") z.classList.remove("ouvert"); });
  }
  window.MPB_APPARENCE.bouton = bouton;
})();
// Comptes Google + sauvegarde en ligne (Firebase Auth + Firestore)
// Les données restent aussi dans le navigateur (localStorage) : le site marche sans compte.
(function () {
  var DONNEES = ["ma-bourse-portefeuille", "ma-bourse-objectifs", "ma-bourse-liquidites", "ma-bourse-valeurs", "ma-bourse-cryptos"];
  var CLES = DONNEES.concat(["ma-bourse-apparence", "ma-bourse-journal"]); // l'apparence est sauvegardée aussi, mais ne compte pas comme « données »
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
  function viderLocal() { applique = true; try { DONNEES.concat([CLE_MAJ, "ma-bourse-journal"]).forEach(function (k) { removeOrig.call(ls, k); }); } catch (e) {} applique = false; }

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
  function surChangement(u) {
    utilisateur = u || null; rendre(); fermerMenu();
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
    if (!confirm("Supprimer définitivement votre compte et toutes vos données enregistrées en ligne (lignes, objectifs, liquidités, liste de valeurs) ? Cette action est irréversible.")) return;
    var u = firebase.auth().currentUser; if (!u) return;
    db.collection("portefeuilles").doc(u.uid).delete()
      .then(function () { return u.delete().catch(function (e) {
        if (e && e.code === "auth/requires-recent-login") return u.reauthenticateWithPopup(new firebase.auth.GoogleAuthProvider()).then(function () { return u.delete(); });
        throw e; }); })
      .then(function () { viderLocal(); alert("Votre compte et vos données ont été supprimés."); location.reload(); })
      .catch(function (e) { alert("Suppression impossible : " + ((e && e.message) || e)); });
  }

  function init() { construire(); if (window.MPB_APPARENCE) window.MPB_APPARENCE.bouton(); if (config && enLigne) demarrer().catch(function () {}); }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init); else init();
})();
