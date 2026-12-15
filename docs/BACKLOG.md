# Backlog du site vitrine

Travail en attente. Dossier non servi par le site (règle `/docs/*` de `_redirects`).

## Mentions légales du brief

- **Nouvelle politique de confidentialité de Cloudflare au 15 janvier 2027.** Le §5 des mentions légales cite la
  politique « en vigueur depuis le 4 novembre 2025 ». Une version mise à jour entre en vigueur le 15/01/2027
  (https://www.cloudflare.com/privacypolicy-update/). Après cette date : relire la nouvelle version (nom, adresse,
  transferts, DPF), puis remplacer la date citée au §5 de `mentions-legales.html`. Détails dans
  `mentions-legales-brief.md`.
- **Relecture par l'avocat** du §3, du §5 et de la phrase « Sobres avec vos données », avec le reste du pack juridique
  (voir `mentions-legales-brief.md`).

## Fait

- **Brief guidé en ligne le 14/12/2026** (commit `7ea5d8f`) : accueil FR/EN avec le brief (contrat v2) et la colonne
  contact, mentions légales §3 et §5, phrase « Sobres avec vos données » ; page de démonstration supprimée (404).
  Fonction : `https://cd-brief.caribbean-digital.workers.dev/` (cd-facturation), qui n'accepte que l'origine
  `https://caribbean-digital.fr`. Vrai envoi depuis le site, marqué « TEST » : jeton `200`, envoi `201`
  (id `1029364a-2426-451f-8779-462102bd5285`) ; e-mail reçu par Seb dans sa boîte de réception. Chantier terminé.
  Retour arrière : `git revert --no-edit 7ea5d8f 0822647 619ba5f`, puis `git push`.
