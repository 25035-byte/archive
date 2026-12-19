---
title: Régression linéaire multiple et tests
summary: Écriture matricielle, estimateur β̂ = (X'X)⁻¹X'Y, R² ajusté, test de Student et test de Fisher.
keywords: [régression multiple, matrice, r2 ajusté, test de student, test t, test de fisher, test f, p-value, intervalle de confiance, significativité]
---

## Le modèle

$$Y_i = \beta_0 + \beta_1 X_{1i} + \beta_2 X_{2i} + \dots + \beta_k X_{ki} + \varepsilon_i$$

Chaque $\beta_j$ mesure l'effet de $X_j$ sur $Y$ **toutes choses égales par ailleurs** (les autres variables étant fixées).

### Écriture matricielle

$$Y = X\beta + \varepsilon$$

avec $Y$ de taille $n \times 1$, $X$ de taille $n \times (k+1)$ (la première colonne ne contient que des 1), $\beta$ de taille $(k+1) \times 1$.

L'estimateur des MCO :

$$\hat{\beta} = (X'X)^{-1} X'Y$$

Variance de l'estimateur :

$$\operatorname{Var}(\hat{\beta}) = \sigma^2 (X'X)^{-1} \qquad \hat{\sigma}^2 = \frac{SCR}{n - k - 1}$$

> **À retenir** $n - k - 1$ est le nombre de **degrés de liberté** : nombre d'observations moins nombre de paramètres estimés.

## R² et R² ajusté

Le $R^2$ augmente **toujours** quand on ajoute une variable, même inutile. On le corrige :

$$\bar{R}^2 = 1 - \frac{SCR/(n-k-1)}{SCT/(n-1)} = 1 - (1 - R^2)\,\frac{n-1}{n-k-1}$$

Le $\bar{R}^2$ peut **baisser** si la variable ajoutée n'apporte rien : il sert à **comparer** des modèles qui n'ont pas le même nombre de variables.

Autres critères de comparaison (à **minimiser**) : **AIC** (Akaike) et **BIC/SC** (Schwarz).

## Test de Student (significativité d'un coefficient)

On teste si la variable $X_j$ a un effet :

$$H_0 : \beta_j = 0 \qquad \text{contre} \qquad H_1 : \beta_j \neq 0$$

Statistique de test :

$$t = \frac{\hat{\beta}_j}{\hat{\sigma}_{\hat{\beta}_j}} \sim \mathcal{T}(n - k - 1) \text{ sous } H_0$$

**Règle de décision** (seuil $\alpha = 5\,\%$) :

- si $|t| > t_{\alpha/2}(n-k-1)$ (≈ **1,96** pour un grand échantillon), on **rejette** $H_0$ : le coefficient est **significatif** ;
- équivalent : **p-value < 0,05** → significatif.

### Intervalle de confiance

$$IC_{95\%}(\beta_j) = \left[\hat{\beta}_j \pm t_{0{,}025}(n-k-1) \times \hat{\sigma}_{\hat{\beta}_j}\right]$$

Si 0 n'appartient pas à l'intervalle, le coefficient est significatif à 5 %.

## Test de Fisher (significativité globale)

$$H_0 : \beta_1 = \beta_2 = \dots = \beta_k = 0 \quad \text{(le modèle n'explique rien)}$$

$$F = \frac{SCE / k}{SCR / (n - k - 1)} = \frac{R^2 / k}{(1 - R^2)/(n - k - 1)} \sim \mathcal{F}(k,\; n-k-1)$$

Si $F > F_{\alpha}(k, n-k-1)$ ou p-value < 0,05 : on rejette $H_0$, **le modèle est globalement significatif**.

### Test de Fisher sur un sous-ensemble de coefficients

Pour tester $q$ restrictions (modèle contraint C vs non contraint NC) :

$$F = \frac{(SCR_C - SCR_{NC})/q}{SCR_{NC}/(n - k - 1)}$$

## Lire une sortie de régression

```text
                 Coef.    Std.Err.     t      P>|t|
const            12.40      3.10      4.00    0.000
revenu            0.62      0.08      7.75    0.000
prix             -1.85      0.95     -1.95    0.056
------------------------------------------------------
R² = 0.81   R² ajusté = 0.80   F = 94.3 (p = 0.000)   n = 48
```

Lecture :

- **revenu** : +1 de revenu → +0,62 de demande, toutes choses égales par ailleurs ; très significatif (p < 0,001).
- **prix** : effet négatif (conforme à la théorie) mais **non significatif à 5 %** (p = 0,056), significatif à 10 %.
- Le modèle explique 81 % de la variance ; il est **globalement significatif** (test F).

## Avec Python et R

```python
import statsmodels.formula.api as smf
modele = smf.ols("demande ~ revenu + prix", data=df).fit()
print(modele.summary())
```

```r
modele <- lm(demande ~ revenu + prix, data = df)
summary(modele)
confint(modele)
```

> **Astuce** Pour obtenir des **élasticités** directement, estime le modèle en logarithmes : `np.log(demande) ~ np.log(revenu) + np.log(prix)`.
