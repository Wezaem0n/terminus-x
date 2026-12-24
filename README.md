# Terminus X

Une app pour téléphone : maths, physique, chimie, biologie, économie, histoire, et une banque de cas pour le concours de l'X.

**Ouvrir l'app :** https://wezaem0n.github.io/terminus-x/

**L'installer sur iPhone :** ouvrir le lien dans Safari, puis Partager, puis « Sur l'écran d'accueil ». Après le premier chargement, elle marche sans connexion.

La progression reste sur l'appareil. Pour la passer sur un autre : menu en haut à droite, « Code de progression ».

## Modifier le contenu

- `cours/<id>.txt` : un fichier par chapitre (`@intro`, `@cours`, `@app`, `@pb`, `@plus`, ou `@cas`). Les champs sont séparés par `¦`, les formules s'écrivent entre `$`.
- `programme.js` : la liste des chapitres. `w` vaut 2 (chapitre complet), 1 (cours court), 3 (banque de cas), 0 (à écrire).
- `figures.js` : les illustrations interactives.
- `culture.js`, `savoir.js`, `parcours.js` : la Culture G. Les cartes sont dans les deux premiers ; `parcours.js` les met dans l'ordre et ajoute la leçon de chaque étape.
- `tac.js` : les questions rapides du « tac au tac » (ajouter à la fin).
- `theme.js` : les ambiances matin, jour, soir et nuit, leurs horaires et la traduction des couleurs des figures sur fond clair.
- Après une modification, changer la version `V` en tête de `sw.js`, sinon les téléphones gardent l'ancienne copie.

Polices Saira Condensed et Instrument Sans (licence OFL), formules avec KaTeX (licence MIT).
