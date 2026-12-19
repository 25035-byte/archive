---
title: Analyse en composantes principales (ACP)
summary: Réduire la dimension d'un tableau de variables quantitatives, choisir les axes et interpréter les graphiques.
keywords: [acp, composantes principales, valeur propre, inertie, cercle des corrélations, kaiser, coude, cos2, contribution, réduction de dimension]
---

## Objectif

L'**ACP** s'applique à un tableau **individus × variables quantitatives**. Elle cherche à :

- **résumer** l'information de $p$ variables corrélées en un petit nombre de **composantes principales** non corrélées ;
- **visualiser** les ressemblances entre individus et les liaisons entre variables sur des plans (2D) ;
- **réduire la dimension** avant une autre méthode (classification, régression).

> **À retenir** L'ACP cherche les directions (axes) qui conservent **le maximum de variance** (inertie) du nuage de points.

## ACP normée ou non normée ?

- **ACP normée** (la plus courante) : on travaille sur les variables **centrées-réduites**, donc sur la **matrice de corrélation**. Indispensable si les unités diffèrent (âge en années, revenu en MRU).
- **ACP non normée** : sur la matrice de covariance, si toutes les variables ont la même unité.

## Principe mathématique

1. Centrer-réduire les données : matrice $Z$ ($n \times p$).
2. Calculer la matrice de corrélation $R = \frac{1}{n} Z'Z$.
3. Diagonaliser $R$ : **valeurs propres** $\lambda_1 \ge \lambda_2 \ge \dots \ge \lambda_p$ et **vecteurs propres** $u_1, \dots, u_p$.
4. Coordonnées des individus sur l'axe $k$ (composante principale) : $F_k = Z u_k$.

Propriétés :

$$\sum_{k=1}^{p} \lambda_k = p \quad \text{(inertie totale en ACP normée)}$$

$$\text{Part d'inertie de l'axe } k = \frac{\lambda_k}{\sum_j \lambda_j} = \frac{\lambda_k}{p}$$

## Combien d'axes garder ?

- **Critère de Kaiser** : garder les axes avec $\lambda_k > 1$ (en ACP normée : l'axe résume plus qu'une variable d'origine).
- **Critère du coude** : sur l'**éboulis des valeurs propres** (*scree plot*), s'arrêter avant la cassure.
- **Inertie cumulée** : garder assez d'axes pour atteindre 70 à 80 % de l'inertie.

| Axe | Valeur propre | % inertie | % cumulé |
|---|---|---|---|
| 1 | 3,20 | 53,3 % | 53,3 % |
| 2 | 1,45 | 24,2 % | 77,5 % |
| 3 | 0,70 | 11,7 % | 89,2 % |
| … | … | … | … |

Ici ($p = 6$), on garde **2 axes** (Kaiser et 77,5 % d'inertie).

## Interpréter les variables : le cercle des corrélations

La coordonnée d'une variable $j$ sur l'axe $k$ est sa **corrélation** avec la composante : $r(X_j, F_k) = \sqrt{\lambda_k}\, u_{jk}$.

- Une variable **proche du cercle** est bien représentée sur le plan.
- Deux variables **proches** l'une de l'autre sont **corrélées positivement**.
- Deux variables **opposées** sont **corrélées négativement**.
- Deux variables à **angle droit** sont **non corrélées**.
- Une variable **près du centre** est mal représentée : ne pas l'interpréter.

> **Exemple** Si « note en maths », « note en économétrie » et « note en statistique » sont toutes à droite près du cercle sur l'axe 1, cet axe peut s'interpréter comme un axe « **niveau en matières quantitatives** ».

## Interpréter les individus

- Des individus **proches** sur le plan ont des profils semblables.
- Un individu à droite de l'axe 1 a des valeurs élevées pour les variables corrélées positivement à cet axe.

### Indicateurs d'aide à l'interprétation

- **Contribution** d'un individu à un axe : $CTR = \dfrac{F_{ik}^2}{n\,\lambda_k}$. Les individus à forte contribution « construisent » l'axe.
- **Qualité de représentation** ($\cos^2$) : part de la distance de l'individu au centre expliquée par l'axe. Interpréter seulement les points avec un $\cos^2$ élevé sur le plan.

## Individus et variables supplémentaires

On peut projeter des éléments qui **ne participent pas** au calcul des axes (individus nouveaux, variable qualitative comme la filière) pour **enrichir l'interprétation**.

## En pratique

```python
import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.decomposition import PCA

X = df[["maths", "stat", "econometrie", "info", "anglais", "economie"]]
Z = StandardScaler().fit_transform(X)
acp = PCA().fit(Z)

print(acp.explained_variance_)          # valeurs propres
print(acp.explained_variance_ratio_)    # % d'inertie
coords = acp.transform(Z)[:, :2]        # coordonnées des individus (axes 1 et 2)
corr_var = acp.components_.T * (acp.explained_variance_ ** 0.5)  # cercle des corrélations
```

```r
library(FactoMineR); library(factoextra)
res <- PCA(df[, 1:6], scale.unit = TRUE, graph = FALSE)
res$eig                              # valeurs propres
fviz_eig(res)                        # éboulis
fviz_pca_var(res)                    # cercle des corrélations
fviz_pca_ind(res, col.ind = "cos2")  # individus
```

> **Astuce** La méthode la plus utilisée en cours et en examen est **FactoMineR** (R) : ses sorties donnent directement les contributions et les $\cos^2$.
