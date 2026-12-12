/* =====================================================================
   ONGLET RESSOURCES (menu des sections)
   Le répertoire arrive en phase 2, le reste en phase 6.
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { menuListe } from "../../components/elements.js";

export default {
  onglet: "ressources",
  titre: () => t("nav.ressources"),

  async afficher(zone) {
    zone.innerHTML = `
      <h1>${echapper(t("ressources.titre"))}</h1>
      <p>${echapper(t("ressources.intro"))}</p>
      ${menuListe([
        { emoji: "🔎", titre: t("ressources.repertoire"), aide: t("ressources.repertoireAide"), phase: 2 },
        { emoji: "📘", titre: t("ressources.fiches"), aide: t("ressources.fichesAide"), phase: 6 },
        { emoji: "🤝", titre: t("ressources.annuaire"), aide: t("ressources.annuaireAide"), phase: 6 },
        { emoji: "💬", titre: t("ressources.temoignages"), aide: t("ressources.temoignagesAide"), phase: 6 },
        { emoji: "🫶", titre: t("ressources.entourage"), aide: t("ressources.entourageAide"), phase: 6 },
      ])}`;
  },
};
