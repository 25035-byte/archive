---
title: Variables qualitatives, logit et probit
summary: Variables indicatrices (dummies), piège des variables muettes, modèle de probabilité linéaire, logit et probit.
keywords: [variable indicatrice, dummy, muette, logit, probit, probabilité, odds ratio, effet marginal, maximum de vraisemblance]
---

## Variables qualitatives explicatives (indicatrices)

Une **variable indicatrice** (*dummy*, variable muette) vaut 1 si l'individu possède une caractéristique, 0 sinon.

$$Salaire_i = \beta_0 + \beta_1\, Exp_i + \beta_2\, Femme_i + \varepsilon_i$$

$\beta_2$ mesure l'**écart moyen de salaire** entre femmes et hommes, à expérience égale. La catégorie codée 0 (homme) est la **catégorie de référence**.

### Variable à plusieurs modalités

Pour une variable à $m$ modalités (ex. : région Nord, Centre, Sud), on crée **$m - 1$ indicatrices**.

> **Attention** **Piège des variables muettes** : inclure les $m$ indicatrices **et** une constante crée une multicolinéarité parfaite ($X'X$ non inversible).

### Interaction

$$Salaire_i = \beta_0 + \beta_1 Exp_i + \beta_2 Femme_i + \beta_3 (Femme_i \times Exp_i) + \varepsilon_i$$

$\beta_3$ indique si le **rendement de l'expérience** diffère selon le sexe (changement de pente).

### Variables saisonnières

En série trimestrielle, on ajoute 3 indicatrices trimestrielles (le 4e trimestre sert de référence) pour capter la **saisonnalité**.

## Variable expliquée binaire

Quand $Y$ vaut 0 ou 1 (achète / n'achète pas, défaut de crédit / pas de défaut), on modélise la **probabilité** :

$$P_i = P(Y_i = 1 \mid X_i)$$

### Le modèle de probabilité linéaire (MPL)

$$Y_i = \beta_0 + \beta_1 X_i + \varepsilon_i \quad\Rightarrow\quad P_i = \beta_0 + \beta_1 X_i$$

Simple, mais : probabilités estimées possiblement **< 0 ou > 1**, erreurs **hétéroscédastiques**, effet marginal constant.

## Les modèles logit et probit

On passe par une fonction $F$ qui reste entre 0 et 1 :

$$P_i = F(\beta_0 + \beta_1 X_{1i} + \dots + \beta_k X_{ki}) = F(X_i\beta)$$

| Modèle | Fonction $F$ |
|---|---|
| **Logit** | logistique : $F(z) = \dfrac{e^{z}}{1 + e^{z}} = \dfrac{1}{1 + e^{-z}}$ |
| **Probit** | fonction de répartition de la loi normale centrée réduite : $F(z) = \Phi(z)$ |

Les deux courbes ont une forme en **S** très proche ; en pratique $\hat{\beta}_{logit} \approx 1{,}6 \times \hat{\beta}_{probit}$.

### Estimation : le maximum de vraisemblance

On ne peut pas utiliser les MCO. On maximise la log-vraisemblance :

$$\ln L(\beta) = \sum_{i=1}^{n} \Big[\, Y_i \ln F(X_i\beta) + (1 - Y_i)\ln\big(1 - F(X_i\beta)\big) \Big]$$

### Interprétation

- Le **signe** de $\beta_j$ donne le sens de l'effet sur la probabilité.
- La **valeur** de $\beta_j$ ne s'interprète pas directement : on calcule l'**effet marginal**

$$\frac{\partial P_i}{\partial X_{ji}} = f(X_i\beta)\,\beta_j$$

(calculé au point moyen ou en moyenne sur les individus).

- En logit, on utilise aussi l'**odds ratio** (rapport de chances) :

$$\ln\frac{P_i}{1 - P_i} = X_i\beta \qquad OR_j = e^{\beta_j}$$

> **Exemple** Si $\beta_{revenu} = 0{,}4$ en logit, alors $OR = e^{0{,}4} \approx 1{,}49$ : une unité de revenu en plus multiplie les chances d'achat par 1,49 (+49 %).

### Qualité de l'ajustement

- **Pseudo-R² de McFadden** : $1 - \dfrac{\ln L_{modèle}}{\ln L_{constante}}$.
- **Test du rapport de vraisemblance** : $LR = 2(\ln L_{NC} - \ln L_C) \sim \chi^2(q)$.
- **Tableau de classement** (matrice de confusion) et taux de bonnes prédictions (seuil 0,5).
- Courbe **ROC** et **AUC**.

```python
import statsmodels.formula.api as smf
logit = smf.logit("achat ~ revenu + age + C(region)", data=df).fit()
print(logit.summary())
print(logit.get_margeff().summary())   # effets marginaux
import numpy as np
print(np.exp(logit.params))            # odds ratios
```

```r
logit  <- glm(achat ~ revenu + age + region, family = binomial(link = "logit"),  data = df)
probit <- glm(achat ~ revenu + age + region, family = binomial(link = "probit"), data = df)
summary(logit); exp(coef(logit))
```
