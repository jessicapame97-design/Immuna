/* =====================================================================
   ÉLÉMENTS D'INTERFACE COMMUNS
   ===================================================================== */

import { echapper } from "../core/dom.js";
import { t } from "../core/i18n.js";

/**
 * Titre d'écran, avec un lien « Retour » facultatif au-dessus.
 * @param {string} titre
 * @param {string} [retour] adresse de l'écran précédent (ex. "/profil")
 */
export function enteteEcran(titre, retour = "") {
  return `
    ${retour ? `<a class="lien-retour" href="#${retour}"><span class="fleche" aria-hidden="true">←</span> ${echapper(t("commun.retour"))}</a>` : ""}
    <h1>${echapper(titre)}</h1>`;
}

/**
 * Liste de liens vers les sections d'un onglet.
 * @param {Array<{emoji:string, titre:string, aide?:string, lien?:string, phase?:number}>} elements
 *   lien  : adresse de la section (si elle existe déjà)
 *   phase : numéro de la phase où la section arrivera (affiche « Bientôt »)
 */
export function menuListe(elements) {
  return `
    <ul class="menu-liste">
      ${elements.map((e) => {
        const contenu = `
          <span class="emoji" aria-hidden="true">${e.emoji}</span>
          <span class="menu-texte">
            <span class="menu-titre">${echapper(e.titre)}</span>
            ${e.aide ? `<span class="menu-aide">${echapper(e.aide)}</span>` : ""}
          </span>`;
        if (e.lien) {
          return `<li><a class="menu-element" href="#${e.lien}">${contenu}<span class="chevron" aria-hidden="true">›</span></a></li>`;
        }
        // Section pas encore disponible : texte simple, non cliquable
        return `<li><div class="menu-element">${contenu}
          <span class="badge">${echapper(t("commun.bientot"))}<span class="visuellement-cache"> – ${echapper(t("commun.phase", { n: e.phase }))}</span></span></div></li>`;
      }).join("")}
    </ul>`;
}

/**
 * Avertissement médical, visible sur les écrans importants,
 * avec un lien vers tous les numéros d'urgence.
 * (Fonction asynchrone pour pouvoir, plus tard, l'adapter au territoire.)
 */
export async function avertissementMedical() {
  return `
    <div class="avertissement">
      <p><strong>${echapper(t("avertissement.texte"))}</strong> ${echapper(t("avertissement.urgence"))}</p>
      <a href="#/urgences">${echapper(t("avertissement.lienUrgences"))}</a>
    </div>`;
}

/**
 * Bouton d'appel téléphonique accessible.
 * Le numéro reste écrit en clair (utile si l'appel direct ne marche pas).
 * @param {string} numero  ex. "116 117"
 * @param {string} nom     ex. "Médecin de garde" (lu par le lecteur d'écran)
 * @param {string} classe  classe CSS du bouton
 */
export function boutonAppel(numero, nom = "", classe = "bouton") {
  const numeroAppel = String(numero).replace(/[^0-9+]/g, "");
  return `
    <a class="${classe}" href="tel:${echapper(numeroAppel)}">
      <span class="emoji" aria-hidden="true">📞</span>
      ${echapper(t("commun.appeler", { numero }))}${nom ? `<span class="visuellement-cache"> – ${echapper(nom)}</span>` : ""}
    </a>`;
}
