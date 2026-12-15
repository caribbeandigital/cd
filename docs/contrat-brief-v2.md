# Contrat d'envoi du brief — v2

Référence côté service : `C:\Projets\cd-facturation\docs\2026-12-14-contrat-brief.md` (cd-facturation, 14/12/2026).
Ce document décrit ce que le site caribbean-digital.fr envoie et comment il lit les réponses. Il remplace la v1
(`contrat-brief-v1.md`) : le site part directement en v2, la v1 n'a jamais été en ligne.

## Adresse

- `https://cd-brief.<sous-domaine du compte>.workers.dev/` : adresse exacte transmise par cd-facturation avec le GO.
- **Un seul endroit à renseigner côté site :** la constante `BRIEF_ENDPOINT` du générateur des pages (ou la variable
  d'environnement `BRIEF_ENDPOINT`). Vide : l'accueil garde la carte seule et la section contact actuelle.
- Dans les pages, l'adresse figure dans l'attribut `data-endpoint` du formulaire. Le site ajoute le `/` final s'il manque.
- Le site n'a pas de politique de sécurité (`Content-Security-Policy`) : rien à ajouter pour `connect-src`.
- Origines appelantes : `https://caribbean-digital.fr` (et `https://www.caribbean-digital.fr`).

## 1. Jeton de délai : `GET <adresse>jeton`

- Sans corps, `Accept: application/json`, `credentials: omit`, coupure à 15 s.
- **Quand :** une seule fois, à la première réponse donnée dans le brief (pas au chargement de la page).
- Si cette demande échoue, le brief reste utilisable jusqu'au bout. À l'envoi, le site redemande un jeton **une fois**.

| Réponse | Ce que fait le site |
|---|---|
| `200` `{"ok":true,"jeton":"…","min_s":15,"max_s":86400}` | Garde le jeton en mémoire (avec le même `id_envoi`) jusqu'à l'envoi |
| `429` `{"ok":false,"erreur":"sature",…}` | Garde le formulaire ; à l'envoi, redemande une fois. Encore `429` : écran « très sollicité » |
| `500`, autre statut, erreur réseau | Garde le formulaire ; à l'envoi, redemande une fois. Encore en échec : écran d'échec |

Sans jeton à l'envoi : rien n'est envoyé, les réponses restent à l'écran et l'e-mail prérempli prend le relais.

## 2. Envoi : `POST <adresse>`

- `Content-Type: application/json`, `Accept: application/json`, `credentials: omit`, corps de 16 Ko au plus, coupure à 15 s.
- Le site attend lui-même que `min_s` secondes se soient écoulées depuis la délivrance du jeton (plus 0,3 s) avant
  d'envoyer. Pendant ce temps, le bouton affiche « Envoi… ».

### Champs (16, tous présents, chaînes sans espaces de début et de fin)

| Champ | Type | Règle |
|---|---|---|
| `version` | entier | vaut `2` |
| `id_envoi` | chaîne ≤ 64 | UUID tiré au chargement de la page, identique d'un essai à l'autre (renvois automatiques et bouton « Réessayer ») |
| `langue` | `"fr"` \| `"en"` | langue de la page |
| `page` | chaîne ≤ 200 | origine + chemin de la page, sans `?` ni `#` |
| `projet` | énuméré | `Application web ou mobile` · `Outil interne pour mon entreprise` · `Conseil et accompagnement` · `IA et automatisation` · `Autre` |
| `stade` | énuméré | `Une idée` · `Un cahier des charges` · `Un outil existant à reprendre ou à améliorer` |
| `delai` | énuméré | `Moins de 3 mois` · `3 à 6 mois` · `Pas d'urgence` |
| `budget` | énuméré | `Je ne sais pas encore` · `Moins de 5 000 €` · `5 000 à 15 000 €` · `15 000 à 40 000 €` · `Plus de 40 000 €` |
| `nom` | chaîne 1–120 | obligatoire |
| `societe` | chaîne 0–120 | facultatif (`""` si vide) |
| `email` | chaîne 3–254 | obligatoire, adresse valide |
| `telephone` | chaîne 0–40 | facultatif |
| `message` | chaîne 0–4000 | facultatif |
| `piege` | chaîne | champ piège : `""` |
| `duree_s` | entier | secondes passées sur la page avant l'envoi |
| `jeton` | chaîne ≤ 128 | le jeton reçu, tel quel |

Les valeurs énumérées sont toujours en français, quelle que soit la langue de la page (espaces ordinaires,
apostrophe droite `'`, signe `€`).

Le site n'envoie rien si `piege` est rempli ou si le brief a été rempli en moins de 5 s : il affiche directement la
confirmation.

Exemple :

```json
{"version":2,"id_envoi":"4abdb5bc-5de2-4bc5-95e2-4d635cd0df01","langue":"fr","page":"https://caribbean-digital.fr/","projet":"Application web ou mobile","stade":"Une idée","delai":"Pas d'urgence","budget":"Je ne sais pas encore","nom":"Marie Martin","societe":"","email":"marie@example.com","telephone":"","message":"Quelques mots…","piege":"","duree_s":42,"jeton":"v1.mj5x2k8a.Qm9uam91ci1sZS1zaXRl.k3J…"}
```

### Réponses

| Cas | Statut | Corps | Ce que fait le site |
|---|---|---|---|
| Reçu | `2xx` (`201`) | `{"ok":true,"id":"…"}` | Confirmation. **Seul `ok:true` vaut succès** |
| Robot | `200` | `{"ok":true,"id":"ignore"}` | Confirmation |
| Trop tôt | `425` + `Retry-After` | `{"ok":false,"erreur":"trop_tot","reessayer_dans":9}` | Garde « Envoi… », attend `reessayer_dans` (ou `Retry-After`) + 0,3 s, renvoie **le même corps**, une fois. Délai > 60 s : échec |
| Jeton refusé | `422` | `{"ok":false,"erreur":"jeton"}` | Redemande un jeton, attend `min_s`, renvoie une fois (même `id_envoi`, nouveau jeton). Encore en échec : écran d'échec |
| Données invalides | `422` | `{"ok":false,"erreur":"invalide","champs":[…]}` | Écran d'échec |
| Saturé | `429` + `Retry-After` | `{"ok":false,"erreur":"sature","reessayer_dans":3600}` | Écran « très sollicité » : e-mail prérempli mis en avant, pas de « Réessayer » |
| Erreur | `500`, `502`, tout autre statut, erreur réseau, coupure à 15 s | `{"ok":false,"erreur":"interne"}` ou rien | Écran d'échec |

- **« Saturé » = `429` seulement.** `503` est lu comme une erreur ordinaire.
- **Un seul renvoi automatique par cas, jamais de boucle.**
- Écran d'échec : les réponses restent à l'écran, avec « Réessayer », « Envoyer par e-mail » (message prérempli
  vers contact@caribbean-digital.fr) et « Copier le message ».
- « Réessayer » renvoie avec le même `id_envoi` et le même jeton. Si le dernier refus était `422 jeton`, le jeton est
  oublié et un nouveau est demandé.

## 3. Pire cas de durée vu par le visiteur

Jeton (15 s) + attente `min_s` + envoi (15 s) + attente `425` + renvoi (15 s) : un peu plus d'une minute avec le
bouton « Envoi… », dans le cas extrême où le service répond à la limite de chaque délai.
