/* =====================================================================
   FICHE D'UNE MALADIE
   Adresse : #/ressources/maladie/<identifiant>
   Textes simples, À FAIRE VALIDER PAR UN PROFESSIONNEL DE SANTÉ.
   Pas de conseil médical, pas de promesse de guérison.
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran, avertissementMedical } from "../../components/elements.js";
import { listerMesMaladies, ajouterMaladie, retirerMaladie } from "./stockage-maladies.js";

export default {
  onglet: "ressources",
  titre: () => t("maladies.ficheTitre"),

  async afficher(zone, params) {
    const id = params[0];
    const [donnees, medecins, mes] = await Promise.all([
      chargerDonnees("maladies"),
      chargerDonnees("medecins").catch(() => ({ specialites: [] })),
      listerMesMaladies(),
    ]);
    const m = donnees.maladies.find((x) => x.id === id);
    if (!m) { zone.innerHTML = enteteEcran(t("maladies.introuvable"), "/ressources/maladies"); return; }

    const categorie = donnees.categories.find((c) => c.id === m.categorie);
    const signes = traduireContenu(m.signes) || [];
    const specialistes = m.specialistes
      .map((s) => medecins.specialites.find((x) => x.id === s))
      .filter(Boolean)
      .map((s) => traduireContenu(s.nom));
    const nom = traduireContenu(m.nom);
    let estMienne = mes.some((x) => x.id === id);

    zone.innerHTML = `
      ${enteteEcran(nom, "/ressources/maladies")}
      ${categorie ? `<p class="texte-secondaire"><span aria-hidden="true">${categorie.emoji} </span>${echapper(traduireContenu(categorie.nom))}</p>` : ""}
      ${m.autresNoms.length ? `<p class="petit">${echapper(t("maladies.autresNoms"))}${echapper(t("commun.deuxPoints"))}${echapper(m.autresNoms.join(", "))}</p>` : ""}
      <p class="a-valider">${echapper(t("commun.aValider"))}</p>

      <section class="carte" aria-labelledby="titre-cest-quoi">
        <h2 class="carte-titre" id="titre-cest-quoi">${echapper(t("maladies.cestQuoi"))}</h2>
        <p>${echapper(traduireContenu(m.resume))}</p>
      </section>

      ${signes.length ? `
        <section class="carte" aria-labelledby="titre-signes">
          <h2 class="carte-titre" id="titre-signes">${echapper(t("maladies.signes"))}</h2>
          <ul>${signes.map((s) => `<li>${echapper(s)}</li>`).join("")}</ul>
          <p class="petit texte-secondaire">${echapper(t("maladies.signesAide"))}</p>
        </section>` : ""}

      ${specialistes.length ? `
        <section class="carte" aria-labelledby="titre-qui">
          <h2 class="carte-titre" id="titre-qui">${echapper(t("maladies.quiConsulter"))}</h2>
          <ul>${specialistes.map((s) => `<li>${echapper(s)}</li>`).join("")}</ul>
          <a class="lien-action" href="#/sante/trouver-medecin">${echapper(t("trouverMedecin.titre"))}</a>
        </section>` : ""}

      <button type="button" class="bouton bouton-bascule" id="bouton-ma-maladie" aria-pressed="${estMienne}">
        <span class="si-non"><span aria-hidden="true">➕ </span>${echapper(t("maladies.ajouterAMes"))}</span>
        <span class="si-oui"><span aria-hidden="true">✓ </span>${echapper(t("maladies.dansMes"))}</span>
      </button>
      <a class="bouton secondaire" href="#/ressources/associations">${echapper(t("maladies.voirAssociations"))}</a>
      ${await avertissementMedical()}`;

    zone.querySelector("#bouton-ma-maladie").addEventListener("click", async (e) => {
      estMienne = !estMienne;
      if (estMienne) await ajouterMaladie(id); else await retirerMaladie(id);
      e.currentTarget.setAttribute("aria-pressed", String(estMienne));
      annoncer(t(estMienne ? "maladies.ajouteeAnnonce" : "maladies.retireeAnnonce", { nom }));
    });
  },
};
