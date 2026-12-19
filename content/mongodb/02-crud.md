---
title: Opérations CRUD
summary: Créer, lire, modifier et supprimer des documents, avec les opérateurs de requête.
keywords: [crud, insert, find, update, delete, opérateurs, projection, filtre, sort, limit]
---

CRUD = **C**reate, **R**ead, **U**pdate, **D**elete. Toutes les opérations s'écrivent sous la forme `db.<collection>.<méthode>(...)`.

## Create — insérer

```javascript
db.etudiants.insertOne({ nom: "Sidi", age: 23, filiere: "IDS", moyenne: 14.5 })

db.etudiants.insertMany([
  { nom: "Mariem", age: 22, filiere: "IDS", moyenne: 16 },
  { nom: "Ahmed",  age: 24, filiere: "Info", moyenne: 11 },
  { nom: "Fatma",  age: 21, filiere: "IDS", moyenne: 9.5 }
])
```

## Read — lire

```javascript
db.etudiants.find()                         // tous les documents
db.etudiants.find({ filiere: "IDS" })       // filtre d'égalité
db.etudiants.findOne({ nom: "Sidi" })       // le premier qui correspond
```

### Opérateurs de comparaison

| Opérateur | Sens | Exemple |
|---|---|---|
| `$eq` / `$ne` | égal / différent | `{ filiere: { $ne: "Info" } }` |
| `$gt` / `$gte` | > / ≥ | `{ moyenne: { $gte: 10 } }` |
| `$lt` / `$lte` | < / ≤ | `{ age: { $lt: 23 } }` |
| `$in` / `$nin` | dans / hors d'une liste | `{ filiere: { $in: ["IDS", "Info"] } }` |

### Opérateurs logiques

```javascript
// ET implicite : plusieurs champs dans le même filtre
db.etudiants.find({ filiere: "IDS", moyenne: { $gte: 10 } })

// OU
db.etudiants.find({ $or: [ { age: { $lt: 22 } }, { moyenne: { $gt: 15 } } ] })

// NON
db.etudiants.find({ moyenne: { $not: { $gte: 10 } } })
```

### Opérateurs sur les champs et tableaux

```javascript
db.etudiants.find({ telephone: { $exists: true } })   // le champ existe
db.etudiants.find({ age: { $type: "int" } })          // type BSON
db.etudiants.find({ nom: { $regex: /^M/ } })          // expression régulière
db.etudiants.find({ "adresse.ville": "Nouakchott" })  // sous-document (notation pointée)
db.etudiants.find({ competences: "Python" })          // le tableau contient "Python"
db.etudiants.find({ competences: { $all: ["Python", "R"] } })
db.etudiants.find({ competences: { $size: 3 } })
db.etudiants.find({ notes: { $elemMatch: { matiere: "MongoDB", note: { $gte: 15 } } } })
```

### Projection, tri, pagination

```javascript
// 2e argument = projection : 1 pour garder, 0 pour exclure
db.etudiants.find({ filiere: "IDS" }, { nom: 1, moyenne: 1, _id: 0 })

db.etudiants.find().sort({ moyenne: -1 })      // -1 décroissant, 1 croissant
db.etudiants.find().sort({ moyenne: -1 }).limit(3)   // top 3
db.etudiants.find().skip(10).limit(10)         // page 2 de 10 éléments
db.etudiants.countDocuments({ filiere: "IDS" })
db.etudiants.distinct("filiere")
```

## Update — modifier

```javascript
db.etudiants.updateOne(
  { nom: "Sidi" },                 // filtre
  { $set: { moyenne: 15 } }        // modification
)

db.etudiants.updateMany(
  { filiere: "IDS" },
  { $inc: { age: 1 } }             // incrémenter
)
```

### Opérateurs de mise à jour

| Opérateur | Rôle |
|---|---|
| `$set` | fixe la valeur d'un champ (le crée s'il n'existe pas) |
| `$unset` | supprime un champ |
| `$inc` | ajoute un nombre |
| `$mul` | multiplie |
| `$rename` | renomme un champ |
| `$push` | ajoute un élément à un tableau |
| `$addToSet` | ajoute s'il n'existe pas déjà |
| `$pull` | retire les éléments correspondant à une condition |
| `$pop` | retire le premier (-1) ou le dernier (1) élément |

```javascript
db.etudiants.updateOne({ nom: "Mariem" }, { $push: { competences: "Power BI" } })
db.etudiants.updateOne({ nom: "Mariem" }, { $pull: { competences: "Excel" } })

// upsert : insère si rien ne correspond
db.etudiants.updateOne({ nom: "Omar" }, { $set: { filiere: "IDS" } }, { upsert: true })

// remplacer tout le document (sauf _id)
db.etudiants.replaceOne({ nom: "Ahmed" }, { nom: "Ahmed", filiere: "IDS", age: 24 })
```

> **Attention** `updateOne({…}, { moyenne: 15 })` sans opérateur `$set` est refusé par `mongosh` : utilise `replaceOne` si tu veux remplacer le document entier.

## Delete — supprimer

```javascript
db.etudiants.deleteOne({ nom: "Fatma" })
db.etudiants.deleteMany({ moyenne: { $lt: 5 } })
db.etudiants.deleteMany({})          // vide la collection
db.etudiants.drop()                  // supprime la collection
```

## Équivalences SQL ↔ MongoDB

| SQL | MongoDB |
|---|---|
| `SELECT * FROM etudiants WHERE age > 22` | `db.etudiants.find({ age: { $gt: 22 } })` |
| `SELECT nom FROM etudiants` | `db.etudiants.find({}, { nom: 1, _id: 0 })` |
| `UPDATE etudiants SET age = 25 WHERE nom = 'Sidi'` | `db.etudiants.updateOne({ nom: "Sidi" }, { $set: { age: 25 } })` |
| `DELETE FROM etudiants WHERE age < 18` | `db.etudiants.deleteMany({ age: { $lt: 18 } })` |
| `SELECT COUNT(*) FROM etudiants` | `db.etudiants.countDocuments({})` |
