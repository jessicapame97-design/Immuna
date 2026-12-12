/* =====================================================================
   OUTILS POUR FABRIQUER LES ÉCRANS
   ===================================================================== */

/**
 * Protège un texte avant de l'insérer dans la page.
 * Exemple : « <b> » devient « &lt;b&gt; » et s'affiche tel quel,
 * sans être interprété comme du code. Indispensable pour la sécurité.
 */
export function echapper(texte) {
  return String(texte ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

/** Raccourci pour trouver un élément dans un conteneur. */
export const $ = (selecteur, racine = document) => racine.querySelector(selecteur);
export const $$ = (selecteur, racine = document) => [...racine.querySelectorAll(selecteur)];

/** Fabrique un identifiant unique (pour relier un libellé à son champ). */
let compteur = 0;
export function idUnique(prefixe = "id") {
  compteur += 1;
  return `${prefixe}-${compteur}`;
}
