/* =====================================================================
   COLLECTIONS – listes d'éléments rangées sur l'appareil
   ---------------------------------------------------------------------
   Beaucoup de fonctions d'Immuna gèrent une liste d'éléments
   (traitements, rendez-vous, questions…). Ce fichier évite de réécrire
   le même code à chaque fois.

   Utilisation :
     const traitements = collection("traitements");
     await traitements.lister();        → tous les éléments
     await traitements.lire(id);        → un élément
     await traitements.enregistrer(e);  → crée ou met à jour (renvoie l'élément)
     await traitements.supprimer(id);
   Chaque élément reçoit automatiquement un « id » et une date « modifieLe ».
   ===================================================================== */

import { lire, lireTout, ecrire, supprimer } from "./db.js";

/** Crée un identifiant unique */
export function nouvelId() {
  if (window.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

export function collection(rayon) {
  return {
    async lister() { return Object.values(await lireTout(rayon)); },
    lire: (id) => lire(rayon, id),
    async enregistrer(element) {
      const aEnregistrer = { ...element, id: element.id || nouvelId(), modifieLe: new Date().toISOString() };
      await ecrire(rayon, aEnregistrer.id, aEnregistrer);
      return aEnregistrer;
    },
    supprimer: (id) => supprimer(rayon, id),
  };
}
