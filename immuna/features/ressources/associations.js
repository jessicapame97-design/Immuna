/* =====================================================================
   ANNUAIRE – associations et services utiles
   Adresse : #/ressources/associations
   Les associations liées à MES maladies sont affichées en premier.
   ⚠️ Liens et numéros À VÉRIFIER avant la mise en ligne publique.
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran, boutonAppel } from "../../components/elements.js";
import { listerMesMaladies } from "../maladies/stockage-maladies.js";

function carte(a) {
  const site = a.site.replace(/^https?:\/\//, "").replace(/\/$/, "");
  return `
    <li class="carte">
      <h3 class="carte-titre">${echapper(a.nom)}</h3>
      <p>${echapper(traduireContenu(a.description))}</p>
      <a class="lien-externe lien-action" href="${echapper(a.site)}" target="_blank" rel="noopener noreferrer">
        ${echapper(site)}<span class="visuellement-cache"> (${echapper(t("commun.nouvelOnglet"))})</span><span aria-hidden="true"> ↗</span></a>
      ${a.telephone ? boutonAppel(a.telephone, a.nom, "bouton secondaire") : ""}
    </li>`;
}

export default {
  onglet: "ressources",
  titre: () => t("ressources.annuaire"),
  async afficher(zone) {
    const [{ associations }, mes] = await Promise.all([chargerDonnees("associations"), listerMesMaladies()]);
    const ids = new Set(mes.map((m) => m.id));
    const pourMoi = associations.filter((a) => a.maladies.some((m) => ids.has(m)));
    const generales = associations.filter((a) => !a.maladies.length);
    const autres = associations.filter((a) => a.maladies.length && !pourMoi.includes(a));
    const verifie = associations.every((a) => a.verifie);

    zone.innerHTML = `
      ${enteteEcran(t("ressources.annuaire"), "/ressources")}
      <p>${echapper(t("annuaire.intro"))}</p>
      ${verifie ? "" : `<p class="a-valider">${echapper(t("annuaire.aVerifier"))}</p>`}
      ${pourMoi.length ? `<h2>${echapper(t("annuaire.pourMoi"))}</h2><ul class="liste-simple">${pourMoi.map(carte).join("")}</ul>` : ""}
      <h2>${echapper(t("annuaire.generales"))}</h2><ul class="liste-simple">${generales.map(carte).join("")}</ul>
      <h2>${echapper(t("annuaire.parMaladie"))}</h2><ul class="liste-simple">${autres.map(carte).join("")}</ul>`;
  },
};
