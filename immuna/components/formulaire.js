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

/**
 * Champ de saisie avec libellé, aide et zone d'erreur, reliés pour les
 * lecteurs d'écran. Mentionne « obligatoire » ou « facultatif ».
 * @param {object} o
 * @param {string} o.id
 * @param {string} o.libelle
 * @param {string} [o.valeur]
 * @param {string} [o.type]          text, tel, date, time, number…
 * @param {string} [o.aide]
 * @param {boolean} [o.obligatoire]
 * @param {boolean} [o.multiligne]   zone de texte sur plusieurs lignes
 * @param {string} [o.autocomplete]
 * @param {string} [o.inputmode]
 * @param {string} [o.attributs]     attributs supplémentaires (ex. 'min="1"')
 */
export function champTexte({ id, libelle, valeur = "", type = "text", aide = "", obligatoire = false, multiligne = false, autocomplete = "off", inputmode = "", attributs = "" }) {
  const decrit = [aide ? `${id}-aide` : "", `${id}-erreur`].filter(Boolean).join(" ");
  const communs = `id="${id}" name="${id}" aria-describedby="${decrit}" autocomplete="${autocomplete}"
    ${obligatoire ? 'required aria-required="true"' : ""} ${inputmode ? `inputmode="${inputmode}"` : ""} ${attributs}`;
  return `
    <div class="champ">
      <label for="${id}">${echapper(libelle)}${obligatoire
        ? ` <span class="obligatoire">(${echapper(t("commun.obligatoire"))})</span>`
        : ` <span class="texte-secondaire petit">(${echapper(t("commun.facultatif"))})</span>`}</label>
      ${multiligne
        ? `<textarea ${communs} rows="3">${echapper(valeur)}</textarea>`
        : `<input type="${type}" ${communs} value="${echapper(valeur)}">`}
      ${aide ? `<span class="aide" id="${id}-aide">${echapper(aide)}</span>` : ""}
      <span class="erreur" id="${id}-erreur" hidden></span>
    </div>`;
}

/** Affiche (message) ou efface (message vide) l'erreur d'un champ */
export function marquerErreur(racine, id, message) {
  const entree = racine.querySelector(`#${id}`);
  const zoneErreur = racine.querySelector(`#${id}-erreur`);
  if (!entree || !zoneErreur) return;
  if (message) {
    entree.setAttribute("aria-invalid", "true");
    zoneErreur.innerHTML = `<span aria-hidden="true">⚠️ </span>${echapper(message)}`;
    zoneErreur.hidden = false;
  } else {
    entree.removeAttribute("aria-invalid");
    zoneErreur.hidden = true;
    zoneErreur.textContent = "";
  }
}

/**
 * Vérifie un formulaire : affiche les erreurs sous les champs et un
 * résumé en haut (élément #resume-erreurs), puis place le focus.
 * @param {HTMLElement} racine
 * @param {Array<[string, string]>} erreurs  liste de [idDuChamp, message]
 * @param {string[]} champs  tous les champs vérifiés (pour effacer les anciennes erreurs)
 * @returns {boolean} vrai s'il n'y a aucune erreur
 */
export function verifierFormulaire(racine, erreurs, champs) {
  champs.forEach((id) => marquerErreur(racine, id, erreurs.find(([c]) => c === id)?.[1]));
  const resume = racine.querySelector("#resume-erreurs");
  if (!erreurs.length) { if (resume) resume.hidden = true; return true; }
  if (resume) {
    resume.innerHTML = `<p><strong>${echapper(t("commun.erreursTitre", { n: erreurs.length }))}</strong></p>
      <ul>${erreurs.map(([c, msg]) => `<li><a href="#${c}" data-champ="${c}">${echapper(msg)}</a></li>`).join("")}</ul>`;
    resume.hidden = false;
    resume.querySelectorAll("[data-champ]").forEach((lien) => lien.addEventListener("click", (ev) => {
      ev.preventDefault(); // le # sert à la navigation : on place juste le focus
      racine.querySelector(`#${lien.dataset.champ}`)?.focus();
    }));
  }
  racine.querySelector(`#${erreurs[0][0]}`)?.focus();
  return false;
}

/** Zone du résumé des erreurs, à placer au-dessus du formulaire */
export const zoneErreurs = () => `<div id="resume-erreurs" class="resume-erreurs" role="alert" tabindex="-1" hidden></div>`;
