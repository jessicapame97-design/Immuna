/* =====================================================================
   RAPPEL QUOTIDIEN PAR NOTIFICATION (application Android)
   ---------------------------------------------------------------------
   Dans l'application Android, Immuna peut programmer une vraie
   notification chaque jour, même quand l'application est fermée.
   Tout se passe sur le téléphone : aucun serveur n'est utilisé.
   (Sur le site web, on utilise à la place le fichier agenda .ics.)
   ===================================================================== */

import { moduleNatif } from "../../core/natif.js";

const ID_RAPPEL_QUOTIDIEN = 1;

/** Vrai si les notifications du téléphone sont disponibles. */
export const notificationsDisponibles = () => Boolean(moduleNatif("LocalNotifications"));

/**
 * Programme (ou reprogramme) le rappel quotidien.
 * Renvoie "ok", "refuse" (la personne a refusé les notifications) ou "indisponible".
 */
export async function programmerRappelQuotidien({ heure, titre, texte }) {
  const notifications = moduleNatif("LocalNotifications");
  if (!notifications) return "indisponible";
  try {
    // Android 13 et plus demande l'accord de la personne
    let { display } = await notifications.checkPermissions();
    if (display !== "granted") ({ display } = await notifications.requestPermissions());
    if (display !== "granted") return "refuse";

    await annulerRappelQuotidien();
    const [h, m] = heure.split(":").map(Number);
    await notifications.schedule({
      notifications: [{
        id: ID_RAPPEL_QUOTIDIEN,
        title: titre,
        body: texte,
        // « on » = tous les jours à cette heure-là
        schedule: { on: { hour: h, minute: m } },
      }],
    });
    return "ok";
  } catch (erreur) {
    console.warn("Immuna : rappel non programmé.", erreur);
    return "indisponible";
  }
}

/** Supprime le rappel quotidien. */
export async function annulerRappelQuotidien() {
  const notifications = moduleNatif("LocalNotifications");
  if (!notifications) return;
  try {
    await notifications.cancel({ notifications: [{ id: ID_RAPPEL_QUOTIDIEN }] });
  } catch { /* rien à annuler */ }
}

/* ---------------------------------------------------------------------
   AUTRES NOTIFICATIONS (traitements, rendez-vous)
   Chaque notification a un numéro. On le calcule à partir d'un texte
   (ex. "traitement:abc:matin") : le même texte donne toujours le même
   numéro, ce qui permet de l'annuler ou de la remplacer plus tard.
   --------------------------------------------------------------------- */

/** Numéro de notification (entre 1000 et 2 000 000 000) à partir d'un texte */
export function numeroNotification(texte) {
  let h = 0;
  for (const c of texte) h = (h * 31 + c.codePointAt(0)) >>> 0;
  return 1000 + (h % 1999999000);
}

/** Demande l'accord si besoin. Renvoie "ok", "refuse" ou "indisponible". */
async function autoriser() {
  const notifications = moduleNatif("LocalNotifications");
  if (!notifications) return "indisponible";
  try {
    let { display } = await notifications.checkPermissions();
    if (display !== "granted") ({ display } = await notifications.requestPermissions());
    return display === "granted" ? "ok" : "refuse";
  } catch { return "indisponible"; }
}

/**
 * Programme des notifications.
 * @param {Array<{cle:string, titre:string, texte:string, heure?:string, date?:Date}>} liste
 *   heure "HH:MM" → tous les jours ;  date → une seule fois
 */
export async function programmerNotifications(liste) {
  const etat = await autoriser();
  if (etat !== "ok") return etat;
  const notifications = moduleNatif("LocalNotifications");
  const aProgrammer = liste.map((n) => {
    const base = { id: numeroNotification(n.cle), title: n.titre, body: n.texte };
    if (n.heure) {
      const [h, m] = n.heure.split(":").map(Number);
      return { ...base, schedule: { on: { hour: h, minute: m } } };
    }
    return { ...base, schedule: { at: n.date, allowWhileIdle: true } };
  }).filter((n) => n.schedule.on || n.schedule.at > new Date());
  try {
    if (aProgrammer.length) await notifications.schedule({ notifications: aProgrammer });
    return "ok";
  } catch (erreur) {
    console.warn("Immuna : notifications non programmées.", erreur);
    return "indisponible";
  }
}

/** Annule des notifications à partir de leurs clés */
export async function annulerNotifications(cles) {
  const notifications = moduleNatif("LocalNotifications");
  if (!notifications || !cles.length) return;
  try {
    await notifications.cancel({ notifications: cles.map((c) => ({ id: numeroNotification(c) })) });
  } catch { /* rien à annuler */ }
}
