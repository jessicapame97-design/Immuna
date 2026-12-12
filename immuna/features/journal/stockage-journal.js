/* =====================================================================
   JOURNAL – enregistrement des saisies sur l'appareil
   ---------------------------------------------------------------------
   Une saisie par jour, rangée dans le tiroir « journal » de la base
   locale (IndexedDB). La clé est la date du jour : "2026-12-12".
   Rien ne part sur internet.

   Forme d'une saisie (toutes les réponses sont facultatives) :
   {
     date: "2026-12-12",
     energie: "0" à "4",  douleur: "0" à "4",  fatigue: "0" à "4",
     humeur: "0" à "4",   sommeil: "0" à "2",
     symptomes: ["yeux-secs", …],   (ids de data/suivi.json)
     poussee: true / false,         (« je suis en poussée »)
     note: "texte libre",
     modifieLe: "2026-12-12T20:00:00.000Z"
   }
   ===================================================================== */

import { lire, lireTout, ecrire, supprimer } from "../../core/db.js";

const RAYON = "journal";

/** Les questions à échelle, dans l'ordre d'affichage */
export const QUESTIONS = ["energie", "douleur", "fatigue", "humeur", "sommeil"];

/** Date locale au format "AAAA-MM-JJ" (le jour du téléphone, pas celui de Londres) */
export function cleJour(date = new Date()) {
  const deux = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${deux(date.getMonth() + 1)}-${deux(date.getDate())}`;
}

/** Transforme "AAAA-MM-JJ" en date (à midi, pour éviter les soucis d'heure d'été) */
export function dateDepuisCle(cle) {
  const [a, m, j] = cle.split("-").map(Number);
  return new Date(a, m - 1, j, 12);
}

/** Vrai si la clé est une vraie date, qui n'est pas dans le futur */
export function cleValide(cle) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(cle)) return false;
  const d = dateDepuisCle(cle);
  return cleJour(d) === cle && cle <= cleJour();
}

/** Vrai si la saisie contient au moins une réponse */
export function saisieRemplie(s) {
  return Boolean(s) && (QUESTIONS.some((q) => s[q] !== undefined && s[q] !== "")
    || s.symptomes?.length > 0 || s.poussee || Boolean(s.note));
}

export const lireJour = (cle) => lire(RAYON, cle);

export async function enregistrerJour(saisie) {
  const aEnregistrer = { ...saisie, modifieLe: new Date().toISOString() };
  await ecrire(RAYON, saisie.date, aEnregistrer);
  return aEnregistrer;
}

export const supprimerJour = (cle) => supprimer(RAYON, cle);

/** Toutes les saisies, de la plus récente à la plus ancienne */
export async function listerJours() {
  const tout = await lireTout(RAYON);
  return Object.values(tout).sort((a, b) => b.date.localeCompare(a.date));
}

/** Les clés des 7 derniers jours (aujourd'hui compris), du plus ancien au plus récent */
export function septDerniersJours() {
  const jours = [];
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    jours.push(cleJour(d));
  }
  return jours;
}

/* Petit message à afficher une seule fois sur l'écran suivant
   (ex. « C'est noté » après un enregistrement). */
let messageAAfficher = "";
export function preparerMessage(texte) { messageAAfficher = texte; }
export function prendreMessage() { const m = messageAAfficher; messageAAfficher = ""; return m; }
