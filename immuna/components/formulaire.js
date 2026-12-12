/* =====================================================================
   ÉLÉMENTS DE FORMULAIRE ACCESSIBLES
   ---------------------------------------------------------------------
   Chaque fonction renvoie du HTML prêt à insérer.
   Les identifiants (id) doivent être fixes : ils permettent de garder
   le focus au bon endroit quand l'écran est redessiné.
   ===================================================================== */

import { echapper } from "../core/dom.js";
import { t } from "../core/i18n.js";

/**
 * Choix unique sous forme de pastilles (boutons radio).
 * Au clavier : Tab pour entrer dans le groupe, flèches pour choisir.
 * @param {object} o
 * @param {string} o.nom      nom du groupe (ex. "taille")
 * @param {string} o.legende  question affichée
 * @param {Array<{valeur:string, texte:string, emoji?:string}>} o.options
 *        (emoji : petit dessin décoratif, ignoré par les lecteurs d'écran)
 * @param {string} o.valeur   valeur actuellement choisie
 * @param {string} [o.aide]   texte d'aide facultatif
 */
export function choixUnique({ nom, legende, options, valeur, aide = "" }) {
  const idAide = aide ? `aide-${nom}` : "";
  return `
    <fieldset class="choix-groupe" ${idAide ? `aria-describedby="${idAide}"` : ""}>
      <legend>${echapper(legende)}</legend>
      <div class="choix-options">
        ${options.map((o) => `
          <label class="choix">
            <input type="radio" name="${nom}" id="${nom}-${o.valeur}" value="${echapper(o.valeur)}"
              ${o.valeur === valeur ? "checked" : ""} ${o.lang ? `lang="${o.lang}"` : ""}>
            <span ${o.lang ? `lang="${o.lang}"` : ""}>${o.emoji ? `<span class="choix-emoji" aria-hidden="true">${o.emoji}</span>` : ""}${echapper(o.texte)}</span>
          </label>`).join("")}
      </div>
      ${aide ? `<span class="aide" id="${idAide}">${echapper(aide)}</span>` : ""}
    </fieldset>`;
}

/**
 * Choix multiple sous forme de pastilles (cases à cocher).
 * Au clavier : Tab pour passer d'une case à l'autre, Espace pour cocher.
 * @param {object} o
 * @param {string} o.nom
 * @param {string} o.legende
 * @param {Array<{valeur:string, texte:string, emoji?:string}>} o.options
 * @param {string[]} o.valeurs  valeurs cochées
 * @param {string} [o.aide]
 */
export function choixMultiple({ nom, legende, options, valeurs = [], aide = "" }) {
  const idAide = aide ? `aide-${nom}` : "";
  return `
    <fieldset class="choix-groupe" ${idAide ? `aria-describedby="${idAide}"` : ""}>
      <legend>${echapper(legende)}</legend>
      ${aide ? `<span class="aide" id="${idAide}" style="margin:0 0 8px">${echapper(aide)}</span>` : ""}
      <div class="choix-options">
        ${options.map((o) => `
          <label class="choix">
            <input type="checkbox" name="${nom}" id="${nom}-${o.valeur}" value="${echapper(o.valeur)}"
              ${valeurs.includes(o.valeur) ? "checked" : ""}>
            <span>${o.emoji ? `<span class="choix-emoji" aria-hidden="true">${o.emoji}</span>` : ""}${echapper(o.texte)}</span>
          </label>`).join("")}
      </div>
    </fieldset>`;
}

/**
 * Interrupteur oui / non (role="switch").
 * @param {object} o
 * @param {string} o.id
 * @param {string} o.libelle
 * @param {boolean} o.actif
 * @param {string} [o.aide]
 */
export function interrupteur({ id, libelle, actif, aide = "" }) {
  return `
    <div class="ligne-interrupteur">
      <div class="ligne-texte">
        <span class="libelle" id="${id}-libelle">${echapper(libelle)}</span>
        ${aide ? `<span class="aide" id="${id}-aide">${echapper(aide)}</span>` : ""}
      </div>
      <button type="button" class="interrupteur" role="switch" id="${id}"
        aria-checked="${actif ? "true" : "false"}"
        aria-labelledby="${id}-libelle" ${aide ? `aria-describedby="${id}-aide"` : ""}></button>
    </div>`;
}

/** Relie un interrupteur à une action quand on l'active / désactive. */
export function brancherInterrupteur(racine, id, quandChange) {
  const bouton = racine.querySelector(`#${id}`);
  if (!bouton) return;
  bouton.addEventListener("click", () => {
    const actif = bouton.getAttribute("aria-checked") !== "true";
    bouton.setAttribute("aria-checked", String(actif));
    quandChange(actif);
  });
}

/**
 * Liste déroulante. La première option est toujours « - » (vide).
 * @param {object} o
 * @param {string} o.id
 * @param {string} o.libelle
 * @param {Array<{valeur:string, texte:string}>} o.options
 * @param {string} o.valeur
 * @param {string} [o.aide]
 */
export function listeDeroulante({ id, libelle, options, valeur, aide = "" }) {
  return `
    <div class="champ">
      <label for="${id}">${echapper(libelle)}</label>
      <select id="${id}" ${aide ? `aria-describedby="${id}-aide"` : ""}>
        <option value="" ${!valeur ? "selected" : ""}>${echapper(t("commun.vide"))}</option>
        ${options.map((o) => `<option value="${echapper(o.valeur)}" ${o.valeur === valeur ? "selected" : ""}>${echapper(o.texte)}</option>`).join("")}
      </select>
      ${aide ? `<span class="aide" id="${id}-aide">${echapper(aide)}</span>` : ""}
    </div>`;
}
