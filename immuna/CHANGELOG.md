# Journal des versions — Immuna

Toutes les évolutions importantes d'Immuna sont notées ici, phase après phase.
Format inspiré de [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/).

---

## [1.0.0] — 2026-12-12 — Toute l'application est fonctionnelle (phases 2 à 8)

### Ajouté
- **Phase 2 – Maladies** : répertoire de 58 maladies en 11 familles (`data/maladies.json`), recherche sans accents, filtre par famille, fiche de chaque maladie, **Mes maladies** (avec maladie écrite à la main et « Diagnostic en cours »), choix des maladies à l'étape 2 du premier lancement.
- **Phase 4 – Statistiques** : courbes sur 7, 30 ou 90 jours pour chaque question, résumé en texte et tableau des chiffres (accessibles), jours en poussée, ressentis les plus fréquents.
- **Phase 4 – Mon énergie (cuillères)** : budget du jour réglable, 13 activités proposées + activités perso, cuillères restantes, messages doux en cas de dépassement.
- **Phase 5 – Mes traitements** : nom, quantité, moments, rappels (notifications Android ou agenda), traitement en cours ou arrêté, prises du jour à cocher.
- **Phase 5 – Mes rendez-vous** : avec un de mes médecins ou une autre personne, rappel la veille à 18 h (Android) ou ajout à l'agenda, rendez-vous passés.
- **Phase 5 – Questions à poser** et **Résumé pour le médecin** : PDF fabriqué sur le téléphone (`core/pdf.js`), sections au choix, aperçu à l'écran, partage.
- **Accueil** : « À venir » (prochains rendez-vous, prises à cocher).
- **Phase 6 – Ressources** : 8 fiches pratiques (fatigue, maladie invisible, ALD, MDPH/RQTH/AAH, travail, rendez-vous, chaleur et soleil, voyage), 2 fiches pour l'entourage (partageables), annuaire de 16 associations et services, témoignages (EXEMPLES fictifs signalés).
- **Phase 7 – Carte maladie invisible** : message, maladies, besoins, allergies, personne à prévenir, affichage en grand.
- **Phase 7 – Mes données** : sauvegarde (.json), restauration, effacement complet.
- **Phase 7 – Code PIN** : 4 à 6 chiffres, empreinte SHA-256, verrouillage à l'ouverture et au retour, attente après 5 erreurs, « code oublié ».
- **Phase 8** : publication automatique du site sur GitHub Pages (`.github/workflows/publier-site.yml`).
- Android : modules Capacitor Filesystem et Share (partage du PDF et de la sauvegarde).

### Modifié
- Plus aucun bouton « Bientôt » : toutes les sections sont disponibles.
- Espaces insécables françaises dans tous les contenus ; les adresses web longues passent à la ligne.

### À faire avant une diffusion publique
- Faire relire **toutes les fiches** (maladies, fiches pratiques) par un professionnel de santé.
- Vérifier chaque lien, numéro d'urgence et association (`"verifie": false` dans les fichiers).
- Remplacer les témoignages fictifs par de vrais témoignages, avec accord écrit.

### Vérifié
- 39 écrans contrôlés avec axe-core (WCAG 2.1 AA) : **0 erreur**, en clair, en sombre avec très grand texte (anglais) et en fort contraste.
- Aucune zone tactile sous 48 px, aucun débordement à 360 px, aucune erreur dans la console.
- Parcours testés : saisie, journal, traitements, rendez-vous (.ics), questions, PDF (contenu relu), carte, sauvegarde et restauration, PIN, effacement, hors connexion.
- Mode Android simulé : notifications programmées et annulées, partage du PDF.

---

## [0.4.0] — 2026-12-12 — Phase 3 : saisie du jour, journal, mode poussée

