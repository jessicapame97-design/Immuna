/* =====================================================================
   ONGLET PROFIL (menu des sections)
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { menuListe } from "../../components/elements.js";

export default {
  onglet: "profil",
  titre: () => t("nav.profil"),

  async afficher(zone) {
    zone.innerHTML = `
      <h1>${echapper(t("profil.titre"))}</h1>
      ${menuListe([
        { emoji: "🪪", titre: t("profil.carte"), aide: t("profil.carteAide"), lien: "/profil/carte" },
        { emoji: "⚙️", titre: t("profil.parametres"), aide: t("profil.parametresAide"), lien: "/profil/parametres" },
        { emoji: "💾", titre: t("profil.donnees"), aide: t("profil.donneesAide"), lien: "/profil/donnees" },
        { emoji: "🔒", titre: t("profil.confidentialite"), aide: t("profil.confidentialiteAide"), lien: "/profil/confidentialite" },
        { emoji: "💜", titre: t("profil.aPropos"), aide: t("profil.aProposAide"), lien: "/profil/a-propos" },
      ])}`;
  },
};
