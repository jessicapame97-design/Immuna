/* =====================================================================
   TRADUCTIONS (i18n = « internationalisation »)
   ---------------------------------------------------------------------
   Tous les textes de l'interface sont dans le dossier i18n/ :
     i18n/fr.json  → français (langue par défaut et de secours)
     i18n/en.json  → anglais

   AJOUTER UNE LANGUE :
     1. copier fr.json, le renommer (ex. es.json) et traduire les textes ;
     2. ajouter la langue dans LANGUES ci-dessous.
   Si un texte manque dans une langue, le texte français s'affiche.

   Dans le code, on écrit : t("accueil.question")
   Avec une valeur variable : t("commun.etape", { n: 2, total: 4 })
   et dans le fichier JSON : "Étape {n} sur {total}"
   ===================================================================== */

/* code : code de la langue · nom : écrit dans sa propre langue
   dir : sens d'écriture ("ltr" gauche→droite, "rtl" droite→gauche) */
export const LANGUES = [
  { code: "fr", nom: "Français", dir: "ltr" },
  { code: "en", nom: "English", dir: "ltr" },
];
export const LANGUE_PAR_DEFAUT = "fr";

let dictionnaire = {};
let secours = {};
let langueActive = LANGUE_PAR_DEFAUT;

async function chargerFichier(code) {
  const reponse = await fetch(`i18n/${code}.json`);
  if (!reponse.ok) throw new Error(`Traduction introuvable : ${code}`);
  return reponse.json();
}

/** Charge une langue (et le français comme secours). */
export async function chargerLangue(code) {
  if (!LANGUES.some((l) => l.code === code)) code = LANGUE_PAR_DEFAUT;
  if (!Object.keys(secours).length) secours = await chargerFichier(LANGUE_PAR_DEFAUT);
  dictionnaire = code === LANGUE_PAR_DEFAUT ? secours : await chargerFichier(code).catch(() => secours);
  langueActive = code;
  const infos = LANGUES.find((l) => l.code === code);
  document.documentElement.lang = code;
  document.documentElement.dir = infos.dir;
}

export const langue = () => langueActive;

/** Cherche « a.b.c » dans un objet. */
function chercher(objet, chemin) {
  return chemin.split(".").reduce((o, cle) => (o && o[cle] !== undefined ? o[cle] : undefined), objet);
}

/** Renvoie le texte traduit correspondant à une clé. */
export function t(cle, valeurs = {}) {
  let texte = chercher(dictionnaire, cle) ?? chercher(secours, cle);
  if (texte === undefined) {
    console.warn(`Texte manquant : ${cle}`);
    return cle;
  }
  if (typeof texte !== "string") return texte; // listes, objets
  return texte.replace(/\{(\w+)\}/g, (_, nom) => (valeurs[nom] ?? `{${nom}}`));
}

/**
 * Pour les contenus des fichiers de données ({ "fr": "...", "en": "..." }) :
 * renvoie la version dans la langue active, sinon le français.
 */
export function traduireContenu(valeur) {
  if (valeur == null || typeof valeur === "string") return valeur ?? "";
  return valeur[langueActive] ?? valeur[LANGUE_PAR_DEFAUT] ?? Object.values(valeur)[0] ?? "";
}

/** Date au format local (ex. « samedi 12 décembre »). */
export function formaterDate(date, options = { weekday: "long", day: "numeric", month: "long" }) {
  return new Intl.DateTimeFormat(langueActive, options).format(date);
}
