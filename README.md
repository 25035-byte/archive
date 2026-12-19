# Archive · Spécialité IDS

Application **Node.js (Express + EJS)** qui regroupe tous les cours de la spécialité IDS :

| Matière | Chapitres |
|---|---|
| MongoDB | NoSQL, CRUD, agrégation, modélisation & index, réplication & sharding |
| Tableau de bord | rôle, KPI, conception & visualisation, outils BI (Power BI, DAX), Balanced Scorecard |
| Économétrie | régression simple, régression multiple & tests, diagnostics, logit/probit, séries temporelles |
| Analyse de données | statistique descriptive, ACP, AFC/ACM, classification (CAH, k-means), pratique Python/R |

Fonctionnalités : formules mathématiques (KaTeX), code coloré avec bouton « Copier », sommaire de chaque chapitre, recherche instantanée (touche `/`), quiz corrigés par matière, progression de lecture sauvegardée, mode sombre, affichage mobile.

## Rapport de projet

Le rapport complet (contexte, architecture, contenu, UX/UI, PWA, déploiement, tests) est disponible ici : [docs/rapport-projet-archive.pdf](docs/rapport-projet-archive.pdf).

Application en ligne : https://archive-silk-six.vercel.app

## Application sur téléphone

Archive est une **application installable (PWA)** : une fois le site en ligne, ouvre-le sur ton téléphone et va sur la page **/installer**.

- **Android (Chrome)** : bouton « Installer maintenant », ou menu ⋮ → « Installer l'application ».
- **iPhone (Safari)** : bouton Partager → « Sur l'écran d'accueil ».

L'appli s'ouvre en plein écran avec sa propre icône, et tous les cours et quiz restent disponibles **hors connexion** (service worker généré par `lib/service-worker.js`).

## Lancer en local

```bash
npm install
npm run dev      # http://localhost:3000
```

## Ajouter ou modifier un cours

Les cours sont de simples fichiers **Markdown** dans `content/<matiere>/` :

```markdown
---
title: Titre du chapitre
summary: Une phrase de résumé.
keywords: [mot1, mot2]
---

## Une section

Du texte, des tableaux, du `code`, des formules $R^2$ ou $$\hat{\beta} = (X'X)^{-1}X'Y$$

> **À retenir** Un encadré (aussi : Attention, Exemple, Astuce, Définition).
```

- Le numéro au début du nom de fichier (`01-`, `02-`…) donne l'ordre des chapitres.
- Le quiz d'une matière est dans `content/<matiere>/quiz.json` (`answer` = index de la bonne réponse, à partir de 0).
- Pour ajouter une matière : un objet dans `lib/subjects.js` + un dossier dans `content/`.

## Déploiement sur Vercel

Le projet est prêt : `api/index.js` exporte l'application Express et `vercel.json` redirige toutes les routes vers elle. Il suffit d'importer le dépôt dans Vercel (si le projet est dans un sous-dossier, choisir ce dossier comme **Root Directory**).

## Structure

```text
app.js            application Express (routes)
server.js         lancement local
api/index.js      point d'entrée Vercel
lib/content.js    lecture des cours Markdown, formules, recherche
lib/subjects.js   liste des matières
views/            pages EJS
public/           CSS, JavaScript, polices KaTeX
content/          les cours et les quiz
```
