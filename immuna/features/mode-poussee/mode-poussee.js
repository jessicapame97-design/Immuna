/* =====================================================================
   MODE POUSSÉE – écran simplifié pour les jours difficiles
   ---------------------------------------------------------------------
   - appel du 15, numéros d'urgence, mes médecins ;
   - saisie ultra-rapide (2 questions) ;
   - ma liste « Ce qui m'aide », pour ne pas avoir à réfléchir.
   - accès direct à la carte maladie invisible.
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { enteteEcran, menuListe, boutonAppel, avertissementMedical } from "../../components/elements.js";
import { listeCeQuiMaide } from "../ce-qui-m-aide/ce-qui-m-aide.js";
import { prendreMessage } from "../journal/stockage-journal.js";

export default {
  onglet: "accueil",
  titre: () => t("poussee.titre"),

  async afficher(zone) {
    const message = prendreMessage();
    const aides = await listeCeQuiMaide();
    zone.innerHTML = `
      ${enteteEcran(t("poussee.titre"), "/accueil")}
      ${message ? `<p class="message-ok"><span aria-hidden="true">✓ </span>${echapper(message)}</p>` : ""}
      <p class="message-jour">${echapper(t("poussee.douceur"))}</p>

      ${boutonAppel("15", "SAMU", "bouton poussee")}

      <h2>${echapper(t("poussee.aide"))}</h2>
      ${menuListe([
        { emoji: "🚑", titre: t("urgences.titre"), aide: t("urgences.menuAide"), lien: "/urgences" },
        { emoji: "👩‍⚕️", titre: t("medecins.titre"), aide: t("medecins.menuAide"), lien: "/sante/medecins" },
      ])}

      <h2>${echapper(t("poussee.ceQuiAide"))}</h2>
      ${aides.length ? `
        <div class="carte douce">
          <ul class="liste-aides">
            ${aides.map((a) => `<li><span aria-hidden="true">${a.emoji}</span><span class="texte-aide">${echapper(a.texte)}</span></li>`).join("")}
          </ul>
        </div>
        <a class="bouton discret" href="#/suivi/ce-qui-m-aide">${echapper(t("poussee.modifierAides"))}</a>`
      : `<p class="texte-secondaire">${echapper(t("poussee.aucuneAide"))}</p>
         <a class="bouton secondaire" href="#/suivi/ce-qui-m-aide">${echapper(t("poussee.choisirAides"))}</a>`}

      <h2>${echapper(t("poussee.noterTitre"))}</h2>
      ${menuListe([
        { emoji: "⚡", titre: t("poussee.saisieRapide"), aide: t("poussee.saisieRapideAide"), lien: "/suivi/saisie/rapide" },
        { emoji: "🪪", titre: t("profil.carte"), aide: t("profil.carteAide"), lien: "/profil/carte" },
      ])}
      ${await avertissementMedical()}`;
  },
};
