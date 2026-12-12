/* =====================================================================
   OUTILS D'ACCESSIBILITÉ (a11y = « accessibility »)
   ===================================================================== */

/**
 * Fait lire un message par le lecteur d'écran (TalkBack, VoiceOver…)
 * sans changer ce qui est affiché. Ex. : annoncer("Réglage enregistré").
 */
export function annoncer(message) {
  const zone = document.getElementById("annonces");
  if (!zone) return;
  zone.textContent = "";
  // Petit délai : nécessaire pour que le lecteur d'écran remarque le changement
  setTimeout(() => { zone.textContent = message; }, 100);
}

/**
 * Place le focus sur le titre principal d'un nouvel écran.
 * Ainsi, le lecteur d'écran annonce le nom de la page et la lecture
 * reprend depuis le haut, dans un ordre logique.
 */
export function focaliserTitre(conteneur) {
  const titre = conteneur.querySelector("h1");
  const cible = titre || conteneur;
  if (!cible.hasAttribute("tabindex")) cible.setAttribute("tabindex", "-1");
  cible.focus({ preventScroll: true });
  window.scrollTo(0, 0);
}
