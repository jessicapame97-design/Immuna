/* =====================================================================
   MES MALADIES
   Adresses : #/sante/maladies           → ma liste
              #/sante/maladies/ajouter   → choisir dans le répertoire
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { enteteEcran, avertissementMedical } from "../../components/elements.js";
import { mesMaladiesLisibles, retirerMaladie } from "./stockage-maladies.js";
import { selecteurMaladies, brancherSelecteurMaladies } from "./selecteur-maladies.js";

export default {
  onglet: "sante",
  titre: () => t("maladies.mesTitre"),

  async afficher(zone, params) {
    if (params[0] === "ajouter") {
      zone.innerHTML = `
        ${enteteEcran(t("maladies.ajouterTitre"), "/sante/maladies")}
        <p>${echapper(t("maladies.ajouterIntro"))}</p>
        ${await selecteurMaladies()}
        <a class="bouton" href="#/sante/maladies" style="margin-top:24px">${echapper(t("maladies.termine"))}</a>`;
      await brancherSelecteurMaladies(zone);
      return;
    }

    const mes = await mesMaladiesLisibles();
    zone.innerHTML = `
      ${enteteEcran(t("maladies.mesTitre"), "/sante")}
      <p class="texte-secondaire petit"><span aria-hidden="true">🔒 </span>${echapper(t("maladies.prive"))}</p>
      ${mes.length ? `
        <ul class="liste-simple">
          ${mes.map((m) => `
            <li class="carte">
              <h2 class="carte-titre">${echapper(m.nom)}</h2>
              <div class="boutons-ligne">
                ${m.fiche ? `<a class="bouton secondaire" href="#/ressources/maladie/${m.id}">${echapper(t("maladies.voirFiche"))}<span class="visuellement-cache"> : ${echapper(m.nom)}</span></a>` : ""}
                <button type="button" class="bouton secondaire bouton-danger" data-retirer="${echapper(m.id)}" data-nom="${echapper(m.nom)}">
                  ${echapper(t("aides.retirer"))}<span class="visuellement-cache"> : ${echapper(m.nom)}</span></button>
              </div>
            </li>`).join("")}
        </ul>`
      : `<div class="carte douce"><p>${echapper(t("maladies.vide"))}</p></div>`}
      <a class="bouton" href="#/sante/maladies/ajouter" id="bouton-ajouter-maladie">
        <span class="emoji" aria-hidden="true">➕</span> ${echapper(t("maladies.ajouterTitre"))}</a>
      <a class="bouton discret" href="#/ressources/maladies">${echapper(t("maladies.repertoireTitre"))}</a>
      ${await avertissementMedical()}`;

    zone.querySelectorAll("[data-retirer]").forEach((bouton) => bouton.addEventListener("click", async () => {
      await retirerMaladie(bouton.dataset.retirer);
      annoncer(t("maladies.retireeAnnonce", { nom: bouton.dataset.nom }));
      await rafraichir();
      document.getElementById("bouton-ajouter-maladie")?.focus();
    }));
  },
};
