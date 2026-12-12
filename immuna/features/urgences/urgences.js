/* =====================================================================
   NUMÉROS D'URGENCE
   ---------------------------------------------------------------------
   Les numéros et les textes sont dans data/urgences.json.
   Les numéros « importants » (15, 112, 114) sont affichés en grand.
   Adresse : #/urgences
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { chargerDonnees, territoireChoisi } from "../../core/donnees.js";
import { enteteEcran, boutonAppel } from "../../components/elements.js";

/** Une carte pour un numéro */
function carteNumero(n) {
  const nom = traduireContenu(n.nom);
  return `
    <li class="carte carte-urgence ${n.important ? "importante" : ""}">
      <h3 class="urgence-titre">
        <span class="urgence-numero">${echapper(n.numero)}</span>
        <span class="urgence-nom">${echapper(nom)}</span>
      </h3>
      <p>${echapper(traduireContenu(n.quand))}</p>
      ${n.gratuit ? `<p class="petit texte-secondaire">${echapper(t("urgences.gratuit"))}</p>` : ""}
      ${boutonAppel(n.numero, nom, n.important ? "bouton poussee" : "bouton secondaire")}
    </li>`;
}

export default {
  onglet: "sante",
  titre: () => t("urgences.titre"),

  async afficher(zone) {
    const donnees = await chargerDonnees("urgences").catch(() => ({ numeros: [] }));
    const territoire = await territoireChoisi();
    const importants = donnees.numeros.filter((n) => n.important);
    const autres = donnees.numeros.filter((n) => !n.important);

    zone.innerHTML = `
      ${enteteEcran(t("urgences.titre"), "/sante")}
      <div class="carte douce">
        <p class="message-jour">${echapper(t("urgences.intro"))}</p>
      </div>

      ${territoire?.noteUrgences ? `<p class="carte"><span aria-hidden="true">ℹ️ </span>${echapper(traduireContenu(territoire.noteUrgences))}</p>` : ""}

      <section aria-labelledby="titre-urgences-vitales">
        <h2 id="titre-urgences-vitales">${echapper(t("urgences.vitales"))}</h2>
        <ul class="liste-simple">${importants.map(carteNumero).join("")}</ul>
      </section>

      <section aria-labelledby="titre-urgences-aide">
        <h2 id="titre-urgences-aide">${echapper(t("urgences.aide"))}</h2>
        <ul class="liste-simple">${autres.map(carteNumero).join("")}</ul>
      </section>

      <p class="petit texte-secondaire">${echapper(t("urgences.astuce"))}</p>
      <p class="a-valider">${echapper(t("commun.aValider"))}</p>`;
  },
};
