/* =====================================================================
   MES MALADIES – enregistrement sur l'appareil
   Rangé dans le tiroir « perso », sous la clé « mesMaladies » :
   une liste de { id: "lupus" }   (maladie du répertoire)
              ou { id: "libre-…", nomLibre: "Ma maladie" } (écrite à la main)
   ===================================================================== */

import { lire, ecrire } from "../../core/db.js";
import { nouvelId } from "../../core/collection.js";
import { chargerDonnees } from "../../core/donnees.js";
import { traduireContenu } from "../../core/i18n.js";

const CLE = "mesMaladies";

export async function listerMesMaladies() {
  return (await lire("perso", CLE)) ?? [];
}

const enregistrer = (liste) => ecrire("perso", CLE, liste);

export async function ajouterMaladie(id) {
  const liste = await listerMesMaladies();
  if (!liste.some((m) => m.id === id)) await enregistrer([...liste, { id }]);
}

export async function ajouterMaladieLibre(nomLibre) {
  const liste = await listerMesMaladies();
  await enregistrer([...liste, { id: `libre-${nouvelId()}`, nomLibre }]);
}

export async function retirerMaladie(id) {
  await enregistrer((await listerMesMaladies()).filter((m) => m.id !== id));
}

/** Mes maladies avec leur nom lisible : [{ id, nom, fiche (ou null) }] */
export async function mesMaladiesLisibles() {
  const [liste, donnees] = await Promise.all([listerMesMaladies(), chargerDonnees("maladies")]);
  return liste.map((m) => {
    const fiche = donnees.maladies.find((x) => x.id === m.id) ?? null;
    return { id: m.id, fiche, nom: fiche ? traduireContenu(fiche.nom) : m.nomLibre };
  }).filter((m) => m.nom);
}

/** Pour la recherche : minuscules et sans accents (« Sjögren » = « sjogren ») */
export function normaliser(texte) {
  return String(texte).toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/œ/g, "oe");
}

/** Vrai si une maladie correspond au texte cherché (nom, autres noms, nom anglais) */
export function correspond(maladie, recherche) {
  const r = normaliser(recherche.trim());
  if (!r) return true;
  const textes = [...Object.values(maladie.nom), ...maladie.autresNoms];
  return textes.some((x) => normaliser(x).includes(r));
}
