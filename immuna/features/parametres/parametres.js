/* =====================================================================
   ÉCRAN PARAMÈTRES (Profil › Paramètres)
   Adresse : #/profil/parametres
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { naviguer, rafraichir } from "../../core/router.js";
import { modifierReglage } from "../../core/reglages.js";
import { etatInstallation, installer } from "../../core/installation.js";
import { enteteEcran, menuListe } from "../../components/elements.js";
import {
  blocAccessibilite, brancherAccessibilite,
  blocLangue, brancherLangue,
  blocRappel, brancherRappel,
} from "./blocs.js";

/** Bloc « Installer l'application », adapté à l'appareil */
function blocInstallation() {
  switch (etatInstallation()) {
    case "natif":
      return `<p><span aria-hidden="true">📱 </span>${echapper(t("parametres.natif"))}</p>`;
    case "installee":
      return `<p><span aria-hidden="true">✅ </span>${echapper(t("parametres.installee"))}</p>`;
    case "possible":
      return `<button type="button" class="bouton" id="bouton-installer">
        <span class="emoji" aria-hidden="true">📲</span> ${echapper(t("parametres.installer"))}</button>`;
    case "ios":
      return `<p>${echapper(t("parametres.installerIos"))}</p>`;
    default:
      return `<p class="texte-secondaire">${echapper(t("parametres.installerAutre"))}</p>`;
  }
}

export default {
  onglet: "profil",
  titre: () => t("parametres.titre"),

  async afficher(zone) {
    zone.innerHTML = `
      ${enteteEcran(t("parametres.titre"), "/profil")}

      <section aria-labelledby="titre-accessibilite">
        <h2 id="titre-accessibilite">${echapper(t("parametres.accessibilite"))}</h2>
        <div class="carte">${blocAccessibilite()}</div>
      </section>

      <section aria-labelledby="titre-langue">
        <h2 id="titre-langue">${echapper(t("parametres.langueEtPays"))}</h2>
        <div class="carte">${await blocLangue()}</div>
      </section>

      <section aria-labelledby="titre-rappels">
        <h2 id="titre-rappels">${echapper(t("parametres.rappels"))}</h2>
        <div class="carte">${blocRappel()}</div>
      </section>

      <section aria-labelledby="titre-installation">
        <h2 id="titre-installation">${echapper(t("parametres.installation"))}</h2>
        <div class="carte">${blocInstallation()}</div>
      </section>

      <section aria-labelledby="titre-securite">
        <h2 id="titre-securite">${echapper(t("parametres.securite"))}</h2>
        ${menuListe([{ emoji: "🔐", titre: t("parametres.pin"), aide: t("parametres.pinAide"), lien: "/profil/pin" }])}
      </section>

      <button type="button" class="bouton secondaire" id="bouton-revoir">
        <span class="emoji" aria-hidden="true">👋</span> ${echapper(t("parametres.revoirAccueil"))}
      </button>`;

    brancherAccessibilite(zone);
    brancherLangue(zone);
    brancherRappel(zone);

    zone.querySelector("#bouton-installer")?.addEventListener("click", async () => {
      await installer();
      rafraichir();
    });
    zone.querySelector("#bouton-revoir").addEventListener("click", async () => {
      await modifierReglage("premierLancementFait", false);
      naviguer("/bienvenue/1");
    });
  },
};
