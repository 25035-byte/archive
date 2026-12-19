---
title: Hypothèses des MCO et diagnostics
summary: Théorème de Gauss-Markov, hétéroscédasticité, autocorrélation, multicolinéarité, normalité et spécification.
keywords: [gauss-markov, blue, hétéroscédasticité, white, breusch-pagan, autocorrélation, durbin-watson, multicolinéarité, vif, normalité, jarque-bera, reset]
---

## Les hypothèses du modèle linéaire

| N° | Hypothèse | Signification |
|---|---|---|
| H1 | Linéarité | le modèle est linéaire dans les paramètres |
| H2 | Exogénéité | $E(\varepsilon_i \mid X) = 0$ : les erreurs ne dépendent pas des $X$ |
| H3 | **Homoscédasticité** | $\operatorname{Var}(\varepsilon_i) = \sigma^2$ constante |
| H4 | **Absence d'autocorrélation** | $\operatorname{Cov}(\varepsilon_i, \varepsilon_j) = 0$ pour $i \neq j$ |
| H5 | **Absence de multicolinéarité parfaite** | $X'X$ est inversible (rang plein) |
| H6 | Normalité (pour les tests) | $\varepsilon_i \sim \mathcal{N}(0, \sigma^2)$ |

## Le théorème de Gauss-Markov

> **À retenir** Sous H1 à H5, l'estimateur des MCO est **BLUE** (*Best Linear Unbiased Estimator*) : c'est l'estimateur **sans biais** de **variance minimale** parmi les estimateurs linéaires.

- **Sans biais** : $E(\hat{\beta}) = \beta$.
- **Convergent** : $\hat{\beta} \to \beta$ quand $n \to \infty$.

## L'hétéroscédasticité

La variance des erreurs **n'est pas constante** (souvent elle augmente avec $X$ : les ménages riches ont des dépenses plus variables).

**Conséquences** : les MCO restent sans biais, mais les **écarts-types sont faux** → tests de Student et de Fisher **non fiables**.

### Détection

- **Graphique** des résidus $e_i$ (ou $e_i^2$) contre $\hat{Y}_i$ : forme d'entonnoir.
- **Test de Breusch-Pagan** : on régresse $e_i^2$ sur les $X$ ; statistique $LM = nR^2 \sim \chi^2(k)$.
- **Test de White** : on régresse $e_i^2$ sur les $X$, leurs carrés et leurs produits croisés ; $LM = nR^2 \sim \chi^2(p)$.

$H_0$ : homoscédasticité. Si p-value < 0,05 → hétéroscédasticité.

### Correction

- **Écarts-types robustes de White** (HC) : on garde les $\hat{\beta}$, on corrige les écarts-types.
- **MCG / MCP** (moindres carrés généralisés ou pondérés).
- Transformation en **logarithmes**.

## L'autocorrélation des erreurs

Fréquente en **séries temporelles** : l'erreur d'une période dépend de la précédente.

$$\varepsilon_t = \rho\, \varepsilon_{t-1} + u_t$$

**Conséquences** : comme l'hétéroscédasticité — estimateurs sans biais mais **inefficaces**, tests faussés.

### Test de Durbin-Watson

$$DW = \frac{\sum_{t=2}^{n} (e_t - e_{t-1})^2}{\sum_{t=1}^{n} e_t^2} \approx 2(1 - \hat{\rho})$$

| Valeur de DW | Conclusion |
|---|---|
| proche de **2** | pas d'autocorrélation |
| proche de **0** | autocorrélation **positive** |
| proche de **4** | autocorrélation **négative** |

On compare DW aux bornes tabulées $d_L$ et $d_U$ : si $DW < d_L$ → autocorrélation positive ; si $d_U < DW < 4 - d_U$ → absence ; entre les deux → zone d'incertitude.

> **Attention** DW n'est pas valable si le modèle contient $Y_{t-1}$ parmi les explicatives : on utilise alors le **test de Breusch-Godfrey**.

**Correction** : méthode de **Cochrane-Orcutt**, écarts-types **Newey-West** (HAC), ajout de retards.

## La multicolinéarité

Les variables explicatives sont **fortement corrélées entre elles** (ex. : revenu et patrimoine).

**Symptômes** : $R^2$ élevé mais coefficients **non significatifs** ; coefficients instables ou de signe inattendu.

### Détection : le VIF

$$VIF_j = \frac{1}{1 - R_j^2}$$

où $R_j^2$ est le $R^2$ de la régression de $X_j$ sur les autres explicatives.

- $VIF > 10$ (certains disent > 5) : multicolinéarité problématique.
- Regarder aussi la **matrice de corrélation** des $X$ (|r| > 0,8).

**Remèdes** : supprimer une variable redondante, combiner les variables, augmenter $n$, régression **ridge**, ACP.

## La normalité des erreurs

**Test de Jarque-Bera** (basé sur l'asymétrie $S$ et l'aplatissement $K$) :

$$JB = \frac{n}{6}\left(S^2 + \frac{(K - 3)^2}{4}\right) \sim \chi^2(2)$$

$H_0$ : normalité. Graphique utile : **QQ-plot** des résidus.

## Erreurs de spécification

- **Variable omise** pertinente → **biais** des coefficients (le plus grave).
- Variable inutile ajoutée → perte de précision, pas de biais.
- Mauvaise forme fonctionnelle → **test RESET de Ramsey**.
- **Stabilité** des coefficients dans le temps → **test de Chow**.

## Récapitulatif

| Problème | Test | Correction |
|---|---|---|
| Hétéroscédasticité | White, Breusch-Pagan | écarts-types robustes, MCP, log |
| Autocorrélation | Durbin-Watson, Breusch-Godfrey | Newey-West, Cochrane-Orcutt |
| Multicolinéarité | VIF, matrice de corrélation | retirer/combiner des variables, ridge |
| Non-normalité | Jarque-Bera, QQ-plot | transformation, grand $n$ |
| Mauvaise forme | RESET | log, termes au carré |
| Rupture structurelle | Chow | variable indicatrice, sous-périodes |

```python
from statsmodels.stats.diagnostic import het_breuschpagan, het_white
from statsmodels.stats.stattools import durbin_watson, jarque_bera
from statsmodels.stats.outliers_influence import variance_inflation_factor

bp = het_breuschpagan(modele.resid, modele.model.exog)   # (LM, p-value LM, F, p-value F)
print("Durbin-Watson :", durbin_watson(modele.resid))
X = modele.model.exog
print([variance_inflation_factor(X, i) for i in range(1, X.shape[1])])
robuste = modele.get_robustcov_results(cov_type="HC1")    # écarts-types de White
```
