/* =====================================================================
   MES RENDEZ-VOUS – enregistrement et rappel la veille
   Tiroir « rendezvous » :
   { id, date: "2026-12-20", heure: "14:30", avec: "<id médecin>" ou "",
     avecAutre: "texte libre", lieu: "", motif: "", notes: "" }
   ===================================================================== */

import { collection } from "../../core/collection.js";
import { t, formaterDate } from "../../core/i18n.js";
import { cleJour, dateDepuisCle } from "../journal/stockage-journal.js";
import { programmerNotifications, annulerNotifications } from "../rappels/notifications.js";

const rendezVous = collection("rendezvous");

/** Tous les rendez-vous, du plus proche au plus lointain */
export async function listerRendezVous() {
  return (await rendezVous.lister()).sort((a, b) => `${a.date}${a.heure}`.localeCompare(`${b.date}${b.heure}`));
}
export const lireRendezVous = rendezVous.lire;

/** Les prochains rendez-vous (aujourd'hui compris) */
export async function prochainsRendezVous(nombre = 3) {
  const aujourdhui = cleJour();
  return (await listerRendezVous()).filter((r) => r.date >= aujourdhui).slice(0, nombre);
}

export async function enregistrerRendezVous(rdv, nomAvec) {
  const enregistre = await rendezVous.enregistrer(rdv);
  const cle = `rdv:${enregistre.id}`;
  await annulerNotifications([cle]);
  // Rappel la veille à 18 h (application Android)
  const veille = dateDepuisCle(enregistre.date);
  veille.setDate(veille.getDate() - 1);
  veille.setHours(18, 0, 0, 0);
  const etat = await programmerNotifications([{
    cle,
    titre: t("rdv.notifTitre"),
    texte: [formaterDate(dateDepuisCle(enregistre.date)), enregistre.heure, nomAvec].filter(Boolean).join(" – "),
    date: veille,
  }]);
  return { fiche: enregistre, etat };
}

export async function supprimerRendezVous(id) {
  await annulerNotifications([`rdv:${id}`]);
  await rendezVous.supprimer(id);
}
