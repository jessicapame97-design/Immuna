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
