---
title: Les outils de BI (Power BI, Excel, Tableau…)
summary: Chaîne décisionnelle, ETL, modèle en étoile, et premières mesures DAX dans Power BI.
keywords: [power bi, excel, tableau, bi, etl, entrepôt de données, dax, modèle en étoile, olap, power query, metabase]
---

## La chaîne décisionnelle (BI)

La **Business Intelligence** (informatique décisionnelle) transforme les données brutes en information utile à la décision.

1. **Sources** : ERP, CRM, fichiers Excel, bases SQL/NoSQL, API.
2. **ETL** (*Extract, Transform, Load*) : extraire, nettoyer, transformer, charger.
3. **Entrepôt de données** (*data warehouse*) ou **datamart** : données historisées, organisées pour l'analyse.
4. **Analyse** : cubes **OLAP**, requêtes, statistiques.
5. **Restitution** : tableaux de bord, rapports, alertes.

## Le modèle en étoile

Le modèle de référence pour l'analyse :

- une **table de faits** au centre : les mesures numériques (montant, quantité) et les clés étrangères ;
- des **tables de dimensions** autour : les axes d'analyse (Date, Produit, Client, Magasin).

```text
            Dim_Date
               |
Dim_Produit — Faits_Ventes — Dim_Client
               |
           Dim_Magasin
```

Le **modèle en flocon** normalise les dimensions (ex. : Produit → Catégorie → Rayon). Il économise de l'espace mais complique les requêtes.

### Opérations OLAP

| Opération | Effet |
|---|---|
| **Drill-down** | descendre dans le détail (année → mois) |
| **Roll-up** | agréger (mois → année) |
| **Slice** | fixer une dimension (seulement 2026) |
| **Dice** | sous-cube sur plusieurs dimensions |
| **Pivot** | permuter les axes |

## Comparatif des outils

| Outil | Points forts | Limites |
|---|---|---|
| **Excel** | partout, tableaux croisés dynamiques, Power Query | volume limité, partage difficile |
| **Power BI** | gratuit en version Desktop, DAX puissant, intégration Microsoft | Windows pour l'éditeur, licence pour partager |
| **Tableau** | visualisation très riche, intuitif | coûteux |
| **Looker Studio** | gratuit, en ligne, Google | moins de calculs avancés |
| **Metabase / Superset** | open source, connecté aux bases SQL et MongoDB | à héberger soi-même |
| **Qlik Sense** | moteur associatif | coûteux |

## Power BI : le flux de travail

1. **Obtenir les données** (Excel, SQL Server, MongoDB, Web…).
2. **Power Query** : nettoyer (types, valeurs manquantes, fusion, colonnes calculées en langage M).
3. **Modélisation** : créer les relations entre tables (modèle en étoile), une **table de dates**.
4. **DAX** : écrire les mesures.
5. **Rapport** : visuels, filtres, segments.
6. **Publier** sur Power BI Service et partager.

## Les bases du DAX

Une **colonne calculée** est évaluée ligne par ligne et stockée ; une **mesure** est calculée à la volée selon les filtres du visuel. Pour les KPI, on utilise surtout des **mesures**.

```text
CA Total = SUM(Ventes[Montant])

Nb Commandes = DISTINCTCOUNT(Ventes[IdCommande])

Panier Moyen = DIVIDE([CA Total], [Nb Commandes])

CA N-1 = CALCULATE([CA Total], SAMEPERIODLASTYEAR('Date'[Date]))

Évolution % = DIVIDE([CA Total] - [CA N-1], [CA N-1])

CA Cumulé = TOTALYTD([CA Total], 'Date'[Date])

CA Nord = CALCULATE([CA Total], Clients[Région] = "Nord")

Taux Réalisation = DIVIDE([CA Total], SUM(Objectifs[Objectif]))
```

> **À retenir** `CALCULATE` est la fonction centrale du DAX : elle évalue une expression en **modifiant le contexte de filtre**.

> **Astuce** Utilise `DIVIDE(a, b)` plutôt que `a / b` : il renvoie vide au lieu d'une erreur quand le dénominateur vaut zéro.

## Excel : le minimum à savoir

- **Tableaux croisés dynamiques** (TCD) et graphiques croisés.
- **Segments** et **chronologies** pour filtrer.
- Fonctions : `SOMME.SI.ENS`, `NB.SI.ENS`, `RECHERCHEX`, `MOYENNE.SI`.
- **Mise en forme conditionnelle** : jeux d'icônes, barres de données.
- **Graphiques sparkline** dans les cellules.
