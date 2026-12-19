---
title: Classification (CAH et k-means)
summary: Regrouper les individus en classes homogènes avec la classification ascendante hiérarchique et les k-means.
keywords: [classification, clustering, cah, ward, dendrogramme, k-means, kmeans, centre, inertie intra, inertie inter, silhouette, coude, segmentation]
---

## Objectif

La **classification non supervisée** (*clustering*) regroupe les individus en **classes** telles que :

- les individus d'une même classe se **ressemblent** (classes homogènes) ;
- les classes sont **différentes** entre elles.

Applications : **segmentation de clientèle**, typologie d'étudiants, regroupement de régions.

> **Attention** Ne pas confondre avec la classification **supervisée** (arbre de décision, régression logistique), où les classes sont **connues à l'avance**.

## Mesurer la ressemblance

Distance **euclidienne** entre deux individus :

$$d(x_i, x_{i'}) = \sqrt{\sum_{j=1}^{p} (x_{ij} - x_{i'j})^2}$$

Autres distances : Manhattan, distance du khi-deux (données qualitatives).

> **À retenir** Toujours **centrer-réduire** les variables quantitatives avant de calculer des distances, sinon la variable à la plus grande échelle domine.

## Décomposition de l'inertie (théorème de Huygens)

$$\underbrace{I_{totale}}_{\text{fixe}} = \underbrace{I_{inter}}_{\text{entre les classes}} + \underbrace{I_{intra}}_{\text{dans les classes}}$$

Une bonne partition a une inertie **intra faible** et une inertie **inter élevée**. Indicateur de qualité : $R^2 = I_{inter} / I_{totale}$.

## La classification ascendante hiérarchique (CAH)

### Algorithme

1. Au départ, chaque individu forme sa propre classe ($n$ classes).
2. On calcule les distances entre toutes les classes.
3. On **fusionne** les deux classes les plus proches.
4. On recommence jusqu'à n'avoir qu'**une seule classe**.

Le résultat est un **dendrogramme** (arbre) : on le **coupe** à une certaine hauteur pour obtenir le nombre de classes.

### Critères d'agrégation (distance entre classes)

| Critère | Distance entre deux classes |
|---|---|
| Saut minimum (*single*) | distance entre les 2 points les plus proches → classes allongées (effet de chaîne) |
| Saut maximum (*complete*) | distance entre les 2 points les plus éloignés |
| Moyenne (*average*) | moyenne des distances |
| **Ward** | fusion qui **augmente le moins l'inertie intra** → classes compactes et équilibrées |

> **Astuce** Le critère de **Ward** est le plus utilisé : il est cohérent avec la décomposition de l'inertie et avec l'ACP.

### Où couper le dendrogramme ?

Là où il y a un **grand saut** de hauteur (de perte d'inertie inter) entre deux fusions successives.

## Les k-means (centres mobiles)

### Algorithme

1. Choisir le nombre de classes $k$.
2. Tirer $k$ **centres** initiaux au hasard.
3. **Affecter** chaque individu au centre le plus proche.
4. **Recalculer** chaque centre comme la moyenne des individus de sa classe.
5. Répéter 3–4 jusqu'à ce que les classes ne changent plus.

L'algorithme minimise l'inertie intra : $\sum_{k} \sum_{i \in C_k} \lVert x_i - \mu_k \rVert^2$.

### Choisir k

- **Méthode du coude** : tracer l'inertie intra en fonction de $k$, choisir le $k$ où la courbe « casse ».
- **Indice de silhouette** (entre −1 et 1) : plus il est proche de 1, mieux les individus sont classés.
- Le sens métier : des classes **interprétables**.

## CAH ou k-means ?

| | CAH | k-means |
|---|---|---|
| Nombre de classes | choisi **après**, grâce au dendrogramme | à fixer **avant** |
| Taille des données | petite à moyenne (coût en $n^2$) | grande |
| Résultat | stable | dépend des centres initiaux |
| Forme des classes | dépend du critère | plutôt sphériques |

**Stratégie mixte** classique : ACP → CAH (Ward) sur les premiers axes pour choisir $k$ → **consolidation** par k-means.

## Décrire les classes

Une fois les classes obtenues, on les **caractérise** : moyenne de chaque variable par classe (comparée à la moyenne générale), modalités sur-représentées, **parangon** (individu le plus proche du centre). Puis on donne un **nom** à chaque classe.

```python
from sklearn.preprocessing import StandardScaler
from sklearn.cluster import KMeans
from sklearn.metrics import silhouette_score
from scipy.cluster.hierarchy import linkage, dendrogram, fcluster

Z = StandardScaler().fit_transform(X)

# CAH avec Ward
arbre = linkage(Z, method="ward")
dendrogram(arbre)
classes_cah = fcluster(arbre, t=3, criterion="maxclust")

# k-means : choix de k
for k in range(2, 8):
    km = KMeans(n_clusters=k, n_init=10, random_state=0).fit(Z)
    print(k, round(km.inertia_, 1), round(silhouette_score(Z, km.labels_), 3))

df["classe"] = KMeans(n_clusters=3, n_init=10, random_state=0).fit_predict(Z)
df.groupby("classe").mean(numeric_only=True)   # profil des classes
```

```r
library(FactoMineR)
res.pca <- PCA(df, graph = FALSE, ncp = 5)
res.hcpc <- HCPC(res.pca, nb.clust = -1)   # CAH + consolidation automatique
res.hcpc$desc.var                          # description des classes
```
