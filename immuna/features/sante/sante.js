/* =====================================================================
   ONGLET SANTÉ (menu des sections)
   Urgences, Mes médecins et Trouver un médecin sont prêts.
   « Mes maladies » arrive en phase 2, le reste en phase 5.
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { menuListe } from "../../components/elements.js";

export default {
  onglet: "sante",
  titre: () => t("nav.sante"),

  async afficher(zone) {
    zone.innerHTML = `
      <h1>${echapper(t("sante.titre"))}</h1>
      <p>${echapper(t("sante.intro"))}</p>
      ${menuListe([
        { emoji: "🚑", titre: t("urgences.titre"), aide: t("urgences.menuAide"), lien: "/urgences" },
        { emoji: "👩‍⚕️", titre: t("medecins.titre"), aide: t("medecins.menuAide"), lien: "/sante/medecins" },
        { emoji: "🔎", titre: t("trouverMedecin.titre"), aide: t("trouverMedecin.menuAide"), lien: "/sante/trouver-medecin" },
        { emoji: "🩺", titre: t("sante.maladies"), aide: t("sante.maladiesAide"), phase: 2 },
        { emoji: "💊", titre: t("sante.traitements"), aide: t("sante.traitementsAide"), phase: 5 },
        { emoji: "📅", titre: t("sante.rendezVous"), aide: t("sante.rendezVousAide"), phase: 5 },
        { emoji: "❓", titre: t("sante.questions"), aide: t("sante.questionsAide"), phase: 5 },
        { emoji: "📄", titre: t("sante.rapport"), aide: t("sante.rapportAide"), phase: 5 },
      ])}`;
  },
};
