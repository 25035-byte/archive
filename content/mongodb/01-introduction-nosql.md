---
title: Introduction au NoSQL et à MongoDB
summary: Pourquoi le NoSQL existe, les 4 familles, et le modèle document de MongoDB.
keywords: [nosql, document, bson, collection, base, théorème cap, json]
---

## Pourquoi le NoSQL ?

Les bases relationnelles (SQL) organisent les données en **tables** liées par des **clés étrangères**, avec un schéma fixe. Elles sont excellentes pour la cohérence, mais deviennent difficiles quand :

- les données sont **très volumineuses** (Big Data) et doivent être réparties sur plusieurs serveurs ;
- la structure **change souvent** (données semi-structurées, champs optionnels) ;
- on a besoin de **lectures/écritures très rapides** à grande échelle.

Le terme **NoSQL** signifie *Not Only SQL* : ce sont des bases qui abandonnent une partie des contraintes relationnelles pour gagner en **souplesse** et en **passage à l'échelle horizontal** (ajouter des machines plutôt qu'une machine plus puissante).

## Les 4 familles de bases NoSQL

| Famille | Principe | Exemples | Usage typique |
|---|---|---|---|
| Clé–valeur | Une clé → une valeur opaque | Redis, DynamoDB | Cache, sessions |
| Document | Une clé → un document JSON structuré | **MongoDB**, CouchDB | Applications web, catalogues |
| Colonnes | Données stockées par familles de colonnes | Cassandra, HBase | Séries massives, logs |
| Graphe | Nœuds + relations | Neo4j | Réseaux sociaux, recommandations |

## Le théorème CAP

Dans un système distribué, on ne peut garantir simultanément que **deux** des trois propriétés suivantes :

- **C**ohérence (Consistency) : tous les nœuds voient la même donnée au même moment ;
- **D**isponibilité (Availability) : chaque requête reçoit une réponse ;
- **T**olérance au partitionnement (Partition tolerance) : le système continue malgré une coupure réseau.

> **À retenir** Comme la partition réseau est inévitable, on choisit en pratique entre **CP** (MongoDB par défaut, HBase) et **AP** (Cassandra, CouchDB).

On oppose aussi **ACID** (SQL : Atomicité, Cohérence, Isolation, Durabilité) à **BASE** (NoSQL : *Basically Available, Soft state, Eventually consistent*). Depuis la version 4.0, MongoDB supporte aussi les **transactions ACID multi-documents**.

## Le modèle document de MongoDB

MongoDB stocke des **documents** au format **BSON** (*Binary JSON*), regroupés dans des **collections**, elles-mêmes dans des **bases**.

| SQL | MongoDB |
|---|---|
| Base de données | Base de données |
| Table | Collection |
| Ligne (tuple) | Document |
| Colonne | Champ |
| Jointure | Document imbriqué ou `$lookup` |
| Clé primaire | `_id` |

Exemple de document :

```javascript
{
  _id: ObjectId("65a1f0c2e4b0a1b2c3d4e5f6"),
  nom: "Sidi",
  age: 23,
  filiere: "IDS",
  notes: [ { matiere: "MongoDB", note: 16 }, { matiere: "Économétrie", note: 14 } ],
  adresse: { ville: "Nouakchott", pays: "Mauritanie" }
}
```

Points importants :

- `_id` est **obligatoire et unique** ; s'il est absent, MongoDB génère un `ObjectId` (12 octets : horodatage + identifiant machine + compteur).
- Un document peut contenir des **tableaux** et des **sous-documents**.
- Deux documents d'une même collection peuvent avoir des **champs différents** (schéma flexible).
- Taille maximale d'un document : **16 Mo**.

## Les types BSON courants

`String`, `Int32`, `Int64`, `Double`, `Decimal128`, `Boolean`, `Date`, `ObjectId`, `Array`, `Object` (sous-document), `Null`.

## Premiers pas dans le shell `mongosh`

```javascript
show dbs                 // lister les bases
use universite           // choisir (ou créer) une base
show collections         // lister les collections
db.etudiants.insertOne({ nom: "Aminata", filiere: "IDS" })
db.etudiants.find()
```

> **Astuce** Une base et une collection sont créées automatiquement au premier document inséré.
