---
title: Concevoir un tableau de bord et choisir les graphiques
summary: Les étapes de conception (méthode GIMSI), les règles de mise en page et le bon graphique pour chaque message.
keywords: [conception, gimsi, visualisation, graphique, data visualisation, mise en page, couleurs, jauge]
---

## Les étapes de conception

1. **Identifier les utilisateurs** et leurs décisions : *qui* regarde et *pour décider quoi* ?
2. **Définir les objectifs** stratégiques et opérationnels.
3. **Choisir les indicateurs** (peu, pertinents, SMART).
4. **Recenser les sources de données** et vérifier leur qualité.
5. **Maquetter** la présentation (papier, puis outil).
6. **Construire** : modèle de données, calculs, visuels.
7. **Tester** avec les utilisateurs, puis **déployer**.
8. **Faire évoluer** régulièrement.

## La méthode GIMSI

Méthode française (Alain Fernandez) en **10 étapes** regroupées en 4 phases. Son nom résume sa philosophie : **G**énéralisation, **I**nformation, **M**éthode et mesure, **S**ystème et systémique, **I**ndividualité et initiative.

| Phase | Étapes |
|---|---|
| **Identification** — quel est le contexte ? | 1. Environnement de l'entreprise · 2. Identification de l'entreprise (processus, métiers) |
| **Conception** — que faut-il faire ? | 3. Définition des objectifs · 4. Construction du tableau de bord · 5. Choix des indicateurs · 6. Collecte des informations · 7. Système de tableau de bord |
| **Mise en œuvre** — comment le faire ? | 8. Choix des progiciels · 9. Intégration et déploiement |
| **Amélioration permanente** | 10. Audit |

> **À retenir** GIMSI insiste sur la **coopération** et l'**autonomie** des décideurs : chacun construit son tableau de bord en lien avec les objectifs communs.

## Règles de mise en page

- **Hiérarchie** : les KPI les plus importants **en haut à gauche** (sens de lecture en « Z » ou en « F »).
- **Le principe de la pyramide** : vue d'ensemble d'abord, détail ensuite (filtres, exploration).
- **Peu de couleurs** : une couleur neutre pour le contexte, une couleur forte pour ce qui doit attirer l'œil.
- **Code feu tricolore** : vert (objectif atteint), orange (vigilance), rouge (alerte). Ajoute un pictogramme pour les daltoniens.
- **Alignement et espaces** : une grille régulière, des blocs aérés.
- **Titres explicites** : « CA mensuel 2026 vs objectif (en MRU) » plutôt que « Graphique 1 ».
- **Éviter le bruit** : pas de 3D, pas d'ombres, pas de quadrillage chargé (le *data-ink ratio* d'Edward Tufte).

## Quel graphique pour quel message ?

| Message | Graphique conseillé | À éviter |
|---|---|---|
| Une valeur clé | **carte KPI** (chiffre + variation) | graphique complexe |
| Avancement vers un objectif | **jauge**, **barre de progression**, *bullet chart* | camembert |
| Évolution dans le temps | **courbe** (ligne), aires | barres 3D |
| Comparaison entre catégories | **barres** (horizontales si libellés longs) | camembert à 8 parts |
| Part d'un tout | **barres empilées 100 %**, anneau (≤ 4 parts) | camembert 3D |
| Relation entre 2 variables | **nuage de points** | courbe |
| Répartition | **histogramme**, boîte à moustaches | barres |
| Données géographiques | **carte choroplèthe** | tableau long |
| Détail précis | **tableau** avec mise en forme conditionnelle | — |
| Décomposition d'un écart | **cascade** (*waterfall*) | barres simples |

> **Attention** Un axe vertical de barres doit **commencer à zéro**, sinon les écarts paraissent exagérés.

## Structure type d'un écran

1. **Bandeau** : titre, période, filtres (date, région, produit).
2. **Ligne de cartes KPI** : 4 à 6 chiffres clés avec variation et couleur.
3. **Graphique principal** : évolution dans le temps vs objectif.
4. **Graphiques secondaires** : répartition par catégorie, par région.
5. **Tableau de détail** en bas, pour ceux qui veulent creuser.

## Tableau de bord interactif

Les outils modernes permettent :

- les **filtres** et **segments** (*slicers*) ;
- le **drill-down** (descendre de l'année au mois au jour) ;
- les **info-bulles** détaillées ;
- les **alertes** automatiques par e-mail ;
- le **rafraîchissement** automatique des données.
