/* =====================================================================
   MES TRAITEMENTS – enregistrement et rappels
   ---------------------------------------------------------------------
   Tiroir « traitements » : une fiche par traitement
   {
     id, nom: "EXEMPLE", dose: "1 comprimé",
     moments: ["matin", "soir"],
     heures: { matin: "08:00", soir: "20:00" },
     rappel: true/false, actif: true/false, notes: ""
   }
   Tiroir « prises » : une fiche par jour
   { date: "2026-12-12", faites: ["<id>:matin", …] }
   Immuna ne donne AUCUN conseil sur les traitements : elle aide
   seulement à s'en souvenir.
   ===================================================================== */

import { collection } from "../../core/collection.js";
import { lire, ecrire } from "../../core/db.js";
import { t } from "../../core/i18n.js";
import { programmerNotifications, annulerNotifications } from "../rappels/notifications.js";

export const MOMENTS = ["matin", "midi", "soir", "coucher"];
export const HEURES_PAR_DEFAUT = { matin: "08:00", midi: "12:00", soir: "19:00", coucher: "22:00" };

const traitements = collection("traitements");

export async function listerTraitements() {
  return (await traitements.lister()).sort((a, b) => a.nom.localeCompare(b.nom, "fr", { sensitivity: "base" }));
}
export const lireTraitement = traitements.lire;

const clesRappel = (id) => MOMENTS.map((m) => `traitement:${id}:${m}`);

/** Enregistre et (re)programme les rappels. Renvoie l'état des notifications. */
export async function enregistrerTraitement(fiche) {
  const enregistre = await traitements.enregistrer(fiche);
  await annulerNotifications(clesRappel(enregistre.id));
  if (!enregistre.rappel || !enregistre.actif) return { fiche: enregistre, etat: "aucun" };
  const etat = await programmerNotifications(enregistre.moments.map((m) => ({
    cle: `traitement:${enregistre.id}:${m}`,
    titre: t("traitements.notifTitre", { nom: enregistre.nom }),
    texte: [enregistre.dose, t(`traitements.moment.${m}`)].filter(Boolean).join(" – "),
    heure: enregistre.heures?.[m] || HEURES_PAR_DEFAUT[m],
  })));
  return { fiche: enregistre, etat };
}

export async function supprimerTraitement(id) {
  await annulerNotifications(clesRappel(id));
  await traitements.supprimer(id);
}

/* --- Prises du jour --- */
export async function lirePrises(date) {
  return (await lire("prises", date)) ?? { date, faites: [] };
}
export async function marquerPrise(date, cle, faite) {
  const prises = await lirePrises(date);
  const faites = new Set(prises.faites);
  if (faite) faites.add(cle); else faites.delete(cle);
  await ecrire("prises", date, { date, faites: [...faites] });
}
