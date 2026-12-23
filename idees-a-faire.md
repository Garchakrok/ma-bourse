# Idées d'améliorations à faire plus tard

## Noté le 1er décembre 2026

**Refaire la page d'entrée pour un nouveau visiteur**
- Expliquer clairement ce qu'on trouve sur le site et comment s'en servir.
- Mettre en avant les avantages de la connexion avec un compte Google.

**Personnalisation complète du site** — en grande partie fait le 1er décembre (page Personnaliser, thème et fond cahier page par page, dessins et schémas, style Moderne/Terminal). Reste : rendre les options encore plus visibles pour un nouveau visiteur.
- Rendre les options de thème plus visibles.
- Nouveau fond façon cahier, avec des illustrations dans l'esprit d'un cours (une courbe dessinée sur le cahier, etc.).
- Pouvoir désactiver ce fond et ces illustrations.
- But : que chacun configure le site comme il le souhaite.

## Noté le 23 décembre 2026 : une application Raven sur téléphone
- Une vraie application iPhone, dans l'esprit de Duolingo, avec Raven comme mascotte.
- Des widgets Raven sur l'écran d'accueil : le portefeuille et sa variation du jour, et des cours proposés.
- À prévoir : l'abonnement développeur Apple, 99 $ par an, obligatoire pour publier sur l'App Store. Un simple identifiant Apple suffit pour tester sur son propre téléphone.
- Déjà prêt et réutilisable : le compte Google du site, le portefeuille en ligne, les cours, et les calculs de Raven sur ordinateur.
- À vérifier avant de publier : les conditions des sources de cours et d'actualités (le flux Google Actualités est réservé à un usage personnel).

## Petits défauts à corriger (notés le 1er décembre 2026, au soir)
- ~~**Courbe « Évolution » du portefeuille** : bulle trop sombre.~~ Fait le 2 décembre.
- ~~**Barre de pages en haut**~~ : fait le 2 décembre, elle est au même endroit partout. Reste à lui donner exactement le même style sur toutes les pages.
- ~~**Mini-courbes de « Mes cryptos »** : toujours rouges.~~ Fait le 1er décembre : nouvelles mini-courbes maison, vertes ou rouges selon l'année, avec échelle.

## Idées déjà évoquées, pas encore faites
- Accueil sur téléphone : revu le 2 décembre (boutons pleine largeur, cartes compactes). Toujours laissé de côté : les actualités (retirées de Bourse et Crypto car buguées).
Dividendes, comparaison avec un indice, liste de suivi, alertes, quiz de fin de cours, glossaire, comparateur de frais, PEA ou CTO, site installable sur le téléphone (PWA), statistiques de visites (Vercel Analytics).

## Maquettes Claude Design reçues (1er décembre 2026), pas encore appliquées
Canvas : https://claude.ai/artifact/EpsRBUUKvfixv39n7CCNsv
- Planche « Doux » : #artboard-Doux
- Planche « Cours » : #artboard-Cours
Copie des deux planches : tableau-de-bord/claude-design/
Décision : la future page d'accueil reprendra le style de ces planches (fond vert très clair, police Plus Jakarta Sans, vert #0e7a60). On la retravaille ensemble avant de l'appliquer.
- Résumé du matin : sur le site seulement, pas d'envoi par e-mail pour l'instant (choix du 1er décembre).

## Gagner de l'argent avec le site (noté le 1er décembre 2026)
- Idée : un abonnement payant, plus tard.
- Ce que l'abonnement pourrait offrir : un chatbot « conseiller », qui répond aux questions sur la bourse, la macro et le portefeuille de l'utilisateur.
- À vérifier avant : si c'est faisable techniquement (il faut un petit serveur et une IA payante à l'usage), combien ça coûte par utilisateur, comment encaisser les paiements (Stripe, par exemple), et les règles sur le conseil en investissement (un chatbot ne doit pas donner de conseil personnalisé sans agrément : rester sur l'explication et la pédagogie).
- **Idée de contenu (pour l'abonnement et les cours) : des cours sur les grandes courbes de l'économie** (noté le 2 décembre 2026)
  - Exemples : courbe de Laffer, courbe de Phillips, et les autres que les initiés reconnaissent (IS-LM, règle de Taylor, frontière efficiente, courbe des taux…).
  - Pour chaque courbe :
    - une partie historique : qui l'a découverte, comment, et dans quel contexte ;
    - à quoi elle sert ;
    - si on l'utilise encore aujourd'hui, et dans quels cas (ou pourquoi elle est critiquée).
  - Pourrait servir de contenu « premium » de l'abonnement, ou de nouveau chapitre dans les cours.

## Pistes repérées lors de la revue du 2 décembre 2026
- **Plus tard** · Simulateur : lui donner le style « Moderne » comme les autres pages (il garde encore la police façon terminal) et un réglage Moderne/Terminal dans Personnaliser.
- ✅ Fait · Barre des pages : même style exact partout (police et taille), pas seulement la même place.
- ✅ Fait · Objectifs de prix sur téléphone : une carte par valeur.
- ✅ Fait · Portefeuille : historique des achats et ventes (bouton ⇄ sur chaque ligne, date d'achat facultative), la courbe « Évolution » en tient compte et les plus-values réalisées s'affichent.
- Idée liée : utiliser les cours jour par jour (/api/jour sur 1 an) pour une courbe « Évolution » plus fine que les 8 points actuels.
- Bourse et Crypto : le bloc « Détail » dépend entièrement des widgets TradingView ; prévoir un message clair s'ils ne chargent pas.
- Mentions légales et Confidentialité : encore à l'ancien style, à harmoniser.
- Vérifier sur le site en ligne que /api/jour répond bien (mini-courbes du jour et sur 1 an).
