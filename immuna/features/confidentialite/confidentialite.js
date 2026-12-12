/* =====================================================================
   ÉCRAN CONFIDENTIALITÉ (Profil › Confidentialité)
   Texte en langage simple (FALC). Les textes sont dans i18n/*.json.
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { enteteEcran } from "../../components/elements.js";

export default {
  onglet: "profil",
  titre: () => t("confidentialite.titre"),

  async afficher(zone) {
    zone.innerHTML = `
      ${enteteEcran(t("confidentialite.titre"), "/profil")}
      <div class="carte douce">
        <p class="message-jour"><span aria-hidden="true">🔒 </span>${echapper(t("confidentialite.essentiel"))}</p>
      </div>
      ${t("confidentialite.points").map((p) => `
        <section class="carte">
          <h2 class="carte-titre"><span aria-hidden="true">${p.emoji} </span>${echapper(p.titre)}</h2>
          <p>${echapper(p.texte)}</p>
        </section>`).join("")}
      <a class="bouton" href="#/profil/donnees"><span class="emoji" aria-hidden="true">💾</span> ${echapper(t("profil.donnees"))}</a>
      <a class="bouton secondaire" href="#/profil/pin"><span class="emoji" aria-hidden="true">🔐</span> ${echapper(t("parametres.pin"))}</a>`;
  },
};
