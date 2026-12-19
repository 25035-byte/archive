---
title: Introduction et régression linéaire simple
summary: Démarche économétrique, modèle Y = β₀ + β₁X + ε, estimateurs des MCO et coefficient de détermination.
keywords: [économétrie, régression simple, mco, moindres carrés ordinaires, ols, pente, constante, r2, résidu, corrélation]
---

## Qu'est-ce que l'économétrie ?

L'**économétrie** applique les méthodes **statistiques** aux données **économiques** pour :

1. **quantifier** une relation (de combien la consommation augmente-t-elle quand le revenu augmente de 1 ?) ;
2. **tester** une théorie (la demande baisse-t-elle vraiment quand le prix augmente ?) ;
3. **prévoir** (quelle sera l'inflation l'an prochain ?).

### La démarche

Théorie économique → modèle mathématique → **modèle économétrique** (ajout d'un terme d'erreur) → collecte des données → **estimation** → **tests** et validation → prévision / décision.

### Types de données

| Type | Description | Exemple |
|---|---|---|
| Coupe transversale | plusieurs individus, une date | revenus de 500 ménages en 2025 |
| Série temporelle | un individu, plusieurs dates | PIB de la Mauritanie 1990–2025 |
| Panel | plusieurs individus, plusieurs dates | PIB de 15 pays sur 20 ans |

## Le modèle de régression simple

$$Y_i = \beta_0 + \beta_1 X_i + \varepsilon_i \qquad i = 1, \dots, n$$

- $Y$ : variable **expliquée** (endogène, dépendante) ;
- $X$ : variable **explicative** (exogène, indépendante) ;
- $\beta_0$ : **constante** (ordonnée à l'origine) ;
- $\beta_1$ : **pente** — variation de $Y$ quand $X$ augmente d'une unité ;
- $\varepsilon_i$ : **terme d'erreur** (aléa) — tout ce que $X$ n'explique pas.

> **Exemple** Fonction de consommation keynésienne : $C_i = \beta_0 + \beta_1 R_i + \varepsilon_i$, où $\beta_1$ est la **propension marginale à consommer** (attendue entre 0 et 1).

## Les moindres carrés ordinaires (MCO)

On cherche la droite qui **minimise la somme des carrés des résidus** :

$$\min_{\beta_0,\,\beta_1} \; S = \sum_{i=1}^{n} e_i^2 = \sum_{i=1}^{n} \left(Y_i - \beta_0 - \beta_1 X_i\right)^2$$

En annulant les dérivées partielles, on obtient :

$$\hat{\beta}_1 = \frac{\sum (X_i - \bar{X})(Y_i - \bar{Y})}{\sum (X_i - \bar{X})^2} = \frac{\operatorname{Cov}(X, Y)}{\operatorname{Var}(X)}$$

$$\hat{\beta}_0 = \bar{Y} - \hat{\beta}_1 \bar{X}$$

> **À retenir** La droite des MCO passe toujours par le **point moyen** $(\bar{X}, \bar{Y})$, et la somme des résidus est nulle : $\sum e_i = 0$.

Valeurs ajustées et résidus :

$$\hat{Y}_i = \hat{\beta}_0 + \hat{\beta}_1 X_i \qquad e_i = Y_i - \hat{Y}_i$$

## Exemple chiffré

| $X$ (revenu) | 2 | 4 | 6 | 8 | 10 |
|---|---|---|---|---|---|
| $Y$ (consommation) | 3 | 5 | 6 | 8 | 9 |

- $\bar{X} = 6$, $\bar{Y} = 6{,}2$
- $\sum (X_i - \bar{X})(Y_i - \bar{Y}) = (-4)(-3{,}2) + (-2)(-1{,}2) + 0 + 2(1{,}8) + 4(2{,}8) = 30$
- $\sum (X_i - \bar{X})^2 = 16 + 4 + 0 + 4 + 16 = 40$

$$\hat{\beta}_1 = \frac{30}{40} = 0{,}75 \qquad \hat{\beta}_0 = 6{,}2 - 0{,}75 \times 6 = 1{,}7$$

Droite estimée : $\hat{Y} = 1{,}7 + 0{,}75\,X$. Quand le revenu augmente de 1, la consommation augmente en moyenne de 0,75.

## Décomposition de la variance et R²

$$\underbrace{\sum (Y_i - \bar{Y})^2}_{SCT} = \underbrace{\sum (\hat{Y}_i - \bar{Y})^2}_{SCE} + \underbrace{\sum e_i^2}_{SCR}$$

- **SCT** : somme des carrés **totale** ;
- **SCE** : somme des carrés **expliquée** par le modèle ;
- **SCR** : somme des carrés **résiduelle**.

$$R^2 = \frac{SCE}{SCT} = 1 - \frac{SCR}{SCT} \qquad 0 \le R^2 \le 1$$

Le $R^2$ est la **part de la variance de Y expliquée par X**. En régression simple, $R^2 = r_{XY}^2$ (carré du coefficient de corrélation).

> **Exemple** Dans l'exemple : SCT = 10,24 + 1,44 + 0,04 + 3,24 + 7,84 = 22,8 et SCE = 0,75² × 40 = 22,5, donc $R^2 = 22{,}5 / 22{,}8 \approx 0{,}99$ : le revenu explique environ 99 % des variations de la consommation (SCR = 0,3).

## Interprétation selon la forme du modèle

| Modèle | Interprétation de $\beta_1$ |
|---|---|
| $Y = \beta_0 + \beta_1 X$ (lin-lin) | +1 unité de $X$ → $+\beta_1$ unités de $Y$ |
| $\ln Y = \beta_0 + \beta_1 \ln X$ (log-log) | **élasticité** : +1 % de $X$ → $+\beta_1$ % de $Y$ |
| $\ln Y = \beta_0 + \beta_1 X$ (log-lin) | +1 unité de $X$ → environ $+100\,\beta_1$ % de $Y$ |
| $Y = \beta_0 + \beta_1 \ln X$ (lin-log) | +1 % de $X$ → $+\beta_1/100$ unités de $Y$ |

> **Attention** Corrélation n'est pas causalité : un $R^2$ élevé ne prouve pas que $X$ cause $Y$.
