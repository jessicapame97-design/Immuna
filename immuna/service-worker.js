/* =====================================================================
   SERVICE WORKER – le mode hors connexion
   ---------------------------------------------------------------------
   Ce petit programme tourne en arrière-plan dans le navigateur.
   Il garde une copie de l'application sur l'appareil pour qu'elle
   s'ouvre même sans internet.

   ⚠️ À CHAQUE MISE À JOUR DE L'APPLICATION :
     augmenter le numéro de VERSION ci-dessous (ex. "v2" → "v3").
     Ainsi, les téléphones téléchargent la nouvelle version.

   AJOUT D'UN FICHIER : l'ajouter dans la liste FICHIERS pour qu'il soit
   disponible hors connexion dès la première visite.
   ===================================================================== */

const VERSION = "immuna-v4";

const FICHIERS = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  // Styles
  "./styles/themes.css",
  "./styles/base.css",
  "./styles/accessibilite.css",
  "./styles/composants.css",
  // Moteur
  "./core/app.js",
  "./core/a11y.js",
  "./core/db.js",
  "./core/dom.js",
  "./core/donnees.js",
  "./core/i18n.js",
  "./core/installation.js",
  "./core/natif.js",
  "./core/reglages.js",
  "./core/router.js",
  // Composants
  "./components/dialogue.js",
  "./components/elements.js",
  "./components/formulaire.js",
  "./components/logo.js",
  // Écrans
  "./features/a-propos/a-propos.js",
  "./features/accueil/accueil.js",
  "./features/confidentialite/confidentialite.js",
  "./features/introuvable/introuvable.js",
  "./features/medecins/medecin-formulaire.js",
  "./features/medecins/medecins.js",
  "./features/medecins/stockage-medecins.js",
  "./features/saisie/saisie.js",
  "./features/journal/journal.js",
  "./features/journal/stockage-journal.js",
  "./features/ce-qui-m-aide/ce-qui-m-aide.js",
  "./features/ce-qui-m-aide/stockage-aides.js",
  "./features/mode-poussee/mode-poussee.js",
  "./features/parametres/blocs.js",
  "./features/parametres/parametres.js",
  "./features/premier-lancement/premier-lancement.js",
  "./features/profil/profil.js",
  "./features/rappels/agenda.js",
  "./features/rappels/notifications.js",
  "./features/ressources/ressources.js",
  "./features/sante/sante.js",
  "./features/suivi/suivi.js",
  "./features/trouver-medecin/trouver-medecin.js",
  "./features/urgences/urgences.js",
  // Textes et contenus
  "./i18n/fr.json",
  "./i18n/en.json",
  "./data/territoires.json",
  "./data/urgences.json",
  "./data/suivi.json",
  "./data/medecins.json",
  "./data/messages-du-jour.json",
  // Images
  "./assets/logo.svg",
  "./assets/icones/icon-192.png",
  "./assets/icones/icon-512.png",
  "./assets/icones/icon-maskable-512.png",
  "./assets/icones/apple-touch-icon.png",
];

/* 1. Installation : on met tous les fichiers de côté */
self.addEventListener("install", (evenement) => {
  evenement.waitUntil(
    caches.open(VERSION).then((cache) => cache.addAll(FICHIERS)).then(() => self.skipWaiting())
  );
});

/* 2. Activation : on supprime les anciennes versions */
self.addEventListener("activate", (evenement) => {
  evenement.waitUntil(
    caches.keys()
      .then((noms) => Promise.all(noms.filter((nom) => nom !== VERSION).map((nom) => caches.delete(nom))))
      .then(() => self.clients.claim())
  );
});

/* 3. Chaque demande de fichier :
      - contenus (data/ et i18n/) : on essaie internet d'abord pour avoir
        la version la plus récente, sinon la copie ;
      - le reste : la copie d'abord (rapide), sinon internet. */
self.addEventListener("fetch", (evenement) => {
  const requete = evenement.request;
  if (requete.method !== "GET") return;
  const url = new URL(requete.url);
  if (url.origin !== self.location.origin) return; // on ne touche pas aux autres sites

  const estContenu = url.pathname.includes("/data/") || url.pathname.includes("/i18n/");

  if (estContenu) {
    evenement.respondWith(
      fetch(requete)
        .then((reponse) => {
          const copie = reponse.clone();
          caches.open(VERSION).then((cache) => cache.put(requete, copie));
          return reponse;
        })
        .catch(() => caches.match(requete))
    );
    return;
  }

  evenement.respondWith(
    caches.match(requete, { ignoreSearch: true }).then((enCache) => {
      if (enCache) return enCache;
      return fetch(requete).then((reponse) => {
        if (reponse.ok) {
          const copie = reponse.clone();
          caches.open(VERSION).then((cache) => cache.put(requete, copie));
        }
        return reponse;
      }).catch(() => (requete.mode === "navigate" ? caches.match("./index.html") : undefined));
    })
  );
});
