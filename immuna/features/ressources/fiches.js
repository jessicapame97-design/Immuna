/* =====================================================================
   FICHES D'INFORMATION et POUR L'ENTOURAGE
   Adresses : #/ressources/fiches          → fiches pratiques
              #/ressources/entourage       → fiches pour les proches
              #/ressources/fiche/<id>      → une fiche
   Textes À FAIRE VALIDER PAR UN PROFESSIONNEL DE SANTÉ.
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { chargerDonnees } from "../../core/donnees.js";
import { partagerTexte } from "../../core/fichiers.js";
import { enteteEcran, menuListe, avertissementMedical } from "../../components/elements.js";

/** Liste des fiches d'un public ("moi" ou "entourage") */
function pageListe(public_) {
  const cle = public_ === "entourage" ? "entourage" : "fiches";
  return {
    onglet: "ressources",
    titre: () => t(`ressources.${cle}`),
    async afficher(zone) {
      const { fiches } = await chargerDonnees("fiches");
      zone.innerHTML = `
        ${enteteEcran(t(`ressources.${cle}`), "/ressources")}
        <p>${echapper(t(`fiches.intro.${cle}`))}</p>
        <p class="a-valider">${echapper(t("commun.aValider"))}</p>
        ${menuListe(fiches.filter((f) => f.public === public_).map((f) => ({
          emoji: f.emoji, titre: traduireContenu(f.titre), aide: traduireContenu(f.resume), lien: `/ressources/fiche/${f.id}`,
        })))}
        ${await avertissementMedical()}`;
    },
  };
}

export const pageFiches = pageListe("moi");
export const pageEntourage = pageListe("entourage");

/** Version texte d'une fiche, pour la partager */
function versTexte(f) {
  return [traduireContenu(f.titre), "", traduireContenu(f.resume), "",
    ...f.sections.flatMap((s) => [traduireContenu(s.titre), ...traduireContenu(s.points).map((p) => `• ${p}`), ""]),
    t("fiches.partageSignature")].join("\n");
}

export const pageFiche = {
  onglet: "ressources",
  titre: () => t("fiches.titre"),
  async afficher(zone, params) {
    const { fiches } = await chargerDonnees("fiches");
    const f = fiches.find((x) => x.id === params[0]);
    if (!f) { zone.innerHTML = enteteEcran(t("fiches.introuvable"), "/ressources"); return; }
    const retour = f.public === "entourage" ? "/ressources/entourage" : "/ressources/fiches";
    zone.innerHTML = `
      ${enteteEcran(traduireContenu(f.titre), retour)}
      <p class="message-jour">${echapper(traduireContenu(f.resume))}</p>
      <p class="a-valider">${echapper(t("commun.aValider"))}</p>
      ${f.sections.map((s, i) => `
        <section class="carte" aria-labelledby="fiche-s${i}">
          <h2 class="carte-titre" id="fiche-s${i}">${echapper(traduireContenu(s.titre))}</h2>
          <ul>${traduireContenu(s.points).map((p) => `<li>${echapper(p)}</li>`).join("")}</ul>
        </section>`).join("")}
      <button type="button" class="bouton secondaire" id="bouton-partager"><span class="emoji" aria-hidden="true">📤</span> ${echapper(t("fiches.partager"))}</button>
      ${await avertissementMedical()}`;
    zone.querySelector("#bouton-partager").addEventListener("click", async () => {
      const r = await partagerTexte({ titre: traduireContenu(f.titre), texte: versTexte(f) });
      if (r === "copie") annoncer(t("fiches.copie"));
      if (r === "erreur") annoncer(t("fiches.erreurPartage"));
    });
  },
};
