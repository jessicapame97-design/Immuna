/* =====================================================================
   TÉMOIGNAGES
   Adresse : #/ressources/temoignages
   Pour l'instant, ce sont des EXEMPLES fictifs (data/temoignages.json),
   clairement signalés. À remplacer par de vrais témoignages, avec
   l'accord écrit des personnes.
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran } from "../../components/elements.js";

export default {
  onglet: "ressources",
  titre: () => t("ressources.temoignages"),
  async afficher(zone) {
    const { temoignages } = await chargerDonnees("temoignages");
    zone.innerHTML = `
      ${enteteEcran(t("ressources.temoignages"), "/ressources")}
      <p>${echapper(t("temoignages.intro"))}</p>
      <ul class="liste-simple">
        ${temoignages.map((x) => `
          <li class="carte">
            ${x.exemple ? `<p class="badge-exemple">${echapper(t("temoignages.exemple"))}</p>` : ""}
            <blockquote class="temoignage"><p>${echapper(traduireContenu(x.texte))}</p></blockquote>
            <p class="petit"><strong>${echapper(traduireContenu(x.qui))}</strong> – ${echapper(traduireContenu(x.maladie))}</p>
          </li>`).join("")}
      </ul>`;
  },
};
