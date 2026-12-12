/* =====================================================================
   STOCKAGE LOCAL (IndexedDB)
   ---------------------------------------------------------------------
   IndexedDB est une petite base de données rangée DANS le navigateur
   du téléphone ou de l'ordinateur. Rien ne part sur internet.

   Ce fichier « traduit » IndexedDB en 5 fonctions simples :
     lire(rayon, cle)          → récupère une valeur
     ecrire(rayon, cle, valeur) → enregistre une valeur
     lireTout(rayon)           → récupère tout un rayon
     supprimer(rayon, cle)     → supprime une valeur
     toutEffacer()             → supprime toutes les données

   Un « rayon » (object store) est comme un tiroir. Pour en ajouter un
   dans une phase future : ajouter son nom dans RAYONS et augmenter
   VERSION de 1.
   ===================================================================== */

const NOM_BASE = "immuna";
const VERSION = 4;
/* Historique des tiroirs :
   version 1 : reglages
   version 2 : soignants (mes médecins et soignants)
   version 3 : journal (une saisie par jour) et perso (« ce qui m'aide »,
               mes maladies, ma carte…)
   version 4 : energie (cuillères), traitements, prises (traitements pris),
               rendezvous, questions */
export const RAYONS = ["reglages", "soignants", "journal", "perso", "energie", "traitements", "prises", "rendezvous", "questions"];

let promesseBase = null;
/* Si IndexedDB est indisponible (navigation privée sur certains
   navigateurs), on garde les données en mémoire le temps de la visite. */
let memoireSecours = null;

function ouvrirBase() {
  if (promesseBase) return promesseBase;
  promesseBase = new Promise((resoudre, rejeter) => {
    if (!("indexedDB" in window)) return rejeter(new Error("IndexedDB indisponible"));
    const demande = indexedDB.open(NOM_BASE, VERSION);

    // Appelé à la création de la base ou quand VERSION augmente
    demande.onupgradeneeded = () => {
      const base = demande.result;
      RAYONS.forEach((nom) => {
        if (!base.objectStoreNames.contains(nom)) base.createObjectStore(nom);
      });
    };
    demande.onsuccess = () => resoudre(demande.result);
    demande.onerror = () => rejeter(demande.error);
    demande.onblocked = () => rejeter(new Error("Base bloquée"));
  }).catch((erreur) => {
    console.warn("Immuna : stockage en mémoire seulement.", erreur);
    memoireSecours = {};
    RAYONS.forEach((nom) => (memoireSecours[nom] = new Map()));
    return null;
  });
  return promesseBase;
}

/** Exécute une opération sur un rayon et renvoie son résultat. */
async function operation(rayon, mode, action) {
  const base = await ouvrirBase();
  if (!base) return action(null, memoireSecours[rayon]);
  return new Promise((resoudre, rejeter) => {
    const transaction = base.transaction(rayon, mode);
    const magasin = transaction.objectStore(rayon);
    const demande = action(magasin);
    transaction.oncomplete = () => resoudre(demande ? demande.result : undefined);
    transaction.onerror = () => rejeter(transaction.error);
  });
}

export function lire(rayon, cle) {
  return operation(rayon, "readonly", (magasin, memoire) =>
    memoire ? memoire.get(cle) : magasin.get(cle)
  );
}

export function ecrire(rayon, cle, valeur) {
  return operation(rayon, "readwrite", (magasin, memoire) => {
    if (memoire) { memoire.set(cle, valeur); return undefined; }
    return magasin.put(valeur, cle);
  });
}

export function supprimer(rayon, cle) {
  return operation(rayon, "readwrite", (magasin, memoire) => {
    if (memoire) { memoire.delete(cle); return undefined; }
    return magasin.delete(cle);
  });
}

/** Renvoie un objet { cle: valeur } avec tout le contenu d'un rayon. */
export async function lireTout(rayon) {
  const base = await ouvrirBase();
  if (!base) return Object.fromEntries(memoireSecours[rayon]);
  return new Promise((resoudre, rejeter) => {
    const resultat = {};
    const transaction = base.transaction(rayon, "readonly");
    const curseur = transaction.objectStore(rayon).openCursor();
    curseur.onsuccess = () => {
      const c = curseur.result;
      if (c) { resultat[c.key] = c.value; c.continue(); }
    };
    transaction.oncomplete = () => resoudre(resultat);
    transaction.onerror = () => rejeter(transaction.error);
  });
}

/** Supprime TOUTES les données d'Immuna sur cet appareil. */
export async function toutEffacer() {
  const base = await ouvrirBase();
  if (!base) { RAYONS.forEach((nom) => memoireSecours[nom].clear()); return; }
  base.close();
  promesseBase = null;
  await new Promise((resoudre) => {
    const demande = indexedDB.deleteDatabase(NOM_BASE);
    demande.onsuccess = demande.onerror = demande.onblocked = () => resoudre();
  });
}

/** Indique si les données sont vraiment enregistrées (et pas seulement en mémoire). */
export async function stockageDurable() {
  await ouvrirBase();
  return memoireSecours === null;
}

/* ---------------------------------------------------------------------
   SAUVEGARDE ET RESTAURATION (Profil › Mes données)
   --------------------------------------------------------------------- */

/** Toutes les données, rayon par rayon : { reglages: {...}, journal: {...}, … } */
export async function exporterTout() {
  const resultat = {};
  for (const rayon of RAYONS) resultat[rayon] = await lireTout(rayon);
  return resultat;
}

/** Remplace TOUTES les données par celles d'une sauvegarde */
export async function remplacerTout(donnees) {
  const base = await ouvrirBase();
  if (!base) {
    RAYONS.forEach((r) => { memoireSecours[r].clear(); Object.entries(donnees[r] ?? {}).forEach(([c, v]) => memoireSecours[r].set(c, v)); });
    return;
  }
  await new Promise((resoudre, rejeter) => {
    const transaction = base.transaction(RAYONS, "readwrite");
    RAYONS.forEach((r) => {
      const magasin = transaction.objectStore(r);
      magasin.clear();
      Object.entries(donnees[r] ?? {}).forEach(([cle, valeur]) => magasin.put(valeur, cle));
    });
    transaction.oncomplete = () => resoudre();
    transaction.onerror = () => rejeter(transaction.error);
  });
}
