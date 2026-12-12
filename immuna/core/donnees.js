/* =====================================================================
   CHARGEMENT DES FICHIERS DE CONTENU (dossier data/)
   ---------------------------------------------------------------------
   Les contenus (territoires, urgences, médecins, messages du jour, et plus tard maladies, fiches,
   annuaire…) sont dans des fichiers JSON modifiables sans toucher au code.
   Chaque fichier n'est chargé qu'une fois, puis gardé en mémoire.
   ===================================================================== */

import { reglage } from "./reglages.js";
import { traduireContenu } from "./i18n.js";

const cache = new Map();

/** Charge data/<nom>.json. Ex. : await chargerDonnees("urgences") */
export function chargerDonnees(nom) {
  if (!cache.has(nom)) {
    cache.set(nom, fetch(`data/${nom}.json`).then((r) => {
      if (!r.ok) throw new Error(`Fichier introuvable : data/${nom}.json`);
      return r.json();
    }).catch((erreur) => {
      cache.delete(nom);
      throw erreur;
    }));
  }
  return cache.get(nom);
}

/** Renvoie les informations du territoire choisi (ou null si aucun). */
export async function territoireChoisi() {
  const id = reglage("territoire");
  if (!id) return null;
  const donnees = await chargerDonnees("territoires").catch(() => null);
  return donnees?.territoires.find((t) => t.id === id) || null;
}

/** Message du jour : change chaque jour, identique toute la journée. */
export async function messageDuJour(date = new Date()) {
  const donnees = await chargerDonnees("messages-du-jour").catch(() => null);
  if (!donnees?.messages?.length) return "";
  const debutAnnee = new Date(date.getFullYear(), 0, 0);
  const jourDeLAnnee = Math.floor((date - debutAnnee) / 86400000);
  return traduireContenu(donnees.messages[jourDeLAnnee % donnees.messages.length]);
}
