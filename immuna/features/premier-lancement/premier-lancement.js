/* =====================================================================
   PREMIER LANCEMENT – parcours d'accueil en 4 écrans
   ---------------------------------------------------------------------
   1. Présentation d'Immuna + langue et territoire
   2. Ma ou mes maladies (recherche dans le répertoire, facultatif)
   3. Confort de lecture (accessibilité)
   4. Rappel quotidien (facultatif)
   Tout reste modifiable plus tard dans Profil › Paramètres.
   Adresse : #/bienvenue/1 … #/bienvenue/4
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { naviguer } from "../../core/router.js";
import { modifierReglage } from "../../core/reglages.js";
import { logo } from "../../components/logo.js";
import { avertissementMedical } from "../../components/elements.js";
import { selecteurMaladies, brancherSelecteurMaladies } from "../maladies/selecteur-maladies.js";
import {
  blocAccessibilite, brancherAccessibilite,
  blocLangue, brancherLangue,
  blocRappel, brancherRappel,
} from "../parametres/blocs.js";

const NB_ETAPES = 4;

/** Barre de progression + « Étape 2 sur 4 » */
function progression(etape) {
  return `
    <div class="etape-progression" aria-hidden="true">
      ${Array.from({ length: NB_ETAPES }, (_, i) => `<span class="${i < etape ? "faite" : ""}"></span>`).join("")}
    </div>
    <p class="etape-compteur">${echapper(t("commun.etape", { n: etape, total: NB_ETAPES }))}</p>`;
}

/** Contenu propre à chaque étape */
async function contenuEtape(etape) {
  switch (etape) {
    case 1:
      return `
        <div class="logo-grand">${logo(96)}</div>
        <h1>${echapper(t("bienvenue.e1Titre"))}</h1>
        <p>${echapper(t("bienvenue.e1Intro"))}</p>
        <ul class="liste-atouts">
          ${t("bienvenue.e1Atouts").map((a) => `
            <li><span class="emoji" aria-hidden="true">${a.emoji}</span><span>${echapper(a.texte)}</span></li>`).join("")}
        </ul>
        <div class="carte">${await blocLangue()}</div>`;
    case 2:
      return `
        <h1>${echapper(t("bienvenue.e2Titre"))}</h1>
        <p>${echapper(t("bienvenue.e2Intro"))}</p>
        <div class="carte">${await selecteurMaladies()}</div>`;
    case 3:
      return `
        <h1>${echapper(t("bienvenue.e3Titre"))}</h1>
        <p>${echapper(t("bienvenue.e3Intro"))}</p>
        <div class="carte">${blocAccessibilite()}</div>`;
    default:
      return `
        <h1>${echapper(t("bienvenue.e4Titre"))}</h1>
        <p>${echapper(t("bienvenue.e4Intro"))}</p>
        <div class="carte">${blocRappel()}</div>
        ${await avertissementMedical()}`;
  }
}

/** Termine le parcours et ouvre l'accueil */
async function terminer() {
  await modifierReglage("premierLancementFait", true);
  naviguer("/accueil");
}

export default {
  sansNavigation: true,
  titre: () => t("bienvenue.titre"),

  async afficher(zone, params) {
    const etape = Math.min(Math.max(parseInt(params[0], 10) || 1, 1), NB_ETAPES);
    const derniere = etape === NB_ETAPES;

    zone.innerHTML = `
      ${progression(etape)}
      ${await contenuEtape(etape)}
      <div class="boutons-ligne">
        ${etape > 1 ? `<a class="bouton secondaire" href="#/bienvenue/${etape - 1}">${echapper(t("commun.precedent"))}</a>` : ""}
        ${derniere
          ? `<button type="button" class="bouton" id="bouton-terminer">${echapper(t("commun.terminer"))}</button>`
          : `<a class="bouton" href="#/bienvenue/${etape + 1}" id="bouton-suivant">${echapper(t("commun.suivant"))}</a>`}
      </div>
      ${!derniere ? `<button type="button" class="bouton discret" id="bouton-passer">${echapper(t("bienvenue.passer"))}</button>` : ""}`;

    // On active les réglages présents sur l'étape
    if (etape === 1) brancherLangue(zone);
    if (etape === 2) await brancherSelecteurMaladies(zone);
    if (etape === 3) brancherAccessibilite(zone);
    if (etape === 4) brancherRappel(zone);

    zone.querySelector("#bouton-terminer")?.addEventListener("click", terminer);
    zone.querySelector("#bouton-passer")?.addEventListener("click", terminer);
  },
};