### Ajouté
- **Saisie du jour** (`features/saisie/`) : énergie, douleur, fatigue, moral, sommeil, ressentis (14 propositions), « Je suis en poussée » et un mot libre. Tout se fait en touchant des pastilles, toutes les questions sont facultatives. On peut revenir modifier sa saisie.
- **Noter un jour oublié** : choix d'une date passée depuis le journal (les dates futures sont refusées).
- **Mon journal** (`features/journal/`) : toutes les journées, de la plus récente à la plus ancienne, rangées par mois, avec modification et suppression (avec confirmation). Bouton « Voir les journées plus anciennes » au-delà de 30.
- **Ce qui m'aide** (`features/ce-qui-m-aide/`) : 14 idées à cocher et ses propres idées à ajouter. Enregistré tout de suite.
- **Mode poussée complet** : affiche la liste « Ce qui m'aide » et une **saisie ultra-rapide** (2 questions, « en poussée » coché d'office).
- **Accueil** : « Aujourd'hui, c'est noté », bouton « Modifier ma saisie » et **Ma semaine** (7 cases, une par jour noté).
- Fichier de contenus `data/suivi.json` ; composant `choixMultiple` (cases à cocher en pastilles).
- Base locale version 3 : nouveaux tiroirs `journal` et `perso`.

### Corrigé
- **Android : l'heure et les icônes du téléphone chevauchaient le haut de l'écran** quand on faisait défiler. Une bande de la couleur du fond reste maintenant fixée sous la barre du téléphone, et les icônes prennent une couleur lisible (foncées sur fond clair, claires sur fond sombre).

### Limites connues
- Les courbes et statistiques arrivent à la phase 4. La sauvegarde (export / import) arrive à la phase 7 : d'ici là, désinstaller l'application efface le journal.

### Vérifié
- 0 erreur d'accessibilité (axe-core, WCAG 2.1 AA) sur tous les nouveaux écrans, en clair, sombre, fort contraste, très grand texte, français et anglais.
- Aucune zone tactile sous 48 px, pas de débordement horizontal à 360 px, aucune erreur dans la console.
- Enregistrement, reprise des réponses, jour passé, date impossible, suppression, conservation après rechargement.

---

## [0.3.0] — 2026-12-12 — Application Android

### Ajouté
- **Projet Android** (dossier `immuna-android`, technologie Capacitor 9) : Immuna devient une vraie application Android, à partir du même code que le site.
- **Vraies notifications** pour le rappel quotidien dans l'application Android (programmées sur le téléphone, sans serveur). Message clair si la personne refuse les notifications.
- Icône Android (classique, ronde et adaptative), écran de démarrage et icône de notification aux couleurs d'Immuna.
- Recette de **construction automatique de l'APK sur GitHub** (`immuna-android/github-actions/construire-apk.yml`).
- Guide pas à pas `immuna-android/README-ANDROID.md`.
- `core/natif.js` : détecte si Immuna tourne dans l'application Android.

### Modifié
- Dans l'application Android : pas de service worker (inutile), section « Installer » remplacée par « Tu utilises l'application Android », rappel par notification au lieu du fichier agenda.

