/* =====================================================================
   RAPPELS VIA L'AGENDA DU TÉLÉPHONE (fichier .ics)
   ---------------------------------------------------------------------
   Une application web sans serveur ne peut pas faire sonner le
   téléphone à heure fixe de façon fiable (surtout sur iPhone).
   Solution simple et universelle : on crée un fichier « .ics »
   (format standard des agendas). En l'ouvrant, la personne ajoute
   le rappel dans l'agenda de son téléphone, qui sonnera chaque jour.
   ===================================================================== */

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
  const [h, m] = heure.split(":").map(Number);
  const debut = new Date();
  debut.setHours(h, m, 0, 0);
  if (debut < new Date()) debut.setDate(debut.getDate() + 1); // commence demain si l'heure est passée

  // Heure « flottante » (sans fuseau) : le rappel suit l'heure locale du téléphone
  const lignes = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Immuna//Rappel quotidien//FR",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:immuna-rappel-quotidien-${Date.now()}@immuna.app`,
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
    "END:VCALENDAR",
  ];

  const fichier = new Blob([lignes.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(fichier);
  lien.download = "immuna-rappel.ics";
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(lien.href), 10000);
}
