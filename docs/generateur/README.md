# Générateur du brief et de la carte

Produit les pages d'accueil FR/EN : carte de l'arc antillais, brief guidé et colonne contact.
En option, une page de démonstration non indexée (3e argument). Dossier non servi par le site : règle `/docs/*` de `_redirects` (404).

## Fichiers

- `build3.mjs` : le générateur. **Adresse d'envoi du brief : constante `BRIEF_ENDPOINT`**
  (`https://cd-brief.caribbean-digital.workers.dev/`), seul endroit à la changer (ou variable d'environnement
  `BRIEF_ENDPOINT`, utile pour tester contre un faux service local). Vide : l'accueil n'aurait que la carte.
- `v3.js`, `v3.css` : script et styles injectés (carte, fiches, brief, envoi selon le contrat v2).
- `map.json` : tracé des îles, produit par `gen-map.mjs`.
- `waves.json` : position et taille des 11 vagues.
- Contrat d'envoi : `../contrat-brief-v2.md`.

## Construire

Les pages sources sont celles du commit `b4a4e84`, avant l'ajout de la carte : le générateur ne
s'applique pas aux pages actuelles, qui la contiennent déjà. Depuis un dossier hors du dépôt :

```sh
mkdir -p src out
for f in index.html en.html; do git -C <dépôt> show b4a4e84:$f > src/$f; done
node <dépôt>/docs/generateur/build3.mjs src out
```

`out/index.html` et `out/en.html` sont identiques à `index.html` et `en.html` du même commit. Le générateur pose aussi le pied de page, l’espace insécable du titre, les données structurées et `<span class="nw">` autour des noms composés (jamais coupés en fin de ligne).
Copier ensuite les pages voulues dans le dépôt : tout push sur `master` met le site en ligne.
