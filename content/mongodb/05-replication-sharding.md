---
title: Réplication, sharding et connexion depuis Node.js
summary: Haute disponibilité avec les replica sets, passage à l'échelle avec le sharding, et utilisation dans une application.
keywords: [réplication, replica set, sharding, primaire, secondaire, shard key, node.js, mongoose, atlas]
---

## La réplication (replica set)

Un **replica set** est un groupe de serveurs `mongod` qui contiennent **les mêmes données**.

- **1 primaire** : reçoit toutes les écritures ;
- **des secondaires** : copient le journal des opérations (**oplog**) du primaire ;
- éventuellement un **arbitre** : vote, mais ne stocke pas de données.

Si le primaire tombe, les membres **élisent** automatiquement un nouveau primaire (il faut une **majorité**, d'où un nombre impair de votants, souvent 3).

> **À retenir** La réplication sert à la **haute disponibilité** et à la **tolérance aux pannes**, pas à augmenter la capacité d'écriture.

### Write concern et read preference

- `writeConcern: { w: "majority" }` : l'écriture est confirmée quand la majorité des membres l'a reçue (plus sûr).
- `readPreference: "secondaryPreferred"` : lire sur un secondaire si possible (données parfois légèrement en retard).

## Le sharding (partitionnement horizontal)

Quand une collection devient trop grande pour un seul serveur, on la **découpe** sur plusieurs **shards** (chaque shard est lui-même un replica set).

Composants :

- **shards** : stockent une partie des données ;
- **mongos** : routeur qui envoie chaque requête au bon shard ;
- **config servers** : gardent la carte de répartition des données (*chunks*).

### Choisir la clé de partitionnement (*shard key*)

Une bonne clé a :

- une **forte cardinalité** (beaucoup de valeurs différentes) ;
- une **répartition uniforme** des écritures ;
- une présence fréquente dans les **requêtes** (pour éviter d'interroger tous les shards).

```javascript
sh.enableSharding("boutique")
sh.shardCollection("boutique.commandes", { clientId: "hashed" })
```

> **Attention** Une clé monotone (date, `ObjectId` croissant) concentre toutes les nouvelles écritures sur un seul shard. Utilise alors une clé **hachée**.

| | Réplication | Sharding |
|---|---|---|
| But | disponibilité, sécurité | capacité, performance |
| Données sur chaque nœud | toutes | une partie |
| Montée en charge | lectures | lectures **et** écritures |

## Utiliser MongoDB depuis Node.js

### Avec le driver officiel

```javascript
// npm install mongodb
const { MongoClient } = require("mongodb");
const client = new MongoClient(process.env.MONGODB_URI);

async function main() {
  await client.connect();
  const db = client.db("universite");
  const etudiants = db.collection("etudiants");

  await etudiants.insertOne({ nom: "Sidi", filiere: "IDS", moyenne: 15 });
  const top = await etudiants.find({ moyenne: { $gte: 14 } }).sort({ moyenne: -1 }).toArray();
  console.log(top);

  await client.close();
}
main();
```

### Avec Mongoose (schémas + modèles)

```javascript
// npm install mongoose
const mongoose = require("mongoose");
await mongoose.connect(process.env.MONGODB_URI);

const Etudiant = mongoose.model("Etudiant", new mongoose.Schema({
  nom:     { type: String, required: true },
  filiere: { type: String, enum: ["IDS", "Info"] },
  moyenne: { type: Number, min: 0, max: 20 }
}, { timestamps: true }));

await Etudiant.create({ nom: "Mariem", filiere: "IDS", moyenne: 16 });
const liste = await Etudiant.find({ filiere: "IDS" }).select("nom moyenne");
```

> **Astuce** **MongoDB Atlas** propose une base gratuite (M0) en ligne : idéal pour un projet hébergé sur Vercel. Mets l'URI de connexion dans une variable d'environnement `MONGODB_URI`, jamais dans le code.
