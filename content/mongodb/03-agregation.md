---
title: Le pipeline d'agrégation
summary: Transformer et résumer les données étape par étape avec $match, $group, $project, $lookup…
keywords: [agrégation, aggregate, pipeline, match, group, project, lookup, unwind, sort, sum, avg]
---

## Principe

Le **pipeline d'agrégation** fait passer les documents d'une collection dans une suite d'**étapes** (*stages*). Chaque étape reçoit les documents produits par la précédente, les transforme, puis les transmet à la suivante.

```javascript
db.collection.aggregate([
  { /* étape 1 */ },
  { /* étape 2 */ },
  ...
])
```

## Les étapes principales

| Étape | Rôle | Équivalent SQL |
|---|---|---|
| `$match` | filtrer | `WHERE` / `HAVING` |
| `$group` | regrouper et calculer | `GROUP BY` |
| `$project` | choisir / calculer des champs | `SELECT` |
| `$addFields` / `$set` | ajouter des champs | `SELECT …, expr AS x` |
| `$sort` | trier | `ORDER BY` |
| `$limit` / `$skip` | limiter / sauter | `LIMIT` / `OFFSET` |
| `$unwind` | « déplier » un tableau | — |
| `$lookup` | jointure avec une autre collection | `LEFT JOIN` |
| `$count` | compter | `COUNT(*)` |
| `$facet` | plusieurs pipelines en parallèle | — |
| `$out` / `$merge` | écrire le résultat dans une collection | `INSERT INTO … SELECT` |

## `$group` et les accumulateurs

`_id` indique la clé de regroupement (ou `null` pour tout regrouper).

```javascript
// Moyenne, min, max et effectif par filière
db.etudiants.aggregate([
  { $group: {
      _id: "$filiere",
      effectif: { $sum: 1 },
      moyenne:  { $avg: "$moyenne" },
      min:      { $min: "$moyenne" },
      max:      { $max: "$moyenne" },
      noms:     { $push: "$nom" }
  } },
  { $sort: { moyenne: -1 } }
])
```

Accumulateurs utiles : `$sum`, `$avg`, `$min`, `$max`, `$first`, `$last`, `$push`, `$addToSet`, `$stdDevPop`, `$stdDevSamp`.

> **À retenir** Dans une expression, `"$champ"` (avec le dollar) désigne **la valeur** du champ ; `"champ"` sans dollar est une simple chaîne.

## Exemple complet : ventes

Collection `ventes` : `{ produit, categorie, prix, quantite, date, ville }`.

```javascript
db.ventes.aggregate([
  // 1. ne garder que 2025
  { $match: { date: { $gte: ISODate("2025-01-01"), $lt: ISODate("2026-01-01") } } },
  // 2. calculer le chiffre d'affaires de chaque ligne
  { $addFields: { ca: { $multiply: ["$prix", "$quantite"] } } },
  // 3. regrouper par catégorie
  { $group: { _id: "$categorie", caTotal: { $sum: "$ca" }, nbVentes: { $sum: 1 } } },
  // 4. garder les catégories > 10 000
  { $match: { caTotal: { $gt: 10000 } } },
  // 5. présenter
  { $project: { _id: 0, categorie: "$_id", caTotal: 1, panierMoyen: { $round: [{ $divide: ["$caTotal", "$nbVentes"] }, 2] } } },
  { $sort: { caTotal: -1 } }
])
```

## `$unwind` : déplier un tableau

Un document avec un tableau de 3 éléments devient 3 documents.

```javascript
// Moyenne de chaque matière, tous étudiants confondus
db.etudiants.aggregate([
  { $unwind: "$notes" },
  { $group: { _id: "$notes.matiere", moyenne: { $avg: "$notes.note" } } }
])
```

## `$lookup` : la jointure

```javascript
db.commandes.aggregate([
  { $lookup: {
      from: "clients",           // collection à joindre
      localField: "clientId",    // champ dans commandes
      foreignField: "_id",       // champ dans clients
      as: "client"               // nom du tableau résultat
  } },
  { $unwind: "$client" },
  { $project: { montant: 1, "client.nom": 1, "client.ville": 1 } }
])
```

## Agrégation par date

```javascript
db.ventes.aggregate([
  { $group: {
      _id: { annee: { $year: "$date" }, mois: { $month: "$date" } },
      ca: { $sum: { $multiply: ["$prix", "$quantite"] } }
  } },
  { $sort: { "_id.annee": 1, "_id.mois": 1 } }
])
```

## Expressions conditionnelles

```javascript
{ $project: {
    nom: 1,
    mention: { $switch: {
      branches: [
        { case: { $gte: ["$moyenne", 16] }, then: "Très bien" },
        { case: { $gte: ["$moyenne", 14] }, then: "Bien" },
        { case: { $gte: ["$moyenne", 12] }, then: "Assez bien" },
        { case: { $gte: ["$moyenne", 10] }, then: "Passable" }
      ],
      default: "Ajourné"
    } },
    admis: { $cond: [{ $gte: ["$moyenne", 10] }, true, false] }
} }
```

> **Astuce** Place `$match` **le plus tôt possible** dans le pipeline : il réduit le nombre de documents et peut utiliser les index.
