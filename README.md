# Terminus X

Une app pour téléphone : maths, physique, chimie, biologie, économie, histoire, et une banque de cas pour le concours de l'X.

**Ouvrir l'app :** https://wezaem0n.github.io/terminus-x/

**L'installer sur iPhone :** ouvrir le lien dans Safari, puis Partager, puis « Sur l'écran d'accueil ». Après le premier chargement, elle marche sans connexion.

La progression reste sur l'appareil. Pour la passer sur un autre : bouton de réglages en haut d'« Aujourd'hui », puis « Code de progression ».

## Organisation

- Quatre mondes, l'un sous l'autre dans l'espace : Aujourd'hui, Univers, S'entraîner, Culture G. Une barre flottante permet d'y sauter directement ; elle disparaît pendant une leçon, un exercice ou un jeu.
- Deux gestes : de haut en bas, on voyage d'un monde à l'autre ; sur le côté, on avance ou on recule dans ce qui est ouvert. Une page qui défile garde son défilement.
- Chaque écran a son adresse (`#1m05`, `#1m05-cours`, `#entrainer`…, liste en tête de la partie navigation d'`app.js`), et « retour » remonte d'un niveau.
- Une question ratée, en cours ou en Culture G, revient après 2 jours, puis 7 (`S.g.Rcours` pour les cours).

## Modifier le contenu

- `cours/<id>.txt` : un fichier par chapitre (`@intro`, `@cours`, `@app`, `@pb`, `@plus`, ou `@cas`). Les champs sont séparés par `¦`, les formules s'écrivent entre `$`.
- `programme.js` : la liste des chapitres. `w` vaut 2 (chapitre complet), 1 (cours court), 3 (banque de cas), 0 (à écrire).
- `figures.js` : les illustrations interactives.
- `culture.js`, `savoir.js`, `parcours.js` : la Culture G. Les cartes sont dans les deux premiers ; `parcours.js` les met dans l'ordre et ajoute la leçon de chaque étape.
- `tac.js` : les questions rapides du « tac au tac » (ajouter à la fin).
- `theme.js` : les ambiances matin, jour, soir et nuit, leurs horaires et la traduction des couleurs des figures sur fond clair.
- Après une modification, changer la version `V` en tête de `sw.js`, sinon les téléphones gardent l'ancienne copie.

Polices Saira Condensed et Instrument Sans (licence OFL), formules avec KaTeX (licence MIT).
