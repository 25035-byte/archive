---
title: AFC et ACM (variables qualitatives)
summary: Analyser un tableau de contingence avec l'AFC, plusieurs variables qualitatives avec l'ACM.
keywords: [afc, analyse factorielle des correspondances, acm, analyse des correspondances multiples, profil ligne, profil colonne, khi-deux, tableau disjonctif, burt]
---

## Quelle méthode factorielle choisir ?

| Données | Méthode |
|---|---|
| Variables **quantitatives** | **ACP** |
| **2** variables qualitatives (tableau de contingence) | **AFC** |
| **Plusieurs** variables qualitatives (enquête) | **ACM** |
| Variables quantitatives **et** qualitatives | **AFDM** |
| Groupes de variables | **AFM** |

## L'analyse factorielle des correspondances (AFC)

L'**AFC** étudie la **liaison entre deux variables qualitatives** croisées dans un **tableau de contingence** (ex. : filière × région d'origine).

### Profils

- **Profil ligne** $i$ : la répartition de la ligne en pourcentages : $\dfrac{n_{ij}}{n_{i\cdot}}$.
- **Profil colonne** $j$ : $\dfrac{n_{ij}}{n_{\cdot j}}$.
- **Profil moyen** : la répartition marginale (le total).

L'AFC compare les profils au profil moyen. Si les deux variables sont **indépendantes**, tous les profils sont égaux au profil moyen.

### Distance du khi-deux

$$d^2(i, i') = \sum_{j} \frac{1}{f_{\cdot j}} \left(\frac{f_{ij}}{f_{i\cdot}} - \frac{f_{i'j}}{f_{i'\cdot}}\right)^2$$

Elle pondère chaque colonne par l'inverse de son poids : les modalités rares ne sont pas écrasées.

### Inertie totale

$$I = \frac{\chi^2}{n} = \sum_{k} \lambda_k$$

L'inertie mesure l'**intensité de la liaison** entre les deux variables. En AFC, toutes les valeurs propres sont **inférieures à 1**, et le nombre d'axes est $\min(l, c) - 1$.

### Interprétation

- Lignes et colonnes sont représentées **sur le même graphique** (représentation simultanée).
- Deux modalités **lignes proches** ont des profils semblables (idem pour les colonnes).
- Une modalité ligne **proche** d'une modalité colonne : **attraction** (association plus fréquente qu'en cas d'indépendance).
- Se méfier des points près du centre : ils sont proches du profil moyen.
- Utiliser **contributions** et $\cos^2$ comme en ACP.

> **Exemple** Dans un tableau « filière × mention », si « IDS » est proche de « Très bien » sur le premier plan, les étudiants IDS obtiennent plus souvent la mention Très bien que la moyenne.

## L'analyse des correspondances multiples (ACM)

L'**ACM** généralise l'AFC à **plus de deux** variables qualitatives, typiquement les réponses à un **questionnaire**.

### Le tableau disjonctif complet

Chaque variable est découpée en indicatrices (une colonne par modalité, 1 si l'individu a cette modalité).

| Individu | Homme | Femme | IDS | Info | Satisfait | Non satisfait |
|---|---|---|---|---|---|---|
| 1 | 1 | 0 | 1 | 0 | 1 | 0 |
| 2 | 0 | 1 | 1 | 0 | 0 | 1 |
| 3 | 0 | 1 | 0 | 1 | 1 | 0 |

L'ACM est une AFC appliquée à ce tableau (ou au **tableau de Burt**, qui croise toutes les variables deux à deux).

### Propriétés

- Avec $p$ variables et $m$ modalités au total, l'inertie totale vaut $\dfrac{m}{p} - 1$.
- Les pourcentages d'inertie sont **faibles** par nature : on applique souvent la **correction de Benzécri**.
- Une modalité rare a une forte influence : regrouper les modalités de moins de 5 % d'effectif.

### Interprétation

- Deux **individus** proches ont choisi globalement les mêmes modalités.
- Deux **modalités** proches sont souvent choisies par les mêmes individus.
- Une modalité est au **barycentre** des individus qui l'ont choisie.
- On interprète un axe à partir des modalités qui y **contribuent le plus**.

## En pratique

```r
library(FactoMineR); library(factoextra)

# AFC sur un tableau de contingence
tab <- table(df$filiere, df$region)
chisq.test(tab)
afc <- CA(tab, graph = FALSE)
fviz_ca_biplot(afc, repel = TRUE)

# ACM sur un questionnaire
acm <- MCA(df[, c("sexe", "filiere", "satisfaction", "logement")], graph = FALSE)
fviz_mca_var(acm, repel = TRUE)
fviz_mca_ind(acm, habillage = "filiere")
```

```python
# pip install prince
import prince
afc = prince.CA(n_components=2).fit(pd.crosstab(df["filiere"], df["region"]))
acm = prince.MCA(n_components=2).fit(df[["sexe", "filiere", "satisfaction"]])
```