### Sécurité et vie privée
- Sauvegarde automatique Google **désactivée** (`allowBackup="false"` et règles d'extraction) : les données de santé ne quittent pas le téléphone.

### Limites connues
- L'APK n'a pas pu être compilé dans l'environnement de développement (outils Google non accessibles) : la compilation se fait sur GitHub ou avec Android Studio.

### Vérifié
- Mode Android simulé dans le navigateur : programmation, reprogrammation et annulation du rappel, refus des notifications, 0 erreur d'accessibilité.
- Aucune régression sur le site web (tests complets relancés).

---

## [0.2.0] — 2026-12-12 — Recentrage France et Outre-mer, urgences et médecins

### Modifié
- **Public** : Immuna est désormais pensée pour la **France hexagonale et les Outre-mer**.
- Le choix du **pays** est remplacé par le choix du **territoire** (Hexagone, Guadeloupe, Martinique, Guyane, La Réunion, Mayotte, Saint-Martin, Saint-Barthélemy, Saint-Pierre-et-Miquelon, Nouvelle-Calédonie, Polynésie française, Wallis-et-Futuna). Fichier `data/territoires.json`.
- L'avertissement médical affiche toujours « En cas d'urgence, appelez le 15. », avec un lien vers tous les numéros d'urgence.
- Menu Santé : Urgences, Mes médecins et Trouver un médecin en tête.
- Mode poussée : accès direct aux numéros d'urgence et à Mes médecins.

### Ajouté
- **Numéros d'urgence** (`#/urgences`) : 15, 112, 114 en grand, puis 116 117, 18, 17, 3114, 3919, 119, 115. Bouton d'appel et numéro écrit en clair. Fichier `data/urgences.json` (textes à faire valider, numéros à vérifier).
- **Trouver un médecin** (`#/sante/trouver-medecin`) : médecin de garde, liens vers les annuaires officiels, hôpitaux du territoire (à compléter), guide « Quel spécialiste pour quoi ? ». Fichier `data/medecins.json`.
- **Mes médecins et soignants** (`#/sante/medecins`), avancé depuis la phase 5 : ajouter, modifier, supprimer (avec confirmation), appeler. Stockage local uniquement.
- Composant de **fenêtre de confirmation** accessible (`components/dialogue.js`).
- Formulaires accessibles : résumé des erreurs, messages sous les champs, mention obligatoire/facultatif.

### Supprimé
- `data/pays.json` (remplacé par `data/territoires.json`).

### Corrigé pendant les tests
- Le formulaire ne s'enregistrait pas (effet de bord de la correction « écran lent »).
- Le champ Téléphone n'avait pas le bon style.

### Vérifié
- axe-core (WCAG 2.1 A et AA) : **0 erreur** sur les nouveaux écrans (urgences, trouver un médecin, liste, formulaire, formulaire en erreur, fenêtre de confirmation), en français et en anglais.
- Ajout, modification, suppression et conservation des médecins après rechargement.
- Aucune régression sur les écrans de la phase 1 (hors connexion compris).

---

## [0.1.0] — 2026-12-12 — Phase 1 : les fondations

### Ajouté
- **Structure de l'application** : une seule page, un dossier par fonctionnalité, code commenté en français.
- **Navigation** : barre en bas avec 5 onglets (Accueil, Suivi, Santé, Ressources, Profil). Le bouton « retour » du téléphone fonctionne.
- **Identité visuelle** : palette « Hibiscus » (lavande et mangue) et logo « feuilles-cœur ».
- **Premier lancement** en 4 écrans : présentation + langue et pays, maladies (en attente de la phase 2), confort de lecture, rappel quotidien. Bouton « Passer ».
- **Paramètres** : taille du texte (3 niveaux), thème (automatique, clair, sombre), fort contraste, réduction des animations, langue, pays, rappel quotidien, installation de l'application.
- **Rappel quotidien via l'agenda du téléphone** : création d'un fichier `.ics` (fonctionne sur Android et iPhone).
- **Numéro d'urgence selon le pays** (fichier `data/pays.json`, 37 pays et territoires, numéros à vérifier).
- **Messages du jour** bienveillants (fichier `data/messages-du-jour.json`, 20 messages en français et en anglais).
- **Langues** : français et anglais (fichiers `i18n/`). Structure prête pour d'autres langues, y compris de droite à gauche.
- **Écrans** : Accueil, Mode poussée (version de base), Confidentialité, À propos (mission et avertissement médical), page introuvable.
- **Menus** de Suivi, Santé, Ressources et Profil, avec les sections à venir marquées « Bientôt ».
- **Stockage local** (IndexedDB) des réglages. Rien n'est envoyé sur internet.
- **PWA** : application installable (manifeste et icônes) et utilisable hors connexion (service worker).
- **Accessibilité** : lien d'évitement, focus sur le titre à chaque écran, focus visible, zones tactiles ≥ 48 px, contrastes AA vérifiés, lecteurs d'écran (rôles et états).
- **Documentation** : README.md et CHANGELOG.md.

### Corrigé pendant les tests
- Le mode hors connexion ne s'activait pas toujours (enregistrement du service worker trop tardif).
- Quand on changeait d'écran très vite, un écran lent pouvait en remplacer un plus récent.
- Typographie française : espaces insécables avant « ? ! : » et dans les guillemets.

### Vérifié
- Contrôle automatique d'accessibilité (axe-core, règles WCAG 2.1 A et AA) : **0 erreur** sur tous les écrans, en clair, en sombre, en fort contraste et en très grand texte.
- Aucune erreur dans la console du navigateur.
- Fonctionnement hors connexion et conservation des réglages après rechargement.
