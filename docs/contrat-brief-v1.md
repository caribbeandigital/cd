# Contrat d'envoi du brief — v1

> **Remplacé par la v2 :** voir `contrat-brief-v2.md`. Ce fichier est gardé pour mémoire (référencé par cd-facturation).

Service attendu : une adresse HTTPS qui reçoit le brief du site caribbean-digital.fr et le transmet à contact@caribbean-digital.fr.

## Requête

- `POST <adresse>` — `Content-Type: application/json; charset=utf-8` — `Accept: application/json`
- Corps : 16 Ko au plus. Aucun cookie, aucune authentification (`credentials: omit`).
- CORS : la requête vient de `https://caribbean-digital.fr`. Répondre au pré-vol `OPTIONS` par `204` avec :
  - `Access-Control-Allow-Origin: https://caribbean-digital.fr`
  - `Access-Control-Allow-Methods: POST`
  - `Access-Control-Allow-Headers: Content-Type, Accept`
  - `Access-Control-Max-Age: 86400`
  - et renvoyer `Access-Control-Allow-Origin` sur la réponse au `POST`.
- Le site abandonne au bout de 15 s et considère alors l'envoi comme une erreur.

## Champs (tous présents, chaînes déjà débarrassées des espaces de début et de fin)

| Champ | Type | Règle |
|---|---|---|
| `version` | entier | vaut `1` |
| `id_envoi` | chaîne ≤ 64 | UUID tiré au chargement de la page, identique d'un nouvel essai à l'autre : **même `id_envoi` = même demande**, ne pas la traiter deux fois, renvoyer la même réponse |
| `langue` | `"fr"` \| `"en"` | langue de la page ; à utiliser pour répondre au visiteur |
| `page` | chaîne ≤ 200 | URL de la page d'origine, sans paramètres |
| `projet` | énuméré | `Application web ou mobile` · `Outil interne pour mon entreprise` · `Conseil et accompagnement` · `IA et automatisation` · `Autre` |
| `stade` | énuméré | `Une idée` · `Un cahier des charges` · `Un outil existant à reprendre ou à améliorer` |
| `delai` | énuméré | `Moins de 3 mois` · `3 à 6 mois` · `Pas d'urgence` |
| `budget` | énuméré | `Je ne sais pas encore` · `Moins de 5 000 €` · `5 000 à 15 000 €` · `15 000 à 40 000 €` · `Plus de 40 000 €` |
| `nom` | chaîne 1–120 | obligatoire |
| `societe` | chaîne 0–120 | facultatif (`""` si vide) |
| `email` | chaîne 3–254 | obligatoire, adresse valide |
| `telephone` | chaîne 0–40 | facultatif |
| `message` | chaîne 0–4000 | facultatif |
| `piege` | chaîne | champ piège : doit être `""` |
| `duree_s` | entier | secondes passées sur la page avant l'envoi |

Les valeurs énumérées sont **toujours en français**, quelle que soit la langue de la page (espaces ordinaires, apostrophe droite `'`, signe `€`).

Exemple :

```json
{"version":1,"id_envoi":"9b97c0ee-b0d4-449d-9b8d-f441e25ce1c9","langue":"fr","page":"https://caribbean-digital.fr/","projet":"Conseil et accompagnement","stade":"Un cahier des charges","delai":"3 à 6 mois","budget":"5 000 à 15 000 €","nom":"Marie Martin","societe":"","email":"marie@example.com","telephone":"","message":"Quelques mots…","piege":"","duree_s":42}
```

## Réponses (toujours en JSON)

| Cas | Statut | Corps | Ce que fait le site |
|---|---|---|---|
| Reçu | `201` (ou `200`) | `{"ok":true,"id":"<identifiant>"}` | affiche « Merci, c'est envoyé. » — **seul `ok:true` vaut succès** |
| Robot (`piege` non vide ou `duree_s` < 5) | `200` | `{"ok":true,"id":"ignore"}` | affiche la confirmation ; le service ne transmet rien |
| Données invalides | `422` | `{"ok":false,"erreur":"invalide","champs":["email"]}` | message d'échec, réponses gardées, e-mail prérempli + « Réessayer » |
| Saturé (quota, limite de débit) | `429` ou `503` + en-tête `Retry-After` | `{"ok":false,"erreur":"sature","reessayer_dans":3600}` | message « très sollicité », réponses gardées, e-mail prérempli mis en avant, pas de « Réessayer » |
| Toute autre erreur | `5xx` | `{"ok":false,"erreur":"interne"}` | message d'échec, réponses gardées, e-mail prérempli + « Réessayer » |

Le site lit aussi `erreur:"sature"` quel que soit le statut.

## Ce que le service doit garantir

- Valider strictement les champs (énumérés, longueurs, e-mail) ; refuser tout champ inconnu ou ignorer ce qui dépasse.
- Limiter le débit (par exemple 5 envois par heure et par adresse IP, et un plafond global), et répondre `429` « sature » au-delà.
- Transmettre chaque demande reçue à contact@caribbean-digital.fr, avec `Reply-To` = l'e-mail du visiteur et un message structuré (projet, stade, délai, budget, coordonnées, message, langue, date).
- Ne déposer aucun cookie, n'utiliser aucun traceur ni captcha visible, ne pas journaliser le contenu des demandes au-delà du nécessaire.
- Conserver les demandes 3 ans au plus après le dernier échange, puis les supprimer.
- Indiquer à Caribbean Digital où les données sont hébergées et par quel prestataire passent les e-mails : le paragraphe des mentions légales en dépend.
