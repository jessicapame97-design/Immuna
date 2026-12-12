/* =====================================================================
   SÉLECTEUR DE MALADIES (réutilisé dans « Mes maladies » et au
   premier lancement)
   ---------------------------------------------------------------------
   - un champ de recherche (sans accents, majuscules indifférentes) ;
   - la liste des maladies, chacune avec un bouton « Ajouter » qui
     devient « Ajoutée ✓ » (bouton bascule, aria-pressed) ;
   - un champ pour écrire une maladie qui n'est pas dans la liste.
   La liste est filtrée sans redessiner l'écran : le focus ne bouge pas.
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { chargerDonnees } from "../../core/donnees.js";
import {
  listerMesMaladies, ajouterMaladie, retirerMaladie, ajouterMaladieLibre, correspond,
} from "./stockage-maladies.js";

/** HTML du sélecteur */
export async function selecteurMaladies() {
  const [donnees, mes] = await Promise.all([chargerDonnees("maladies"), listerMesMaladies()]);
  const choisies = new Set(mes.map((m) => m.id));
  return `
    <div class="selecteur-maladies">
      <div class="champ">
        <label for="recherche-maladie">${echapper(t("maladies.rechercher"))}</label>
        <input type="search" id="recherche-maladie" autocomplete="off" aria-describedby="recherche-maladie-aide recherche-maladie-nombre">
        <span class="aide" id="recherche-maladie-aide">${echapper(t("maladies.rechercherAide"))}</span>
      </div>
      <p class="petit texte-secondaire" id="recherche-maladie-nombre" aria-live="polite">${echapper(t("maladies.nombre", { n: donnees.maladies.length }))}</p>
      <ul class="liste-choix-maladies" id="liste-choix-maladies">
        ${donnees.maladies.map((m) => {
          const nom = traduireContenu(m.nom);
          const oui = choisies.has(m.id);
          return `
          <li data-maladie="${m.id}">
            <span class="nom-maladie">${echapper(nom)}</span>
            <button type="button" class="bouton secondaire bouton-bascule" aria-pressed="${oui}" data-id="${m.id}" data-nom="${echapper(nom)}">
              <span class="si-non">${echapper(t("maladies.ajouter"))}</span><span class="si-oui"><span aria-hidden="true">✓ </span>${echapper(t("maladies.ajoutee"))}</span>
              <span class="visuellement-cache"> : ${echapper(nom)}</span>
            </button>
          </li>`;
        }).join("")}
      </ul>
      <p class="carte douce" id="aucune-maladie" hidden>${echapper(t("maladies.aucunResultat"))}</p>

      <form id="formulaire-maladie-libre" class="ligne-ajout" novalidate>
        <div class="champ">
          <label for="maladie-libre">${echapper(t("maladies.autreLibelle"))}</label>
          <input type="text" id="maladie-libre" maxlength="80" autocomplete="off">
        </div>
        <button type="submit" class="bouton">${echapper(t("maladies.ajouter"))}</button>
      </form>
    </div>`;
}

/** Active le sélecteur. quandChange() est appelé après chaque ajout ou retrait. */
export async function brancherSelecteurMaladies(racine, quandChange = () => {}) {
  const donnees = await chargerDonnees("maladies");
  const recherche = racine.querySelector("#recherche-maladie");
  const nombre = racine.querySelector("#recherche-maladie-nombre");
  const aucune = racine.querySelector("#aucune-maladie");

  recherche.addEventListener("input", () => {
    let visibles = 0;
    racine.querySelectorAll("#liste-choix-maladies > li").forEach((li) => {
      const maladie = donnees.maladies.find((m) => m.id === li.dataset.maladie);
      const ok = correspond(maladie, recherche.value);
      li.hidden = !ok;
      if (ok) visibles += 1;
    });
    nombre.textContent = t("maladies.nombre", { n: visibles });
    aucune.hidden = visibles > 0;
  });

  racine.querySelectorAll(".bouton-bascule[data-id]").forEach((bouton) => {
    bouton.addEventListener("click", async () => {
      const oui = bouton.getAttribute("aria-pressed") !== "true";
      if (oui) await ajouterMaladie(bouton.dataset.id); else await retirerMaladie(bouton.dataset.id);
      bouton.setAttribute("aria-pressed", String(oui));
      annoncer(t(oui ? "maladies.ajouteeAnnonce" : "maladies.retireeAnnonce", { nom: bouton.dataset.nom }));
      quandChange();
    });
  });

  racine.querySelector("#formulaire-maladie-libre").addEventListener("submit", async (e) => {
    e.preventDefault();
    const champ = racine.querySelector("#maladie-libre");
    const nom = champ.value.trim();
    if (!nom) { champ.focus(); return; }
    await ajouterMaladieLibre(nom);
    champ.value = "";
    annoncer(t("maladies.ajouteeAnnonce", { nom }));
    quandChange();
  });
}
