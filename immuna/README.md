# 💜 Immuna — l'appli des maladies auto-immunes

**Immuna** est une application compagnon pour les personnes qui vivent avec une maladie auto-immune, **en France hexagonale et dans les Outre-mer** (Guyane, Martinique, Guadeloupe, La Réunion, Mayotte et toutes les collectivités ultramarines).

Sa mission : aider au quotidien, informer avec des mots simples, faire connaître les maladies invisibles et donner de l'espoir.

- 📱 **Installable** sur Android, iPhone et ordinateur (c'est une « PWA », une application web installable).
- 🤖 **Application Android** : le dossier voisin `immuna-android` en fait une vraie application Android (voir `immuna-android/README-ANDROID.md`).
- ✈️ **Fonctionne hors connexion**, une fois ouverte au moins une fois.
- 🔒 **Données de santé 100 % locales** : rien n'est envoyé sur internet. Pas de compte, pas de serveur, pas de publicité.
- ♿ **Accessible** : objectif WCAG 2.1 AA / RGAA. Compatible lecteurs d'écran, navigation au clavier, 3 tailles de texte, mode sombre, fort contraste, réduction des animations.
- 🌍 **Bilingue** : français et anglais, prêt pour le créole et d'autres langues.
- 🚑 **Numéros d'urgence**, page **Trouver un médecin** et liste personnelle **Mes médecins et soignants**.

> ⚠️ **Avertissement** : Immuna ne remplace pas l'avis d'un professionnel de santé. En cas d'urgence, appelez le 15.

---

## 📂 Organisation des fichiers

```
immuna/
├── index.html              ← la page unique de l'application
├── manifest.webmanifest    ← carte d'identité de la PWA (nom, icônes, couleurs)
├── service-worker.js       ← le mode hors connexion
├── README.md               ← ce fichier
├── CHANGELOG.md            ← le journal des versions
│
├── assets/                 ← logo et icônes
├── styles/                 ← l'apparence
│   ├── themes.css          ← 🎨 TOUTES LES COULEURS (clair, sombre, fort contraste)
│   ├── base.css            ← la mise en page générale
│   ├── accessibilite.css   ← tailles de texte, focus, animations
│   └── composants.css      ← boutons, cartes, interrupteurs…
│
├── data/                   ← 📝 LES CONTENUS (modifiables sans toucher au code)
│   ├── territoires.json    ← territoires (Hexagone et Outre-mer)
│   ├── urgences.json       ← numéros d'urgence et d'aide
│   ├── medecins.json       ← « Trouver un médecin » : liens, spécialités, hôpitaux
│   ├── suivi.json          ← saisie du jour : échelles, symptômes, idées, activités (cuillères)
│   ├── maladies.json       ← répertoire des maladies (58 fiches, 11 familles)
│   ├── fiches.json         ← fiches d'information et fiches pour l'entourage
│   ├── associations.json   ← annuaire des associations et services
│   ├── temoignages.json    ← témoignages (EXEMPLES fictifs pour l'instant)
│   └── messages-du-jour.json
│
├── i18n/                   ← 🌍 LES TEXTES DE L'INTERFACE
│   ├── fr.json             ← français (langue par défaut)
│   └── en.json             ← anglais
│
├── core/                   ← ⚙️ le « moteur » (à modifier rarement)
│   ├── app.js              ← démarrage et liste des écrans
│   ├── router.js           ← navigation entre les écrans
│   ├── db.js               ← stockage local (IndexedDB)
│   ├── reglages.js         ← préférences de la personne
│   ├── i18n.js             ← traductions
│   ├── donnees.js          ← lecture des fichiers de data/
│   ├── a11y.js             ← outils d'accessibilité
│   ├── installation.js     ← bouton « Installer l'application »
│   ├── natif.js            ← détecte l'application Android
│   ├── collection.js       ← listes enregistrées (traitements, rendez-vous…)
│   ├── fichiers.js         ← enregistrer / partager un fichier
│   ├── pdf.js              ← fabrique le résumé PDF (sans internet)
│   ├── verrou.js           ← code PIN et écran de verrouillage
│   └── dom.js              ← petits outils
│
├── components/             ← 🧩 pièces réutilisables (logo, interrupteur, listes…)
└── features/               ← 🗂️ UN DOSSIER PAR FONCTIONNALITÉ
    ├── accueil/  suivi/  sante/  ressources/  profil/
    ├── premier-lancement/  parametres/  mode-poussee/  rappels/
    ├── urgences/  trouver-medecin/  medecins/
    ├── saisie/  journal/  ce-qui-m-aide/  statistiques/  cuilleres/
    ├── maladies/  traitements/  rendez-vous/  questions/  rapport/
    ├── ressources/  carte/  donnees/  pin/
    └── confidentialite/  a-propos/  introuvable/
```

---

## ▶️ Lancer l'application

> 💡 **Pourquoi pas un simple double-clic sur `index.html` ?**
> Pour des raisons de sécurité, les navigateurs n'autorisent pas une application moderne à lire ses propres fichiers quand on l'ouvre en double-clic. Il faut passer par un petit « serveur », comme sur internet. Voici trois façons de faire, de la plus simple à la plus technique.

### Option A — En ligne en 1 minute, sans rien installer (idéal pour tester sur téléphone)
1. Va sur **https://app.netlify.com/drop**.
2. **Glisse le dossier `immuna`** entier dans la zone prévue.
3. Netlify te donne une adresse en `https://…netlify.app`. Ouvre-la sur ton ordinateur **et sur ton téléphone** : tout fonctionne, y compris l'installation et le mode hors connexion.

*(C'est seulement pour tester. La mise en ligne officielle se fera sur GitHub Pages, à la phase 8.)*

### Option B — Avec Visual Studio Code (recommandé pour travailler sur le code)
1. Installe **Visual Studio Code** (gratuit) : https://code.visualstudio.com
2. Dans VS Code, ouvre l'onglet **Extensions** (les 4 petits carrés à gauche), cherche **Live Server** et installe-la.
3. Menu **Fichier › Ouvrir le dossier…** et choisis le dossier `immuna`.
4. Clic droit sur `index.html` › **Open with Live Server**. L'application s'ouvre dans ton navigateur.
5. Chaque fois que tu enregistres un fichier, la page se recharge toute seule.

### Option C — Avec Python (si Python est installé)
Dans un terminal, place-toi dans le dossier `immuna` puis tape :
```
python3 -m http.server 8000
```
Ouvre ensuite **http://localhost:8000** dans ton navigateur.

### 🧹 Astuce : repartir de zéro
Pour revoir le parcours de premier lancement : **Profil › Paramètres › Revoir la présentation**.
Pour tout effacer pendant les tests : dans Chrome, touche `F12` › onglet **Application** › **Storage** › **Clear site data**.

---

## ✏️ Modifier les contenus (sans toucher au code)

Les fichiers `.json` sont de simples fichiers texte. Ouvre-les avec VS Code (ou le Bloc-notes).

**Trois règles pour ne rien casser :**
1. Les textes sont **entre guillemets droits** : `"comme ceci"`.
2. Les éléments d'une liste sont **séparés par des virgules**, mais **pas de virgule après le dernier**.
3. Pour mettre des guillemets *dans* un texte, utilise les guillemets français « » (ou écris `\"`).

> 💡 Si l'application ne s'affiche plus après une modification, colle le contenu du fichier sur **https://jsonlint.com** : le site indique la ligne de l'erreur.

### Changer un texte de l'interface
Ouvre `i18n/fr.json` (français) ou `i18n/en.json` (anglais), trouve le texte et modifie-le.
Exemple : pour changer le bouton principal de l'Accueil, modifie `"question"` dans la partie `"accueil"`.

### Ajouter un message du jour
Ouvre `data/messages-du-jour.json` et ajoute une ligne dans la liste :
```json
{ "fr": "Mon nouveau message.", "en": "My new message." },
```

### Modifier les numéros d'urgence
Ouvre `data/urgences.json`. Chaque numéro a : `numero`, `nom`, `quand` (quand appeler), `important` (affiché en grand) et `gratuit`.
⚠️ **Vérifie chaque numéro et chaque texte auprès d'une source officielle** (service-public.fr, sante.gouv.fr) avant la mise en ligne publique, puis passe `"verifie"` à `true`.

### Modifier la saisie du jour (symptômes, idées « Ce qui m'aide »)
Ouvre `data/suivi.json`.
- `symptomes` : la liste des ressentis proposés. Chaque élément a un `id` (sans espace ni accent, **à ne jamais changer** une fois l'appli utilisée), un `emoji` et un `texte` en `fr` et `en`.
- `idees` : les idées proposées dans « Ce qui m'aide », même forme.
- `echelles` : les réponses possibles (énergie, douleur…). Ne change que les `texte` et les `emoji`, pas les `valeur`.

### Modifier une fiche maladie
Ouvre `data/maladies.json`. Chaque maladie a : `id` (ne jamais le changer), `categorie`, `nom`, `autresNoms`, `resume`, `signes` et `specialistes` (ids de `data/medecins.json`).
⚠️ **Tous ces textes doivent être relus par un professionnel de santé** avant la mise en ligne publique. Ensuite, passe `"valide"` à `true`.

### Modifier les fiches d'information ou l'annuaire
- `data/fiches.json` : `public` vaut `"moi"` (fiches pratiques) ou `"entourage"` (fiches pour les proches). Chaque fiche a des `sections` avec un `titre` et des `points`.
- `data/associations.json` : vérifie chaque lien et chaque numéro sur le site officiel, puis passe `"verifie"` à `true`. Le champ `maladies` relie une association aux maladies concernées (elle s'affiche en premier pour les personnes concernées).
- `data/temoignages.json` : remplace les exemples fictifs par de vrais témoignages, **avec l'accord écrit des personnes**, puis passe `"exemple"` à `false`.

### Compléter les hôpitaux d'un territoire
Ouvre `data/medecins.json`, partie `"hopitaux"`. Remplis `telephone` et `site` avec des coordonnées **vérifiées** :
```json
"martinique": [
  { "nom": "CHU de Martinique", "telephone": "05 96 …", "site": "https://…" }
]
```
Pour ajouter un territoire, utilise son identifiant (`"reunion"`, `"mayotte"`…) tel qu'écrit dans `data/territoires.json`. Tant que `telephone` et `site` sont vides, l'application affiche « Coordonnées à compléter ».

### Ajouter une spécialité (Mes médecins / Trouver un médecin)
Dans `data/medecins.json`, partie `"specialites"`, ajoute une ligne. Si `role` est rempli, la spécialité apparaît aussi dans le guide « Quel spécialiste pour quoi ? ».

### Ajouter une langue
1. Copie `i18n/fr.json`, renomme la copie (ex. `es.json` pour l'espagnol) et traduis les textes, **sans toucher aux mots avant les deux-points** (les « clés »).
2. Dans `core/i18n.js`, ajoute une ligne dans `LANGUES` : `{ code: "es", nom: "Español", dir: "ltr" }` (`"rtl"` pour l'arabe ou l'hébreu).
3. Dans `service-worker.js`, ajoute `"./i18n/es.json"` dans la liste `FICHIERS`.
4. Pour les contenus (messages du jour, urgences, territoires, et plus tard maladies, fiches…), ajoute `"es": "..."` à côté de `"fr"` et `"en"`. Si une traduction manque, le français s'affiche.

### Changer une couleur
Toutes les couleurs sont dans `styles/themes.css`. ⚠️ Vérifie le contraste avec un outil comme https://webaim.org/resources/contrastchecker/ (au moins **4,5:1** pour le texte).

---

## 🚀 Mettre en ligne (GitHub Pages)

La recette `.github/workflows/publier-site.yml` publie le site automatiquement à chaque modification du dossier `immuna`.

**Une seule fois** : sur GitHub, ouvre le dépôt › **Settings** › **Pages** › *Source* : choisis **GitHub Actions**. Puis **Actions** › « Publier le site » › **Run workflow**.
Adresse du site : https://jessicapame97-design.github.io/Immuna/

Pour mémoire, sans la recette :
1. Créer un compte gratuit sur https://github.com
2. Créer un dépôt (par exemple `immuna`) et y envoyer le contenu du dossier.
3. Dans le dépôt : **Settings › Pages › Branch : main › Save**.
4. L'application est en ligne à l'adresse `https://ton-pseudo.github.io/immuna/`.

> ⚠️ **À chaque mise à jour**, augmente le numéro `VERSION` en haut de `service-worker.js` (ex. `"immuna-v1"` → `"immuna-v2"`), sinon les téléphones garderont l'ancienne version.

---

## 🔐 Confidentialité

- Toutes les données sont stockées **sur l'appareil** (IndexedDB, une petite base de données du navigateur).
- **Aucune** donnée n'est envoyée sur un serveur. Aucun outil de statistiques ni de publicité.
- Tout (médecins, journal, traitements, rendez-vous, carte…) est rangé dans le même stockage local, jamais envoyé.
- **Profil › Mes données** : sauvegarder dans un fichier, remettre une sauvegarde, tout effacer (double confirmation).
- **Code PIN** facultatif : seule une empreinte (SHA-256 avec sel) est enregistrée, jamais le code. Verrouillage à l'ouverture et après 2 minutes en arrière-plan.
- Le résumé PDF est fabriqué sur l'appareil ; la personne choisit à qui elle l'envoie.

## ♿ Accessibilité — ce qui est déjà en place

- Structure de page claire (titres, régions, navigation), lien « Aller au contenu ».
- À chaque changement d'écran, le focus va sur le titre : le lecteur d'écran annonce la page.
- Focus clavier toujours visible ; tous les éléments sont utilisables au clavier.
- Zones tactiles d'au moins 48 × 48 px.
- Contrastes vérifiés (AA) en clair et en sombre ; mode fort contraste (16:1).
- 3 tailles de texte, mode sombre automatique, réduction des animations (respecte aussi le réglage du téléphone).
- Listes déroulantes avec « - » comme option par défaut.
- Formulaires : libellés reliés aux champs, mention « obligatoire », erreurs annoncées (résumé en haut avec liens + message sous le champ).
- Fenêtre de confirmation accessible (le focus y reste, Échap pour annuler, retour du focus au bouton d'origine).
- Boutons d'appel : le numéro reste toujours écrit en clair.
- Interrupteurs et choix accessibles (rôles et états lus par TalkBack et VoiceOver).
- Saisie du jour presque sans écrire : des pastilles à toucher, toutes les questions facultatives.
- Contrôle automatique avec **axe-core** : 0 erreur sur tous les écrans (vérifié à chaque phase).

## 📜 Licence et crédits

Projet Immuna. Licence à définir.
