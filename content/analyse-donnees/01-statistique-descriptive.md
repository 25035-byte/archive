---
title: Statistique descriptive et préparation des données
summary: Types de variables, indicateurs de position et de dispersion, corrélation, tableaux croisés et nettoyage des données.
keywords: [statistique descriptive, moyenne, médiane, variance, écart-type, quartile, corrélation, pearson, khi-deux, valeurs manquantes, outliers, centrage, réduction]
---

## Vocabulaire

- **Population** : ensemble étudié ; **individu** (ou observation) : un élément ; **échantillon** : sous-ensemble observé.
- **Variable** : caractéristique mesurée sur chaque individu.
- Les données forment un **tableau individus × variables** (n lignes, p colonnes).

| Type de variable | Sous-type | Exemple |
|---|---|---|
| **Quantitative** | continue | taille, revenu |
| | discrète | nombre d'enfants |
| **Qualitative** | nominale | couleur, région |
| | ordinale | niveau d'études, satisfaction |

## Indicateurs de position

$$\bar{x} = \frac{1}{n}\sum_{i=1}^{n} x_i$$

- **Médiane** : valeur qui partage la série ordonnée en deux moitiés (robuste aux valeurs extrêmes).
- **Mode** : valeur la plus fréquente.
- **Quartiles** $Q_1$, $Q_2$ (= médiane), $Q_3$ : 25 %, 50 %, 75 % des observations.

## Indicateurs de dispersion

$$s^2 = \frac{1}{n-1}\sum_{i=1}^{n} (x_i - \bar{x})^2 \qquad s = \sqrt{s^2}$$

- **Étendue** : max − min.
- **Écart interquartile** : $IQR = Q_3 - Q_1$.
- **Coefficient de variation** : $CV = s / \bar{x}$ (compare la dispersion de variables d'unités différentes).

### Forme de la distribution

- **Asymétrie** (*skewness*) : > 0 étalée à droite, < 0 étalée à gauche.
- **Aplatissement** (*kurtosis*) : comparé à 3 pour la loi normale.

### Valeurs aberrantes (règle de Tukey)

Une valeur est suspecte si elle est hors de $[Q_1 - 1{,}5\,IQR \; ; \; Q_3 + 1{,}5\,IQR]$. On les visualise avec une **boîte à moustaches** (*boxplot*).

## Liaison entre deux variables

### Deux variables quantitatives : corrélation de Pearson

$$r_{XY} = \frac{\operatorname{Cov}(X, Y)}{s_X\, s_Y} = \frac{\sum (x_i - \bar{x})(y_i - \bar{y})}{\sqrt{\sum (x_i - \bar{x})^2 \sum (y_i - \bar{y})^2}} \qquad -1 \le r \le 1$$

| Valeur de $r$ | Interprétation |
|---|---|
| proche de +1 | liaison linéaire positive forte |
| proche de −1 | liaison linéaire négative forte |
| proche de 0 | pas de liaison **linéaire** (il peut exister une liaison non linéaire) |

La corrélation de **Spearman** (sur les rangs) mesure une liaison **monotone** et résiste aux valeurs extrêmes.

### Deux variables qualitatives : tableau de contingence et khi-deux

$$\chi^2 = \sum_{i}\sum_{j} \frac{(n_{ij} - e_{ij})^2}{e_{ij}} \qquad e_{ij} = \frac{n_{i\cdot}\, n_{\cdot j}}{n}$$

$H_0$ : indépendance. Degrés de liberté : $(l - 1)(c - 1)$. Intensité de la liaison : **V de Cramér** $V = \sqrt{\dfrac{\chi^2}{n \,(\min(l, c) - 1)}}$.

### Une quantitative et une qualitative

Comparer les moyennes par groupe : **boxplots** côte à côte, **rapport de corrélation** $\eta^2$, test **ANOVA**.

## Préparer les données

1. **Valeurs manquantes** : supprimer les lignes, ou imputer (moyenne, médiane, mode, plus proches voisins).
2. **Doublons** : les repérer et les supprimer.
3. **Valeurs aberrantes** : vérifier (erreur de saisie ?), corriger, ou traiter à part.
4. **Types** : convertir dates, nombres, catégories.
5. **Transformations** : logarithme pour les variables très asymétriques.
6. **Centrage-réduction** (standardisation) :

$$z_i = \frac{x_i - \bar{x}}{s}$$

Indispensable quand les variables ont des **unités différentes** (ACP normée, k-means).

7. **Encodage** des qualitatives : *one-hot* (indicatrices) ou codage ordinal.

```python
import pandas as pd
df = pd.read_csv("etudiants.csv")
df.info()                      # types et valeurs manquantes
df.describe()                  # moyenne, écart-type, quartiles
df["filiere"].value_counts()
df.isna().sum()
df = df.drop_duplicates()
df["revenu"] = df["revenu"].fillna(df["revenu"].median())
df.corr(numeric_only=True)     # matrice de corrélation
pd.crosstab(df["sexe"], df["filiere"])

from scipy.stats import chi2_contingency
chi2, p, ddl, attendus = chi2_contingency(pd.crosstab(df["sexe"], df["filiere"]))
```
