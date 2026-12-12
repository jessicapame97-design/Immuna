/* =====================================================================
   RÉPERTOIRE DES MALADIES AUTO-IMMUNES
   Adresse : #/ressources/maladies
   Recherche + filtre par grande famille, liens vers chaque fiche.
   La liste est filtrée sans redessiner l'écran (le focus ne bouge pas).
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran, avertissementMedical } from "../../components/elements.js";
import { listeDeroulante } from "../../components/formulaire.js";
import { correspond } from "./stockage-maladies.js";

export default {
  onglet: "ressources",
  titre: () => t("maladies.repertoireTitre"),

  async afficher(zone) {
    const donnees = await chargerDonnees("maladies");
    zone.innerHTML = `
      ${enteteEcran(t("maladies.repertoireTitre"), "/ressources")}
      <p>${echapper(t("maladies.repertoireIntro"))}</p>
      <p class="a-valider">${echapper(t("commun.aValider"))}</p>

      <div class="champ">
        <label for="recherche-repertoire">${echapper(t("maladies.rechercher"))}</label>
        <input type="search" id="recherche-repertoire" autocomplete="off" aria-describedby="recherche-maladie-aide nombre-repertoire">
        <span class="aide" id="recherche-maladie-aide">${echapper(t("maladies.rechercherAide"))}</span>
      </div>
      ${listeDeroulante({
        id: "filtre-categorie",
        libelle: t("maladies.famille"),
        valeur: "",
        options: donnees.categories.map((c) => ({ valeur: c.id, texte: traduireContenu(c.nom) })),
        aide: t("maladies.familleAide"),
      })}
      <p class="petit texte-secondaire" id="nombre-repertoire" aria-live="polite">${echapper(t("maladies.nombre", { n: donnees.maladies.length }))}</p>

      ${donnees.categories.map((c) => {
        const liste = donnees.maladies.filter((m) => m.categorie === c.id);
        if (!liste.length) return "";
        return `
          <section data-categorie="${c.id}" aria-labelledby="titre-cat-${c.id}">
            <h2 id="titre-cat-${c.id}"><span aria-hidden="true">${c.emoji} </span>${echapper(traduireContenu(c.nom))}</h2>
            <ul class="menu-liste">
              ${liste.map((m) => `
                <li data-maladie="${m.id}"><a class="menu-element" href="#/ressources/maladie/${m.id}">
                  <span class="menu-texte"><span class="menu-titre">${echapper(traduireContenu(m.nom))}</span>
                  ${m.autresNoms.length ? `<span class="menu-aide">${echapper(m.autresNoms.join(", "))}</span>` : ""}</span>
                  <span class="chevron" aria-hidden="true">›</span></a></li>`).join("")}
            </ul>
          </section>`;
      }).join("")}
      <p class="carte douce" id="aucun-resultat" hidden>${echapper(t("maladies.aucunResultat"))}</p>
      ${await avertissementMedical()}`;

    const recherche = zone.querySelector("#recherche-repertoire");
    const filtre = zone.querySelector("#filtre-categorie");
    const filtrer = () => {
      let total = 0;
      zone.querySelectorAll("section[data-categorie]").forEach((section) => {
        let visibles = 0;
        const bonneFamille = !filtre.value || filtre.value === section.dataset.categorie;
        section.querySelectorAll("li[data-maladie]").forEach((li) => {
          const m = donnees.maladies.find((x) => x.id === li.dataset.maladie);
          const ok = bonneFamille && correspond(m, recherche.value);
          li.hidden = !ok;
          if (ok) visibles += 1;
        });
        section.hidden = visibles === 0;
        total += visibles;
      });
      zone.querySelector("#nombre-repertoire").textContent = t("maladies.nombre", { n: total });
      zone.querySelector("#aucun-resultat").hidden = total > 0;
    };
    recherche.addEventListener("input", filtrer);
    filtre.addEventListener("change", filtrer);
  },
};
