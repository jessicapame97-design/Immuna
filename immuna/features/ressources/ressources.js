/* =====================================================================
   ONGLET RESSOURCES (menu des sections)
   Répertoire des maladies, fiches, annuaire, témoignages, entourage.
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
        { emoji: "🔎", titre: t("ressources.repertoire"), aide: t("ressources.repertoireAide"), lien: "/ressources/maladies" },
        { emoji: "📘", titre: t("ressources.fiches"), aide: t("ressources.fichesAide"), lien: "/ressources/fiches" },
        { emoji: "🤝", titre: t("ressources.annuaire"), aide: t("ressources.annuaireAide"), lien: "/ressources/associations" },
        { emoji: "💬", titre: t("ressources.temoignages"), aide: t("ressources.temoignagesAide"), lien: "/ressources/temoignages" },
        { emoji: "🫶", titre: t("ressources.entourage"), aide: t("ressources.entourageAide"), lien: "/ressources/entourage" },
      ])}`;
  },
};
