/* =====================================================================
   INSTALLATION DE L'APPLICATION SUR L'APPAREIL (PWA)
   ---------------------------------------------------------------------
   - Android et ordinateur (Chrome, Edge) : le navigateur propose un
     bouton d'installation, que l'on garde pour l'afficher au bon moment.
   - iPhone / iPad : pas de bouton automatique ; on explique la marche
     à suivre (Partager › « Sur l'écran d'accueil »).
   ===================================================================== */

import { estNatif } from "./natif.js";

let invitation = null;

/** À appeler une fois au démarrage. */
export function surveillerInstallation() {
  window.addEventListener("beforeinstallprompt", (evenement) => {
    evenement.preventDefault();   // on n'affiche pas la bannière tout de suite
    invitation = evenement;
  });
  window.addEventListener("appinstalled", () => { invitation = null; });
}

/** Renvoie l'état : "natif", "installee", "possible", "ios" ou "indisponible". */
export function etatInstallation() {
  if (estNatif()) return "natif";
  const autonome = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  if (autonome) return "installee";
  if (invitation) return "possible";
  const ios = /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  return ios ? "ios" : "indisponible";
}

/** Ouvre la fenêtre d'installation du navigateur. */
export async function installer() {
  if (!invitation) return false;
  invitation.prompt();
  const { outcome } = await invitation.userChoice;
  invitation = null;
  return outcome === "accepted";
}
