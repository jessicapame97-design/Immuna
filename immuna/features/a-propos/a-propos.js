/* =====================================================================
   ÉCRAN À PROPOS (Profil › À propos)
   Mission d'Immuna et avertissement médical.
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { enteteEcran, avertissementMedical } from "../../components/elements.js";
import { logo } from "../../components/logo.js";

export const VERSION_APPLI = "0.4.0";

export default {
  onglet: "profil",
  titre: () => t("aPropos.titre"),

  async afficher(zone) {
    zone.innerHTML = `
      ${enteteEcran(t("aPropos.titre"), "/profil")}
      <div class="logo-grand">${logo(80)}</div>
      <p style="text-align:center"><strong>Immuna</strong> – ${echapper(t("app.sousTitre"))}<br>
        <span class="texte-secondaire petit">${echapper(t("aPropos.version", { version: VERSION_APPLI }))}</span></p>

      <section class="carte">
        <h2 class="carte-titre">${echapper(t("aPropos.missionTitre"))}</h2>
        <p>${echapper(t("aPropos.mission"))}</p>
        <ul>${t("aPropos.valeurs").map((v) => `<li>${echapper(v)}</li>`).join("")}</ul>
      </section>

      <section class="carte">
        <h2 class="carte-titre">${echapper(t("aPropos.medicalTitre"))}</h2>
        <p>${echapper(t("aPropos.medical"))}</p>
      </section>

      ${await avertissementMedical()}`;
  },
};
