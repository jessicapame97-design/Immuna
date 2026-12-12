/* =====================================================================
   MES MÉDECINS – enregistrement sur l'appareil
   ---------------------------------------------------------------------
   Chaque médecin ou soignant est rangé dans le tiroir « soignants »
   de la base locale (IndexedDB). Rien ne part sur internet.

   Forme d'une fiche :
   {
     id: "…",            identifiant unique (créé automatiquement)
     nom: "Dr Martin",
     specialite: "rhumatologie",   (id de data/medecins.json, ou "")
     specialiteAutre: "",          (si specialite = "autre")
     telephone: "05 94 00 00 00",
     adresse: "",
     notes: "",
     modifieLe: "2026-12-12T20:00:00.000Z"
   }
   ===================================================================== */

import { lire, lireTout, ecrire, supprimer } from "../../core/db.js";

const RAYON = "soignants";

/** Crée un identifiant unique */
function nouvelId() {
  if (window.crypto?.randomUUID) return crypto.randomUUID();
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Tous les médecins, triés par ordre alphabétique */
export async function listerMedecins() {
  const tout = await lireTout(RAYON);
  return Object.values(tout).sort((a, b) => a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }));
}

export const lireMedecin = (id) => lire(RAYON, id);

/** Crée ou met à jour une fiche, et la renvoie */
export async function enregistrerMedecin(fiche) {
  const aEnregistrer = { ...fiche, id: fiche.id || nouvelId(), modifieLe: new Date().toISOString() };
  await ecrire(RAYON, aEnregistrer.id, aEnregistrer);
  return aEnregistrer;
}

export const supprimerMedecin = (id) => supprimer(RAYON, id);
