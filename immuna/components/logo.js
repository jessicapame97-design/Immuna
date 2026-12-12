/* =====================================================================
   LOGO D'IMMUNA (feuilles en forme de cœur + petit soleil)
   Les couleurs suivent le thème (clair, sombre, fort contraste).
   ===================================================================== */

/**
 * @param {number} taille  taille en pixels
 * @param {string} libelle texte lu par les lecteurs d'écran ("" = décoratif)
 */
export function logo(taille = 44, libelle = "") {
  const accessibilite = libelle
    ? `role="img" aria-label="${libelle}"`
    : `aria-hidden="true" focusable="false"`;
  return `
    <svg width="${taille}" height="${taille}" viewBox="0 0 64 64" ${accessibilite}>
      <circle cx="32" cy="32" r="30" fill="var(--doux)" stroke="var(--principal)" stroke-width="0"/>
      <path d="M32 50 C18 42 14 30 20 22 C25 16 31 19 32 25 C33 19 39 16 44 22 C50 30 46 42 32 50 Z" fill="var(--principal)"/>
      <path d="M32 48 L32 27" stroke="var(--doux)" stroke-width="2.5" stroke-linecap="round"/>
      <circle cx="46" cy="15" r="5" fill="var(--deco)"/>
    </svg>`;
}
