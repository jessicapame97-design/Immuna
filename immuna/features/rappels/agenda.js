/* =====================================================================
   RAPPELS VIA L'AGENDA DU TÉLÉPHONE (fichier .ics)
   ---------------------------------------------------------------------
   Une application web sans serveur ne peut pas faire sonner le
   téléphone à heure fixe de façon fiable (surtout sur iPhone).
   Solution simple et universelle : on crée un fichier « .ics »
   (format standard des agendas). En l'ouvrant, la personne ajoute
   le rappel dans l'agenda de son téléphone, qui sonnera chaque jour.
   ===================================================================== */

import { enregistrerFichier } from "../../core/fichiers.js";

/** Ajoute un zéro devant les nombres à un chiffre : 7 → "07" */
const deuxChiffres = (n) => String(n).padStart(2, "0");

/** Date au format des agendas : 20261212T200000 */
function formatIcs(date, utc = false) {
  if (utc) {
    return `${date.getUTCFullYear()}${deuxChiffres(date.getUTCMonth() + 1)}${deuxChiffres(date.getUTCDate())}T` +
      `${deuxChiffres(date.getUTCHours())}${deuxChiffres(date.getUTCMinutes())}00Z`;
  }
  return `${date.getFullYear()}${deuxChiffres(date.getMonth() + 1)}${deuxChiffres(date.getDate())}T` +
    `${deuxChiffres(date.getHours())}${deuxChiffres(date.getMinutes())}00`;
}

/** Protège les caractères spéciaux du format .ics */
const protegerIcs = (texte) => String(texte).replace(/[\\;,]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");

/**
 * Crée et télécharge un rappel quotidien.
 * @param {object} o
 * @param {string} o.heure  "HH:MM"
 * @param {string} o.titre  titre de l'événement
 * @param {string} o.description
 */
export function telechargerRappelQuotidien({ heure, titre, description }) {
  return telechargerRappelsQuotidiens({ heures: [heure], titre, description, nom: "immuna-rappel.ics" });
}

/**
 * Crée un fichier avec plusieurs rappels quotidiens (ex. un traitement
 * à prendre matin et soir).
 * @param {object} o
 * @param {string[]} o.heures  ["08:00", "20:00"]
 * @param {string} o.titre
 * @param {string} o.description
 * @param {string} [o.nom]     nom du fichier
 */
export function telechargerRappelsQuotidiens({ heures, titre, description, nom = "immuna-rappels.ics" }) {
  const evenements = heures.flatMap((heure, i) => {
    const [h, m] = heure.split(":").map(Number);
    const debut = new Date();
    debut.setHours(h, m, 0, 0);
    if (debut < new Date()) debut.setDate(debut.getDate() + 1); // commence demain si l'heure est passée
    // Heure « flottante » (sans fuseau) : le rappel suit l'heure locale du téléphone
    return [
      "BEGIN:VEVENT",
      `UID:immuna-rappel-${Date.now()}-${i}@immuna.app`,
      `DTSTAMP:${formatIcs(new Date(), true)}`,
      `DTSTART:${formatIcs(debut)}`,
      "DURATION:PT5M",
      "RRULE:FREQ=DAILY",
      `SUMMARY:${protegerIcs(titre)}`,
      `DESCRIPTION:${protegerIcs(description)}`,
      "BEGIN:VALARM",
      "TRIGGER:PT0M",
      "ACTION:DISPLAY",
      `DESCRIPTION:${protegerIcs(titre)}`,
      "END:VALARM",
      "END:VEVENT",
    ];
  });
  const lignes = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Immuna//Rappel//FR", "CALSCALE:GREGORIAN", ...evenements, "END:VCALENDAR"];
  return telechargerIcs(nom, lignes);
}

/** Crée le fichier .ics et le propose à la personne */
function telechargerIcs(nom, lignes) {
  const fichier = new Blob([lignes.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  return enregistrerFichier({ nom, contenu: fichier });
}

/**
 * Ajoute un rendez-vous unique à l'agenda du téléphone.
 * @param {object} o
 * @param {string} o.date   "AAAA-MM-JJ"
 * @param {string} o.heure  "HH:MM" ou "" (journée entière)
 * @param {string} o.titre
 * @param {string} [o.lieu]
 * @param {string} [o.description]
 */
export function telechargerRendezVous({ date, heure, titre, lieu = "", description = "" }) {
  const [a, mo, j] = date.split("-").map(Number);
  const evenement = [];
  if (heure) {
    const [h, m] = heure.split(":").map(Number);
    evenement.push(`DTSTART:${formatIcs(new Date(a, mo - 1, j, h, m))}`, "DURATION:PT1H");
  } else {
    evenement.push(`DTSTART;VALUE=DATE:${date.replace(/-/g, "")}`);
  }
  const lignes = [
    "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Immuna//Rendez-vous//FR", "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:immuna-rdv-${Date.now()}@immuna.app`,
    `DTSTAMP:${formatIcs(new Date(), true)}`,
    ...evenement,
    `SUMMARY:${protegerIcs(titre)}`,
    lieu ? `LOCATION:${protegerIcs(lieu)}` : "",
    description ? `DESCRIPTION:${protegerIcs(description)}` : "",
    // Alerte la veille (ou 1 jour avant)
    "BEGIN:VALARM", "TRIGGER:-P1D", "ACTION:DISPLAY", `DESCRIPTION:${protegerIcs(titre)}`, "END:VALARM",
    "END:VEVENT", "END:VCALENDAR",
  ].filter(Boolean);
  return telechargerIcs("immuna-rendez-vous.ics", lignes);
}
