/* =====================================================================
   ONGLET SUIVI (menu des sections)
   Phase 3 : saisie du jour, journal, ce qui m'aide, mode poussée.
   Phase 4 : statistiques et énergie (cuillères).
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
        { emoji: "😊", titre: t("suivi.saisie"), aide: t("suivi.saisieAide"), lien: "/suivi/saisie" },
        { emoji: "📖", titre: t("suivi.journal"), aide: t("suivi.journalAide"), lien: "/suivi/journal" },
        { emoji: "🌸", titre: t("aides.titre"), aide: t("aides.menuAide"), lien: "/suivi/ce-qui-m-aide" },
        { emoji: "📈", titre: t("suivi.stats"), aide: t("suivi.statsAide"), lien: "/suivi/stats" },
        { emoji: "🥄", titre: t("suivi.energie"), aide: t("suivi.energieAide"), lien: "/suivi/energie" },
        { emoji: "🌧️", titre: t("poussee.titre"), aide: t("accueil.pousseeAide"), lien: "/mode-poussee" },
      ])}`;
  },
};
