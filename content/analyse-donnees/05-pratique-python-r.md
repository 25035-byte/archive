---
title: Mise en pratique avec Python et R
summary: Un projet d'analyse de données de A à Z — importation, exploration, visualisation, modélisation et restitution.
keywords: [python, pandas, matplotlib, seaborn, r, tidyverse, ggplot2, projet, visualisation, jupyter, pymongo]
---

## Les étapes d'un projet d'analyse

1. **Question** : que cherche-t-on à comprendre ou à décider ?
2. **Collecte** : fichiers CSV/Excel, base SQL, **MongoDB**, API, web.
3. **Nettoyage** : types, valeurs manquantes, doublons, valeurs aberrantes.
4. **Exploration** (EDA) : statistiques descriptives, graphiques, corrélations.
5. **Analyse / modélisation** : ACP, classification, régression, tests.
6. **Restitution** : rapport, **tableau de bord**, recommandations.

## Python : l'écosystème

| Bibliothèque | Rôle |
|---|---|
| `pandas` | manipulation de tableaux (DataFrame) |
| `numpy` | calcul numérique |
| `matplotlib`, `seaborn`, `plotly` | graphiques |
| `scipy.stats` | tests statistiques |
| `statsmodels` | économétrie, séries temporelles |
| `scikit-learn` | ACP, classification, apprentissage automatique |
| `pymongo` | lire des données depuis MongoDB |

### Manipuler un DataFrame

```python
import pandas as pd

df = pd.read_csv("ventes.csv", parse_dates=["date"])
df.head()
df.shape

df[df["ville"] == "Nouakchott"]                         # filtrer
df[["produit", "montant"]]                              # sélectionner
df.sort_values("montant", ascending=False)              # trier
df["mois"] = df["date"].dt.to_period("M")               # créer une colonne
df.groupby("categorie")["montant"].agg(["sum", "mean", "count"])
pd.pivot_table(df, values="montant", index="mois", columns="ville", aggfunc="sum")
pd.merge(df, clients, on="client_id", how="left")       # jointure
```

### Visualiser

```python
import seaborn as sns
import matplotlib.pyplot as plt

sns.histplot(df["montant"], kde=True)                   # distribution
sns.boxplot(data=df, x="categorie", y="montant")        # comparaison de groupes
sns.scatterplot(data=df, x="prix", y="quantite", hue="ville")
sns.heatmap(df.corr(numeric_only=True), annot=True, cmap="RdBu_r", vmin=-1, vmax=1)
df.groupby("mois")["montant"].sum().plot(marker="o")    # évolution
plt.show()
```

### Lire des données depuis MongoDB

```python
from pymongo import MongoClient
import pandas as pd

client = MongoClient("mongodb://localhost:27017")
db = client["boutique"]

# on peut faire l'agrégation directement dans MongoDB…
pipeline = [
    {"$group": {"_id": "$categorie", "ca": {"$sum": "$montant"}}},
    {"$sort": {"ca": -1}}
]
df_ca = pd.DataFrame(list(db.ventes.aggregate(pipeline)))

# …ou tout récupérer dans pandas
df = pd.DataFrame(list(db.ventes.find({}, {"_id": 0})))
```

## R : l'écosystème

| Package | Rôle |
|---|---|
| `tidyverse` (`dplyr`, `tidyr`, `readr`) | manipulation de données |
| `ggplot2` | graphiques |
| `FactoMineR`, `factoextra` | ACP, AFC, ACM, classification |
| `lmtest`, `car`, `sandwich` | tests économétriques |
| `forecast`, `tseries` | séries temporelles |
| `mongolite` | connexion à MongoDB |

```r
library(tidyverse)

df <- read_csv("ventes.csv")

df %>%
  filter(ville == "Nouakchott") %>%
  group_by(categorie) %>%
  summarise(ca = sum(montant), panier = mean(montant), n = n()) %>%
  arrange(desc(ca))

ggplot(df, aes(x = prix, y = quantite, colour = ville)) +
  geom_point() +
  geom_smooth(method = "lm") +
  labs(title = "Quantité vendue selon le prix")
```

## Bien choisir son analyse

| Question | Méthode |
|---|---|
| Résumer beaucoup de variables quantitatives | ACP |
| Lien entre 2 variables qualitatives | khi-deux + AFC |
| Analyser un questionnaire | ACM |
| Créer des groupes d'individus | CAH, k-means |
| Expliquer une variable quantitative | régression linéaire |
| Expliquer une variable binaire | logit / probit |
| Prévoir une série dans le temps | ARIMA |
| Comparer des moyennes de groupes | test t, ANOVA |

> **À retenir** Une bonne analyse se termine toujours par une **interprétation en langage clair** et des **recommandations** : le graphique ou le chiffre seul ne suffit pas.

> **Astuce** Travaille dans un **notebook** (Jupyter, Google Colab, RStudio/Quarto) : le code, les graphiques et ton interprétation restent ensemble.
