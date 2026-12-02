// Classement des portefeuilles, partagé entre la page Portefeuille et la page Classement.
// Il remplit <div id="classement-zone" data-top="50"></div> et a besoin de compte.js (connexion Google).
(function () {
const zone = document.getElementById("classement-zone"); if (!zone) return;
const N0 = +(zone.dataset.top || 50);
zone.innerHTML = `<div class="cl-grille">
  <div class="card cl-moi" id="cl-moi"></div>
  <div class="card cl-top">
    <div class="cl-l1"><h3>Top ${N0}</h3><div class="periodes cl-per" id="cl-per"><button type="button" data-p="mois" class="on">Ce mois-ci</button><button type="button" data-p="annee">Depuis janvier</button></div></div>
    <div id="cl-liste"><div class="cl-vide">Chargement…</div></div>
  </div>
</div>
<p class="cl-avert">Les performances passées ne préjugent pas des performances futures. Ce classement est un jeu entre membres, pas un conseil d'investissement. Chacun déclare lui-même ses lignes.</p>`;
const jourISO = d => { d = d || new Date(); return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); };
const lireJournal = () => { try { const j = JSON.parse(localStorage.getItem("ma-bourse-journal")); return j && typeof j === "object" && !Array.isArray(j) ? j : {}; } catch (e) { return {}; } };
const pct = n => n == null || isNaN(n) ? "–" : (n > 0 ? "+" : "") + n.toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " %";
const sig = n => n == null || isNaN(n) ? "" : n > 0 ? "pos" : n < 0 ? "neg" : "";
const esc = s => String(s == null ? "" : s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
// Classement entre membres (avec un compte Google, sur inscription volontaire)
// Performance « pondérée dans le temps » : d'un jour noté au suivant, on regarde comment ont varié les cours
// des lignes détenues la veille. Ajouter, vendre ou changer un prix d'achat ne change donc pas la performance.
const CLE_CL = "ma-bourse-classement";
let CL = (() => { try { const o = JSON.parse(localStorage.getItem(CLE_CL)); return o && typeof o === "object" ? o : {}; } catch (e) { return {}; } })();
const ecrireCl = () => { try { localStorage.setItem(CLE_CL, JSON.stringify(CL)); } catch (e) {} };
let CL_U = null, CL_DB = null, CL_PER = "mois", CL_LISTE = null, CL_LU = 0, CL_ENVOI = 0, CL_DERNIER = "";
function perfDepuis(debut){
  const J = lireJournal(), jours = Object.keys(J).filter(d => J[d] && J[d].h).sort();
  let i0 = -1; jours.forEach((d, i) => { if (d <= debut) i0 = i; }); if (i0 < 0) i0 = 0;
  if (jours.length - i0 < 2) return null;
  let f = 1;
  for (let i = i0; i < jours.length - 1; i++) {
    const A = J[jours[i]].h, B = J[jours[i + 1]].h; let va = 0, vb = 0;
    for (const tv in A) { const q = A[tv][0], pa = A[tv][1], pb = B[tv] && B[tv][1] > 0 ? B[tv][1] : pa; if (q > 0 && pa > 0) { va += q * pa; vb += q * pb; } }
    if (va > 0) f *= vb / va;
  }
  return { pct: Math.round((f - 1) * 1e4) / 100, depuis: jours[i0], jours: jours.length - i0 };
}
function perfsClassement(){
  const n = new Date();
  return { mois: perfDepuis(jourISO(new Date(n.getFullYear(), n.getMonth(), 0))), annee: perfDepuis(jourISO(new Date(n.getFullYear(), 0, 0))),
    moisCle: n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0"), an: n.getFullYear() };
}
function majClassement(force){
  if (!CL_U || !CL_DB || !CL.participe || !CL.pseudo) return;
  const p = perfsClassement(), doc = { pseudo: CL.pseudo, mois: p.mois ? p.mois.pct : null, annee: p.annee ? p.annee.pct : null, moisCle: p.moisCle, an: p.an, jours: p.annee ? p.annee.jours : p.mois ? p.mois.jours : 0, maj: Date.now() };
  const cle = JSON.stringify([doc.pseudo, doc.mois, doc.annee, doc.moisCle]);
  if (!force && cle === CL_DERNIER && Date.now() - CL_ENVOI < 30 * 60e3) return;
  CL_DERNIER = cle; CL_ENVOI = Date.now();
  return CL_DB.collection("classement").doc(CL_U.uid).set(doc).then(() => { CL_LU = 0; chargerClassement(); }).catch(() => {});
}
function chargerClassement(){
  if (!CL_U || !CL_DB) return;
  if (CL_LISTE && Date.now() - CL_LU < 5 * 60e3) return afficherClassement();
  CL_DB.collection("classement").limit(1000).get().then(r => { CL_LISTE = r.docs.map(d => ({ id: d.id, ...d.data() })); CL_LU = Date.now(); afficherClassement(); })
    .catch(() => { CL_LISTE = null; document.getElementById("cl-liste").innerHTML = `<div class="cl-vide">Classement indisponible pour le moment.</div>`; });
}
function afficherClassement(){
  const moi = document.getElementById("cl-moi"), liste = document.getElementById("cl-liste");
  const c = window.MPB_COMPTE;
  if (!c || !c.actif) { moi.innerHTML = `<h3>Participer</h3><p>Le classement fonctionne sur le site en ligne, avec un compte Google.</p>`; liste.innerHTML = `<div class="cl-vide">Disponible sur le site en ligne.</div>`; return; }
  if (!CL_U) { moi.innerHTML = `<h3>Participer</h3><p>Connectez-vous avec Google pour voir le classement et, si vous le souhaitez, y participer avec un pseudo.</p><button class="btn" type="button" id="cl-connexion">Se connecter</button>`;
    document.getElementById("cl-connexion").onclick = () => c.connexion(); liste.innerHTML = `<div class="cl-vide">Connectez-vous pour voir le classement.</div>`; return; }
  const p = perfsClassement(), f = x => x ? `<b class="${sig(x.pct)}">${pct(x.pct)}</b>` : `<b>–</b>`;
  let h = `<h3>Ma performance</h3><div class="cl-perfs"><div><span>Ce mois-ci</span>${f(p.mois)}</div><div><span>Depuis janvier</span>${f(p.annee)}</div></div>`;
  if (!p.mois && !p.annee) h += `<p>Il faut au moins deux jours de suivi : revenez demain, la performance se calcule à chaque visite.</p>`;
  if (CL.participe && !CL.modif) h += `<p>Vous participez sous le pseudo <b>${esc(CL.pseudo)}</b>. Seuls ce pseudo et vos pourcentages sont visibles par les membres connectés.</p><div class="cl-liens"><button class="btn sec" type="button" id="cl-renommer">Changer de pseudo</button><button class="btn sec" type="button" id="cl-retirer">Me retirer</button></div>`;
  else h += `<p>${CL.modif ? "Nouveau pseudo :" : "Rejoignez le classement avec un pseudo (pas votre vrai nom). Seuls ce pseudo et vos pourcentages seront visibles par les membres connectés ; vous pouvez vous retirer à tout moment."}</p><div class="cl-form"><input id="cl-pseudo" maxlength="20" placeholder="Votre pseudo" value="${esc(CL.pseudo || "")}" autocomplete="off"><button class="btn" type="button" id="cl-ok">${CL.modif ? "Enregistrer" : "Participer"}</button>${CL.modif ? `<button class="btn sec" type="button" id="cl-annuler">Annuler</button>` : ""}</div><div class="cl-err" id="cl-err"></div>`;
  moi.innerHTML = h;
  const ok = document.getElementById("cl-ok");
  if (ok) ok.onclick = () => { const v = document.getElementById("cl-pseudo").value.trim().replace(/\s+/g, " ");
    if (!/^[\p{L}\p{N} _.\-]{2,20}$/u.test(v)) { document.getElementById("cl-err").textContent = "De 2 à 20 caractères : lettres, chiffres, espace, point, tiret."; return; }
    if ((CL_LISTE || []).some(x => x.id !== CL_U.uid && String(x.pseudo).toLowerCase() === v.toLowerCase())) { document.getElementById("cl-err").textContent = "Ce pseudo est déjà pris."; return; }
    CL = { participe: true, pseudo: v }; ecrireCl(); afficherClassement(); majClassement(true); };
  const an = document.getElementById("cl-annuler"); if (an) an.onclick = () => { delete CL.modif; afficherClassement(); };
  const rn = document.getElementById("cl-renommer"); if (rn) rn.onclick = () => { CL.modif = true; afficherClassement(); document.getElementById("cl-pseudo").focus(); };
  const rt = document.getElementById("cl-retirer"); if (rt) rt.onclick = () => { if (!confirm("Vous retirer du classement ? Votre pseudo et vos pourcentages seront effacés.")) return;
    CL = {}; ecrireCl(); CL_DERNIER = ""; CL_DB.collection("classement").doc(CL_U.uid).delete().then(() => { CL_LU = 0; chargerClassement(); }).catch(() => {}); afficherClassement(); };
  // le top
  if (!CL_LISTE) { liste.innerHTML = `<div class="cl-vide">Chargement…</div>`; return; }
  const n = new Date(), mc = n.getFullYear() + "-" + String(n.getMonth() + 1).padStart(2, "0");
  const lignes = CL_LISTE.filter(x => typeof x[CL_PER] === "number" && (CL_PER === "mois" ? x.moisCle === mc : x.an === n.getFullYear()))
    .sort((a, b) => b[CL_PER] - a[CL_PER]);
  const N = +(document.getElementById("classement-zone").dataset.top || 50), top = lignes.slice(0, N), ici = lignes.findIndex(x => x.id === CL_U.uid);
  const medaille = i => ["🥇", "🥈", "🥉"][i] || i + 1;
  const ligne = (x, i) => `<div class="cl-rang${x.id === CL_U.uid ? " moi" : ""}"><span class="r">${medaille(i)}</span><span class="p">${esc(x.pseudo)}<small>suivi depuis ${x.jours || 1} jour${(x.jours || 1) > 1 ? "s" : ""}</small></span><span class="v ${sig(x[CL_PER])}">${pct(x[CL_PER])}</span></div>`;
  liste.innerHTML = top.length ? top.map(ligne).join("") + (ici >= N ? `<div class="cl-vide">…</div>` + ligne(lignes[ici], ici) : "")
    : `<div class="cl-vide">Personne n'est encore classé ${CL_PER === "mois" ? "ce mois-ci" : "cette année"}. Soyez le premier !</div>`;
}
document.querySelectorAll("#cl-per button").forEach(b => b.onclick = () => { CL_PER = b.dataset.p;
  document.querySelectorAll("#cl-per button").forEach(x => x.classList.toggle("on", x === b)); afficherClassement(); });
if (window.MPB_COMPTE) MPB_COMPTE.ecouter((u, db) => { CL_U = u; CL_DB = db; CL_LISTE = null; CL_LU = 0; afficherClassement(); if (u) { majClassement(true); chargerClassement(); } });
afficherClassement();
window.MPB_CLASSEMENT = { maj: majClassement };
})();
