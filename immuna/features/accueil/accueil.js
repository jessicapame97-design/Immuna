/* =====================================================================
   ONGLET ACCUEIL
   ---------------------------------------------------------------------
   - message du jour bienveillant (data/messages-du-jour.json)
   - bouton « Comment je me sens aujourd'hui ? » (saisie du jour)
   - ma semaine : les jours notés sur les 7 derniers jours
     (courbes détaillées : phase 4)
   - prochains rendez-vous et rappels (phase 5)
   - bouton « Mode poussée »
   ===================================================================== */

import { t, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { messageDuJour } from "../../core/donnees.js";
import { avertissementMedical } from "../../components/elements.js";
import { cleJour, dateDepuisCle, listerJours, septDerniersJours } from "../journal/stockage-journal.js";

/** Les 7 derniers jours : une case par jour, cochée si une saisie existe */
function blocSemaine(saisies) {
  const notes = new Set(saisies.map((s) => s.date));
  const jours = septDerniersJours();
  const nombre = jours.filter((j) => notes.has(j)).length;
  return `
    <div class="carte">
      <p>${echapper(nombre ? t("accueil.semaineNombre", { n: nombre }) : t("accueil.semaineVide"))}</p>
      <ul class="semaine-points" aria-hidden="true">
        ${jours.map((j) => `
          <li><span class="point ${notes.has(j) ? "rempli" : ""}">${notes.has(j) ? "✓" : ""}</span>
            ${echapper(formaterDate(dateDepuisCle(j), { weekday: "narrow" }))}</li>`).join("")}
      </ul>
      ${nombre ? `<a class="bouton discret" href="#/suivi/journal">${echapper(t("accueil.voirJournal"))}</a>` : ""}
    </div>`;
}

/** « Bonjour » ou « Bonsoir » selon l'heure */
function salutation() {
  const heure = new Date().getHours();
  return heure >= 18 || heure < 4 ? t("accueil.bonsoir") : t("accueil.bonjour");
}

export default {
  onglet: "accueil",
  titre: () => t("nav.accueil"),

  async afficher(zone) {
    const [message, saisies] = await Promise.all([messageDuJour(), listerJours()]);
    const dejaNote = saisies.some((s) => s.date === cleJour());
    zone.innerHTML = `
      <h1>${echapper(salutation())} <span aria-hidden="true">🌿</span></h1>
      <p class="texte-secondaire">${echapper(formaterDate(new Date()))}</p>

      ${message ? `
        <section class="carte douce" aria-labelledby="titre-message">
          <h2 class="carte-titre petit texte-secondaire" id="titre-message">
            <span aria-hidden="true">💛 </span>${echapper(t("accueil.messageDuJour"))}
          </h2>
          <p class="message-jour">${echapper(message)}</p>
        </section>` : ""}

      ${dejaNote ? `<p class="message-ok"><span aria-hidden="true">✓ </span>${echapper(t("accueil.dejaNote"))}</p>` : ""}
      <a class="bouton" href="#/suivi/saisie">
        <span class="emoji" aria-hidden="true">${dejaNote ? "✏️" : "😊"}</span>
        ${echapper(dejaNote ? t("accueil.modifierSaisie") : t("accueil.question"))}
      </a>

      <h2>${echapper(t("accueil.semaine"))}</h2>
      ${blocSemaine(saisies)}

      <h2>${echapper(t("accueil.aVenir"))}</h2>
      <div class="carte"><p class="texte-secondaire">${echapper(t("accueil.aVenirVide"))}</p></div>

      <a class="bouton poussee" href="#/mode-poussee">
        <span class="emoji" aria-hidden="true">🌧️</span> ${echapper(t("accueil.poussee"))}
      </a>

      ${await avertissementMedical()}`;
  },
};
