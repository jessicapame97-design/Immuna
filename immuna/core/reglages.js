/* =====================================================================
   RÉGLAGES DE L'APPLICATION
   ---------------------------------------------------------------------
   Garde en mémoire les préférences (taille du texte, thème, langue…),
   les enregistre sur l'appareil et les applique à la page.
   ===================================================================== */

import { lireTout, ecrire } from "./db.js";
import { LANGUES, LANGUE_PAR_DEFAUT, chargerLangue } from "./i18n.js";
import { moduleNatif } from "./natif.js";

/** Langue du téléphone si Immuna la connaît, sinon le français. */
function langueDuTelephone() {
  const langues = navigator.languages || [navigator.language || LANGUE_PAR_DEFAUT];
  for (const l of langues) {
    const code = String(l).slice(0, 2).toLowerCase();
    if (LANGUES.some((x) => x.code === code)) return code;
  }
  return LANGUE_PAR_DEFAUT;
}

/* Valeurs par défaut, utilisées au tout premier lancement */
const PAR_DEFAUT = {
  langue: langueDuTelephone(),
  territoire: "",            // "" = non choisi (affiché « - »)
  theme: "auto",             // "auto" | "clair" | "sombre"
  contraste: "normal",       // "normal" | "fort"
  taille: "1",               // "1" | "2" | "3"
  animations: "normales",    // "normales" | "reduites"
  rappelActif: false,
  rappelHeure: "20:00",
  cuilleresParDefaut: 12,     // nombre de cuillères d'énergie par jour
  premierLancementFait: false,
};

let reglages = { ...PAR_DEFAUT };

/** Lit les réglages enregistrés et les applique. */
export async function chargerReglages() {
  const enregistres = await lireTout("reglages").catch(() => ({}));
  reglages = { ...PAR_DEFAUT, ...enregistres };
  await appliquerReglages();
  return reglages;
}

/** Renvoie la valeur d'un réglage. */
export const reglage = (cle) => reglages[cle];

/** Modifie un réglage, l'enregistre et l'applique immédiatement. */
export async function modifierReglage(cle, valeur) {
  reglages[cle] = valeur;
  await ecrire("reglages", cle, valeur);
  await appliquerReglages();
  // Prévient le reste de l'application (par exemple pour redessiner l'écran)
  document.dispatchEvent(new CustomEvent("reglages-modifies", { detail: { cle, valeur } }));
}

/** Traduit les réglages en attributs sur <html>, lus par les fichiers CSS. */
async function appliquerReglages() {
  const html = document.documentElement;
  html.dataset.theme = reglages.theme;
  html.dataset.contraste = reglages.contraste;
  html.dataset.taille = reglages.taille;
  html.dataset.animations = reglages.animations;
  await chargerLangue(reglages.langue);

  // Couleur de la barre du téléphone, accordée au thème réel
  const sombre = reglages.contraste === "fort" || reglages.theme === "sombre" ||
    (reglages.theme === "auto" && window.matchMedia("(prefers-color-scheme: dark)").matches);
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.content = reglages.contraste === "fort" ? "#000000" : sombre ? "#1A1522" : "#6A3FA0";

  // Application Android : icônes de la barre du haut (heure, batterie)
  // claires sur fond sombre, foncées sur fond clair, pour rester lisibles.
  // (Dans Capacitor, « DARK » veut dire « pour un fond sombre ».)
  moduleNatif("SystemBars")?.setStyle({ style: sombre ? "DARK" : "LIGHT" }).catch(() => {});
}
