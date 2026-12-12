/* =====================================================================
   NAVIGATION ENTRE LES ÉCRANS (le « routeur »)
   ---------------------------------------------------------------------
   L'adresse de chaque écran est écrite après le # dans la barre
   d'adresse, par exemple :  …/index.html#/profil/parametres
   Avantages : le bouton « retour » du téléphone fonctionne, et cela
   marche sur GitHub Pages sans configuration.

   Chaque écran (« page ») est un objet qui contient :
     titre()           → le nom de l'écran (pour l'onglet du navigateur)
     afficher(zone, p) → dessine l'écran dans la zone ; p = paramètres
     onglet            → (facultatif) l'onglet du bas à mettre en avant
     sansNavigation    → (facultatif) true pour cacher la barre du bas
   ===================================================================== */

import { focaliserTitre } from "./a11y.js";

const routes = new Map();
let garde = null;          // fonction qui peut rediriger (ex. vers le premier lancement)
let premierAffichage = true;
let numeroAffichage = 0;   // numéro du dernier écran demandé

/** Enregistre un écran pour une adresse. Ex. : definirRoute("/accueil", pageAccueil) */
export function definirRoute(chemin, page) {
  routes.set(chemin, page);
}

/** Fonction appelée avant chaque affichage ; elle peut renvoyer une autre adresse. */
export function definirGarde(fonction) {
  garde = fonction;
}

/** Va vers un écran. Ex. : naviguer("/suivi") */
export function naviguer(chemin) {
  if (location.hash === `#${chemin}`) afficherRouteCourante();
  else location.hash = chemin;
}

/** Trouve l'écran correspondant à une adresse, avec ses paramètres. */
function trouverPage(chemin) {
  if (routes.has(chemin)) return { page: routes.get(chemin), params: [] };
  // Adresse avec paramètres : /bienvenue/2 → page « /bienvenue », paramètre « 2 »
  const morceaux = chemin.split("/").filter(Boolean);
  for (let i = morceaux.length - 1; i > 0; i -= 1) {
    const base = "/" + morceaux.slice(0, i).join("/");
    if (routes.has(base)) return { page: routes.get(base), params: morceaux.slice(i) };
  }
  return { page: routes.get("/introuvable"), params: [] };
}

/** Dessine l'écran correspondant à l'adresse actuelle. */
export async function afficherRouteCourante(options = {}) {
  // Pour garder le focus sur le même élément après un redessin (ex. changement de langue)
  const idFocus = options.garderFocus ? document.activeElement?.id : null;

  let chemin = location.hash.replace(/^#/, "") || "/accueil";
  const redirection = garde ? garde(chemin) : null;
  if (redirection && redirection !== chemin) {
    history.replaceState(null, "", `#${redirection}`);
    chemin = redirection;
  }

  const { page, params } = trouverPage(chemin);
  const zone = document.getElementById("contenu");

  // L'écran est préparé « en coulisses » (dans un brouillon invisible).
  // Si entre-temps la personne a demandé un autre écran, on abandonne celui-ci :
  // ainsi un écran lent ne peut jamais en remplacer un plus récent.
  const monNumero = ++numeroAffichage;
  const brouillon = document.createElement("div");
  await page.afficher(brouillon, params);
  if (monNumero !== numeroAffichage) return;
  // Le brouillon entier est placé dans la page : les écrans peuvent
  // continuer à l'utiliser (ex. un formulaire qui relit ses champs).
  brouillon.className = "ecran";
  zone.replaceChildren(brouillon);

  // Titre de l'onglet du navigateur (lu en premier par les lecteurs d'écran)
  document.title = `${page.titre()} – Immuna`;

  // Barre du bas : visible ou non, et onglet actif
  const nav = document.getElementById("navigation");
  nav.hidden = Boolean(page.sansNavigation);
  document.body.classList.toggle("sans-navigation", Boolean(page.sansNavigation));
  nav.querySelectorAll("a[data-onglet]").forEach((lien) => {
    if (lien.dataset.onglet === page.onglet) lien.setAttribute("aria-current", "page");
    else lien.removeAttribute("aria-current");
  });

  // Au premier affichage, on laisse le focus en haut de page (lien d'évitement).
  // Ensuite, à chaque changement d'écran, le focus va sur le titre.
  const aRefocaliser = idFocus && document.getElementById(idFocus);
  if (aRefocaliser) aRefocaliser.focus();
  else if (!premierAffichage) focaliserTitre(zone);
  premierAffichage = false;
}

/** Redessine l'écran actuel (ex. après un changement de langue). */
export const rafraichir = () => afficherRouteCourante({ garderFocus: true });

/** Démarre l'écoute des changements d'adresse. */
export function demarrerRouteur() {
  window.addEventListener("hashchange", () => afficherRouteCourante());
  return afficherRouteCourante();
}
