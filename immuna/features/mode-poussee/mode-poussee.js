/* =====================================================================
   MODE POUSSÉE – écran simplifié pour les jours difficiles
   ---------------------------------------------------------------------
   Déjà disponible : appel du 15, numéros d'urgence, mes médecins.
   Phase 3 : saisie ultra-rapide, « ce qui m'aide », contacts utiles.
   Phase 7 : accès direct à la carte maladie invisible.
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { enteteEcran, menuListe, boutonAppel, avertissementMedical } from "../../components/elements.js";

export default {
  onglet: "accueil",
  titre: () => t("poussee.titre"),

  async afficher(zone) {
    zone.innerHTML = `
      ${enteteEcran(t("poussee.titre"), "/accueil")}
      <p class="message-jour">${echapper(t("poussee.douceur"))}</p>

      ${boutonAppel("15", "SAMU", "bouton poussee")}

      <h2>${echapper(t("poussee.aide"))}</h2>
      ${menuListe([
        { emoji: "🚑", titre: t("urgences.titre"), aide: t("urgences.menuAide"), lien: "/urgences" },
        { emoji: "👩‍⚕️", titre: t("medecins.titre"), aide: t("medecins.menuAide"), lien: "/sante/medecins" },
      ])}

      <h2>${echapper(t("poussee.bientotTitre"))}</h2>
      ${menuListe([
        { emoji: "⚡", titre: t("poussee.saisieRapide"), phase: 3 },
        { emoji: "🌸", titre: t("poussee.ceQuiAide"), phase: 3 },
        { emoji: "🪪", titre: t("profil.carte"), phase: 7 },
      ])}
      ${await avertissementMedical()}`;
  },
};
