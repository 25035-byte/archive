// Liste des matières de la spécialité IDS.
// Pour ajouter une matière : ajoute un objet ici et crée le dossier content/<id>/
module.exports = [
  {
    id: 'mongodb',
    title: 'MongoDB',
    tagline: 'Bases de données NoSQL orientées documents',
    description:
      "Documents BSON, requêtes CRUD, pipeline d'agrégation, modélisation, index, réplication et sharding.",
    color: '#13aa52',
    soft: '#e7f7ee',
    icon: 'leaf'
  },
  {
    id: 'tableau-de-bord',
    title: 'Tableau de bord',
    tagline: 'Pilotage, KPI et visualisation',
    description:
      'Rôle du tableau de bord, choix des indicateurs, règles de conception, outils BI et Balanced Scorecard.',
    color: '#2f6bff',
    soft: '#e8efff',
    icon: 'gauge'
  },
  {
    id: 'econometrie',
    title: 'Économétrie',
    tagline: 'Modéliser et tester les relations économiques',
    description:
      'Régression simple et multiple, MCO, tests, diagnostics, variables qualitatives, logit/probit et séries temporelles.',
    color: '#7a4dff',
    soft: '#f0ebff',
    icon: 'trend'
  },
  {
    id: 'analyse-donnees',
    title: 'Analyse de données',
    tagline: 'Explorer, réduire et classer',
    description:
      'Statistique descriptive, ACP, AFC, ACM, classification (CAH, k-means) et mise en pratique avec Python et R.',
    color: '#ff7a1a',
    soft: '#fff1e6',
    icon: 'scatter'
  }
];
