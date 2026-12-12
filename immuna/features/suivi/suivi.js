/* =====================================================================
   ONGLET SUIVI (menu des sections)
   Les sections seront construites aux phases 3 et 4.
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { menuListe } from "../../components/elements.js";

export default {
  onglet: "suivi",
  titre: () => t("nav.suivi"),

  async afficher(zone) {
    zone.innerHTML = `
      <h1>${echapper(t("suivi.titre"))}</h1>
      <p>${echapper(t("suivi.intro"))}</p>
      ${menuListe([
        { emoji: "😊", titre: t("suivi.saisie"), aide: t("suivi.saisieAide"), phase: 3 },
        { emoji: "📖", titre: t("suivi.journal"), aide: t("suivi.journalAide"), phase: 3 },
        { emoji: "📈", titre: t("suivi.stats"), aide: t("suivi.statsAide"), phase: 4 },
        { emoji: "🥄", titre: t("suivi.energie"), aide: t("suivi.energieAide"), phase: 4 },
        { emoji: "🌧️", titre: t("poussee.titre"), aide: t("accueil.pousseeAide"), lien: "/mode-poussee" },
      ])}`;
  },
};
