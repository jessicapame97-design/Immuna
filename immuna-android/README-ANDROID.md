# 🤖 Immuna pour Android

Ce dossier transforme l'application web **Immuna** (dossier `../immuna`) en **vraie application Android**, grâce à **Capacitor**.

- ✅ Une seule base de code : on modifie toujours `../immuna`, et l'application Android suit.
- ✅ Fonctionne **sans internet** (tous les fichiers sont dans l'application).
- ✅ **Vraies notifications** pour le rappel quotidien, même application fermée.
- ✅ **Vie privée renforcée** : la sauvegarde automatique Google est **désactivée** (`allowBackup="false"`), les données de santé ne quittent jamais le téléphone.
- ✅ Icône, écran de démarrage et icône de notification aux couleurs d'Immuna.

> 📁 **Rangement obligatoire** : les dossiers `immuna` et `immuna-android` doivent être **côte à côte** dans le même dossier.

---

## 🧭 Trois façons d'avoir Immuna sur un téléphone Android

| | Difficulté | Ce qu'il faut |
|---|---|---|
| **A. Installer la PWA** (application web installable) | ⭐ très facile | Le site en ligne (Netlify ou GitHub Pages) |
| **B. GitHub fabrique l'APK pour toi** | ⭐⭐ facile | Un compte GitHub gratuit |
| **C. Android Studio sur ton ordinateur** | ⭐⭐⭐ moyen | Un ordinateur assez puissant (8 Go de mémoire conseillés) |

### A. Installer la PWA (dès aujourd'hui)
1. Mets le dossier `immuna` en ligne sur **https://app.netlify.com/drop** (glisser-déposer).
2. Ouvre l'adresse obtenue dans **Chrome** sur ton téléphone Android.
3. Menu **⋮** › **Installer l'application** (ou « Ajouter à l'écran d'accueil »).
➡️ Immuna apparaît avec son icône, comme une vraie appli. *(Seule différence : le rappel passe par l'agenda au lieu d'une notification.)*

### B. Laisser GitHub fabriquer l'APK (recommandé, gratuit)
GitHub possède déjà tous les outils Android : il construit le fichier `.apk` à ta place.
1. Crée un compte sur **https://github.com** (nous le ferons ensemble à la phase 8).
2. Crée un dépôt et envoie-y les dossiers `immuna` et `immuna-android`.
3. Copie le fichier `immuna-android/github-actions/construire-apk.yml` dans le dépôt, à l'emplacement **`.github/workflows/construire-apk.yml`**.
4. Va dans l'onglet **Actions** du dépôt : la construction démarre (environ 5 minutes).
5. Clique sur la construction terminée › rubrique **Artifacts** › **immuna-apk** : tu télécharges un ZIP qui contient `app-debug.apk`.
6. Installe-le sur le téléphone (voir « Installer l'APK » plus bas).

### C. Avec Android Studio (sur ton ordinateur)
1. Installe **Node.js 24** : https://nodejs.org (version « LTS » ou « Current » ≥ 24).
2. Installe **Android Studio** : https://developer.android.com/studio (il installe aussi le SDK Android et Java).
3. Ouvre un terminal dans le dossier `immuna-android` et tape :
   ```
   npm install
   npm run synchroniser
   npm run ouvrir
   ```
4. Android Studio s'ouvre. Attends la fin de la barre de chargement en bas (la première fois : plusieurs minutes).
5. Menu **Build › Build App Bundle(s) / APK(s) › Build APK(s)**.
6. Une bulle apparaît : clique sur **locate**. Le fichier est `android/app/build/outputs/apk/debug/app-debug.apk`.
   💡 Tu peux aussi brancher ton téléphone en USB et cliquer sur le bouton ▶️ vert : l'application s'installe directement.

---

## 📲 Installer l'APK sur le téléphone
1. Envoie le fichier `app-debug.apk` sur ton téléphone (câble USB, e-mail à toi-même, Google Drive…).
2. Touche le fichier. Android demande d'**autoriser l'installation d'applications inconnues** pour cette source : accepte (c'est normal pour une application qui ne vient pas du Play Store).
3. Ouvre Immuna. Au moment d'activer le rappel, Android demande l'autorisation d'envoyer des **notifications** : accepte.

> ⚠️ L'APK « debug » sert aux **tests**. Pour publier sur le **Google Play Store**, il faudra une version « release » signée et un compte développeur Google (25 $, une seule fois). Nous verrons cela à la phase 8.

---

## 🔄 Après chaque modification de l'application
1. Modifie les fichiers dans `../immuna` (jamais dans `www/` ni dans `android/app/src/main/assets/`).
2. Dans `immuna-android`, tape : `npm run synchroniser`
3. Reconstruis l'APK (méthode B : il suffit d'envoyer le code sur GitHub ; méthode C : Build APK dans Android Studio).
4. Pense à augmenter la version dans `android/app/build.gradle` (`versionCode` +1 et `versionName`), sinon le téléphone peut refuser la mise à jour.

## 📂 Ce que contient ce dossier
```
immuna-android/
├── capacitor.config.json   ← nom, identifiant (fr.immuna.app), couleurs
├── package.json            ← commandes : copier, synchroniser, ouvrir, apk
├── scripts/copier-web.mjs  ← copie ../immuna dans www/
├── github-actions/         ← la recette de construction automatique sur GitHub
└── android/                ← le projet Android (ouvert par Android Studio)
    └── app/src/main/
        ├── AndroidManifest.xml   ← permissions, sauvegarde désactivée
        └── res/                  ← icônes, écran de démarrage, textes
```

## ℹ️ Identifiant de l'application
L'identifiant est **`fr.immuna.app`**. Il est **définitif** une fois l'application publiée sur le Play Store. Si tu préfères un autre identifiant (par exemple avec ton nom de domaine), dis-le avant la publication.
