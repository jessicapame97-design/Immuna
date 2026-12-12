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

const VERSION = "immuna-v5";

const FICHIERS = [
  "./",
  "./index.html",
  "./assets/icones/apple-touch-icon.png",
  "./assets/icones/icon-192.png",
  "./assets/icones/icon-512.png",
  "./assets/icones/icon-maskable-512.png",
  "./assets/logo.svg",
  "./components/dialogue.js",
  "./components/elements.js",
  "./components/formulaire.js",
  "./components/logo.js",
  "./core/a11y.js",
  "./core/app.js",
  "./core/collection.js",
  "./core/db.js",
  "./core/dom.js",
  "./core/donnees.js",
  "./core/fichiers.js",
  "./core/i18n.js",
  "./core/installation.js",
  "./core/natif.js",
  "./core/pdf.js",
  "./core/reglages.js",
  "./core/router.js",
  "./core/verrou.js",
  "./data/associations.json",
  "./data/fiches.json",
  "./data/maladies.json",
  "./data/medecins.json",
  "./data/messages-du-jour.json",
  "./data/suivi.json",
  "./data/temoignages.json",
  "./data/territoires.json",
  "./data/urgences.json",
  "./features/a-propos/a-propos.js",
  "./features/accueil/accueil.js",
  "./features/carte/carte.js",
  "./features/ce-qui-m-aide/ce-qui-m-aide.js",
  "./features/ce-qui-m-aide/stockage-aides.js",
  "./features/confidentialite/confidentialite.js",
  "./features/cuilleres/cuilleres.js",
  "./features/donnees/donnees.js",
  "./features/introuvable/introuvable.js",
  "./features/journal/journal.js",
  "./features/journal/stockage-journal.js",
  "./features/maladies/fiche-maladie.js",
  "./features/maladies/mes-maladies.js",
  "./features/maladies/repertoire.js",
  "./features/maladies/selecteur-maladies.js",
  "./features/maladies/stockage-maladies.js",
  "./features/medecins/medecin-formulaire.js",
  "./features/medecins/medecins.js",
  "./features/medecins/stockage-medecins.js",
  "./features/mode-poussee/mode-poussee.js",
  "./features/parametres/blocs.js",
  "./features/parametres/parametres.js",
  "./features/pin/pin.js",
  "./features/premier-lancement/premier-lancement.js",
  "./features/profil/profil.js",
  "./features/questions/questions.js",
  "./features/rappels/agenda.js",
  "./features/rappels/notifications.js",
  "./features/rapport/rapport.js",
  "./features/rendez-vous/rendez-vous-formulaire.js",
  "./features/rendez-vous/rendez-vous.js",
  "./features/rendez-vous/stockage-rendez-vous.js",
  "./features/ressources/associations.js",
  "./features/ressources/fiches.js",
  "./features/ressources/ressources.js",
  "./features/ressources/temoignages.js",
  "./features/saisie/saisie.js",
  "./features/sante/sante.js",
  "./features/statistiques/statistiques.js",
  "./features/suivi/suivi.js",
  "./features/traitements/stockage-traitements.js",
  "./features/traitements/traitement-formulaire.js",
  "./features/traitements/traitements.js",
  "./features/trouver-medecin/trouver-medecin.js",
  "./features/urgences/urgences.js",
  "./i18n/en.json",
  "./i18n/fr.json",
  "./manifest.webmanifest",
  "./styles/accessibilite.css",
  "./styles/base.css",
  "./styles/composants.css",
  "./styles/themes.css",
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
