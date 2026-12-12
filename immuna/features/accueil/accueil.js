/* =====================================================================
   ONGLET ACCUEIL
   ---------------------------------------------------------------------
   - message du jour bienveillant (data/messages-du-jour.json)
   - bouton « Comment je me sens aujourd'hui ? » (saisie : phase 3)
   - résumé de la semaine (phase 4)
   - prochains rendez-vous et rappels (phase 5)
   - bouton « Mode poussée »
   ===================================================================== */

import { t, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { messageDuJour } from "../../core/donnees.js";
import { avertissementMedical } from "../../components/elements.js";

/** « Bonjour » ou « Bonsoir » selon l'heure */
function salutation() {
  const heure = new Date().getHours();
  return heure >= 18 || heure < 4 ? t("accueil.bonsoir") : t("accueil.bonjour");
}

export default {
  onglet: "accueil",
  titre: () => t("nav.accueil"),

  async afficher(zone) {
    const message = await messageDuJour();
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

      <a class="bouton" href="#/suivi">
        <span class="emoji" aria-hidden="true">😊</span> ${echapper(t("accueil.question"))}
      </a>

      <h2>${echapper(t("accueil.semaine"))}</h2>
      <div class="carte"><p class="texte-secondaire">${echapper(t("accueil.semaineVide"))}</p></div>

      <h2>${echapper(t("accueil.aVenir"))}</h2>
      <div class="carte"><p class="texte-secondaire">${echapper(t("accueil.aVenirVide"))}</p></div>

      <a class="bouton poussee" href="#/mode-poussee">
        <span class="emoji" aria-hidden="true">🌧️</span> ${echapper(t("accueil.poussee"))}
      </a>

      ${await avertissementMedical()}`;
  },
};
