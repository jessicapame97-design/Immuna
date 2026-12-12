/* =====================================================================
   ÉCRAN « PAGE INTROUVABLE » (adresse inconnue)
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";

export default {
  titre: () => t("introuvable.titre"),

  async afficher(zone) {
    zone.innerHTML = `
      <h1>${echapper(t("introuvable.titre"))}</h1>
      <p>${echapper(t("introuvable.texte"))}</p>
      <a class="bouton" href="#/accueil">${echapper(t("introuvable.retour"))}</a>`;
  },
};
