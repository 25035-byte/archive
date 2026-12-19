---
title: Séries temporelles
summary: Stationnarité, tests de racine unitaire, modèles AR, MA, ARIMA, méthode de Box-Jenkins et cointégration.
keywords: [série temporelle, stationnarité, racine unitaire, dickey-fuller, adf, ar, ma, arma, arima, box-jenkins, acf, pacf, cointégration, prévision]
---

## Composantes d'une série

Une série temporelle $Y_t$ se décompose en :

- **Tendance** $T_t$ : évolution de long terme ;
- **Saisonnalité** $S_t$ : variations régulières (mois, trimestres) ;
- **Cycle** : fluctuations de moyen terme ;
- **Composante irrégulière** $\varepsilon_t$ : aléa.

Modèle **additif** : $Y_t = T_t + S_t + \varepsilon_t$. Modèle **multiplicatif** : $Y_t = T_t \times S_t \times \varepsilon_t$ (quand l'amplitude saisonnière grandit avec la tendance).

## La stationnarité

Une série est **stationnaire** (au sens faible) si :

1. sa **moyenne** est constante : $E(Y_t) = \mu$ ;
2. sa **variance** est constante et finie : $\operatorname{Var}(Y_t) = \sigma^2$ ;
3. sa **covariance** ne dépend que de l'écart : $\operatorname{Cov}(Y_t, Y_{t-h}) = \gamma_h$.

> **À retenir** Régresser deux séries non stationnaires l'une sur l'autre peut donner une **régression fallacieuse** : $R^2$ élevé et coefficients significatifs alors qu'il n'y a aucun lien réel.

### Le bruit blanc

$\varepsilon_t$ est un **bruit blanc** si $E(\varepsilon_t) = 0$, variance constante $\sigma^2$ et aucune autocorrélation. C'est la série stationnaire la plus simple.

### La marche aléatoire

$$Y_t = Y_{t-1} + \varepsilon_t$$

Elle **n'est pas stationnaire** (sa variance augmente avec $t$) : elle possède une **racine unitaire**. En la différenciant, on obtient $\Delta Y_t = Y_t - Y_{t-1} = \varepsilon_t$, stationnaire.

Une série qui devient stationnaire après $d$ différenciations est dite **intégrée d'ordre d**, notée $I(d)$.

## Tests de racine unitaire

### Dickey-Fuller augmenté (ADF)

$$\Delta Y_t = \alpha + \beta t + \gamma\, Y_{t-1} + \sum_{i=1}^{p} \delta_i\, \Delta Y_{t-i} + \varepsilon_t$$

- $H_0 : \gamma = 0$ → **racine unitaire** (non stationnaire) ;
- $H_1 : \gamma < 0$ → stationnaire.

On compare la statistique aux **valeurs critiques de Dickey-Fuller** (pas celles de Student). Si la statistique est **inférieure** à la valeur critique (ou p-value < 0,05), on rejette $H_0$ : la série est stationnaire.

Autres tests : **Phillips-Perron** (même $H_0$), **KPSS** ($H_0$ inversée : stationnarité).

## Autocorrélations : ACF et PACF

- **ACF** (fonction d'autocorrélation simple) : corrélation entre $Y_t$ et $Y_{t-h}$.
- **PACF** (autocorrélation partielle) : corrélation entre $Y_t$ et $Y_{t-h}$ en retirant l'effet des retards intermédiaires.

## Les modèles AR, MA, ARMA

**AR(p)** — autorégressif : la valeur dépend de ses valeurs passées.

$$Y_t = c + \phi_1 Y_{t-1} + \dots + \phi_p Y_{t-p} + \varepsilon_t$$

**MA(q)** — moyenne mobile : la valeur dépend des chocs passés.

$$Y_t = \mu + \varepsilon_t + \theta_1 \varepsilon_{t-1} + \dots + \theta_q \varepsilon_{t-q}$$

**ARMA(p, q)** : combinaison des deux. **ARIMA(p, d, q)** : ARMA appliqué à la série différenciée $d$ fois. **SARIMA** : ajoute une partie saisonnière.

### Identifier p et q

| Modèle | ACF | PACF |
|---|---|---|
| AR(p) | décroissance progressive | **coupure après le retard p** |
| MA(q) | **coupure après le retard q** | décroissance progressive |
| ARMA(p, q) | décroissance | décroissance |

## La méthode de Box-Jenkins

1. **Stationnariser** : transformation log, différenciation (choix de $d$ avec ADF).
2. **Identifier** : choisir $p$ et $q$ avec l'ACF et la PACF.
3. **Estimer** les paramètres (maximum de vraisemblance).
4. **Valider** : coefficients significatifs, résidus = **bruit blanc** (test de **Ljung-Box**), comparer les modèles avec **AIC/BIC**.
5. **Prévoir**, avec intervalles de confiance.

```python
from statsmodels.tsa.stattools import adfuller
from statsmodels.graphics.tsaplots import plot_acf, plot_pacf
from statsmodels.tsa.arima.model import ARIMA

stat, pvalue, *_ = adfuller(serie)
print("p-value ADF :", pvalue)          # > 0.05 => non stationnaire

plot_acf(serie.diff().dropna()); plot_pacf(serie.diff().dropna())

modele = ARIMA(serie, order=(1, 1, 1)).fit()
print(modele.summary())
prevision = modele.get_forecast(steps=12)
print(prevision.summary_frame())        # prévision + intervalle de confiance
```

## Cointégration

Deux séries $I(1)$ sont **cointégrées** s'il existe une combinaison linéaire $Y_t - \beta X_t$ **stationnaire** : elles ont une **relation d'équilibre de long terme** (ex. : consommation et revenu).

- **Test d'Engle-Granger** : on estime $Y_t = \alpha + \beta X_t + u_t$, puis test ADF sur les résidus $\hat{u}_t$.
- **Test de Johansen** : pour plusieurs séries.

Si les séries sont cointégrées, on estime un **modèle à correction d'erreur (MCE)** :

$$\Delta Y_t = \gamma\, \Delta X_t + \lambda\, \hat{u}_{t-1} + \varepsilon_t \qquad (\lambda < 0)$$

$\lambda$ mesure la **vitesse de retour** vers l'équilibre de long terme.

> **Astuce** Pour plusieurs séries qui s'influencent mutuellement, on utilise un modèle **VAR** et le test de **causalité de Granger**.
