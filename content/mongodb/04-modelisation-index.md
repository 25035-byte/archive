---
title: Modélisation et index
summary: Imbriquer ou référencer ? Créer les bons index et lire un plan d'exécution.
keywords: [modélisation, embedding, référence, imbrication, index, explain, schéma, validation]
---

## Imbriquer ou référencer ?

En MongoDB, on modélise **selon la façon dont l'application lit les données**, pas seulement selon leur structure.

| | Imbrication (*embedding*) | Référence (*referencing*) |
|---|---|---|
| Principe | le sous-objet est **dans** le document | on stocke l'`_id` de l'autre document |
| Lecture | 1 seule requête, rapide | jointure (`$lookup`) ou 2 requêtes |
| Mise à jour | données parfois dupliquées | une seule copie |
| Taille | limitée à 16 Mo par document | pas de limite |
| Idéal pour | relations **1–1** et **1–peu** | relations **1–beaucoup** et **N–N** |

### Exemple : imbrication (1–peu)

```javascript
// Un étudiant a quelques adresses : on imbrique
{
  _id: 1, nom: "Sidi",
  adresses: [
    { type: "domicile", ville: "Nouakchott" },
    { type: "stage",    ville: "Nouadhibou" }
  ]
}
```

### Exemple : référence (1–beaucoup)

```javascript
// Un produit a des milliers d'avis : on référence
// collection produits
{ _id: ObjectId("…p1"), nom: "Ordinateur", prix: 450000 }
// collection avis
{ _id: ObjectId("…a1"), produitId: ObjectId("…p1"), note: 5, texte: "Très bien" }
```

> **À retenir** Règle pratique : « ce qui est lu ensemble est stocké ensemble ». N'imbrique pas un tableau qui peut grandir sans limite.

## Validation de schéma

MongoDB est flexible, mais on peut imposer des règles avec `$jsonSchema` :

```javascript
db.createCollection("etudiants", {
  validator: { $jsonSchema: {
    bsonType: "object",
    required: ["nom", "filiere"],
    properties: {
      nom:     { bsonType: "string" },
      age:     { bsonType: "int", minimum: 16 },
      moyenne: { bsonType: "double", minimum: 0, maximum: 20 }
    }
  } }
})
```

## Les index

Sans index, MongoDB fait un **COLLSCAN** : il lit **tous** les documents. Un index (structure **B-tree**) permet un **IXSCAN** beaucoup plus rapide.

```javascript
db.etudiants.createIndex({ nom: 1 })                     // simple, croissant
db.etudiants.createIndex({ filiere: 1, moyenne: -1 })    // composé
db.etudiants.createIndex({ email: 1 }, { unique: true }) // unique
db.etudiants.createIndex({ competences: 1 })             // multiclé (tableau)
db.articles.createIndex({ contenu: "text" })             // texte intégral
db.lieux.createIndex({ position: "2dsphere" })           // géospatial
db.sessions.createIndex({ creeLe: 1 }, { expireAfterSeconds: 3600 }) // TTL

db.etudiants.getIndexes()
db.etudiants.dropIndex("nom_1")
```

### Règle ESR pour les index composés

Ordonne les champs ainsi : **E**galité → **S**ort (tri) → **R**ange (intervalle).

```javascript
// requête : { filiere: "IDS", age: { $gt: 20 } } triée par moyenne
db.etudiants.createIndex({ filiere: 1, moyenne: -1, age: 1 })
```

Un index composé `{ a: 1, b: 1, c: 1 }` sert aussi aux requêtes sur `a` et sur `a, b` (**préfixes**), mais pas sur `b` seul.

## Lire un plan d'exécution

```javascript
db.etudiants.find({ filiere: "IDS" }).explain("executionStats")
```

Ce qu'il faut regarder :

- `winningPlan.stage` : `COLLSCAN` (mauvais sur une grosse collection) ou `IXSCAN` (bon) ;
- `totalDocsExamined` comparé à `nReturned` : idéalement proches ;
- `executionTimeMillis`.

> **Attention** Chaque index accélère les lectures mais **ralentit les écritures** et occupe de la mémoire. Ne crée que les index utiles à tes requêtes fréquentes.
