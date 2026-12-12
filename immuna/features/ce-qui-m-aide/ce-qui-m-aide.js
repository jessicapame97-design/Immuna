/* =====================================================================
   CE QUI M'AIDE – ma liste de petites choses qui me font du bien
   Adresse : #/suivi/ce-qui-m-aide

   On coche des idées proposées, et on peut ajouter les siennes.
   Cette liste s'affiche ensuite dans le « Mode poussée », pour ne pas
   avoir à réfléchir les jours difficiles.
   Chaque changement est enregistré tout de suite.
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran } from "../../components/elements.js";
import { choixMultiple } from "../../components/formulaire.js";
import { lireAides, enregistrerAides } from "./stockage-aides.js";

const LONGUEUR_MAX = 80;

/**
 * Liste lisible de tout ce qui m'aide (idées cochées + idées perso).
 * Utilisée aussi par le Mode poussée.
 */
export async function listeCeQuiMaide() {
  const [aides, donnees] = await Promise.all([lireAides(), chargerDonnees("suivi")]);
  const choisies = donnees.idees
    .filter((i) => aides.choisis.includes(i.id))
    .map((i) => ({ emoji: i.emoji, texte: traduireContenu(i.texte) }));
  return [...choisies, ...aides.perso.map((texte) => ({ emoji: "💜", texte }))];
}

export default {
  onglet: "suivi",
  titre: () => t("aides.titre"),

  async afficher(zone) {
    const [aides, donnees] = await Promise.all([lireAides(), chargerDonnees("suivi")]);

    zone.innerHTML = `
      ${enteteEcran(t("aides.titre"), "/suivi")}
      <p>${echapper(t("aides.intro"))}</p>

      ${choixMultiple({
        nom: "aide-idee",
        legende: t("aides.idees"),
        aide: t("aides.ideesAide"),
        options: donnees.idees.map((i) => ({ valeur: i.id, emoji: i.emoji, texte: traduireContenu(i.texte) })),
        valeurs: aides.choisis,
      })}

      <h2>${echapper(t("aides.mesIdees"))}</h2>
      ${aides.perso.length ? `
        <ul class="liste-aides carte">
          ${aides.perso.map((texte, i) => `
            <li>
              <span aria-hidden="true">💜</span>
              <span class="texte-aide">${echapper(texte)}</span>
              <button type="button" class="bouton secondaire bouton-danger" data-retirer="${i}">
                ${echapper(t("aides.retirer"))}<span class="visuellement-cache"> : ${echapper(texte)}</span></button>
            </li>`).join("")}
        </ul>` : `<p class="texte-secondaire">${echapper(t("aides.aucuneIdee"))}</p>`}

      <form id="formulaire-aide" class="ligne-ajout" novalidate>
        <div class="champ">
          <label for="aide-nouvelle">${echapper(t("aides.ajouterLibelle"))}</label>
          <input type="text" id="aide-nouvelle" maxlength="${LONGUEUR_MAX}" autocomplete="off"
            aria-describedby="aide-nouvelle-aide">
        </div>
        <button type="submit" class="bouton">${echapper(t("aides.ajouter"))}</button>
      </form>
      <span class="aide" id="aide-nouvelle-aide">${echapper(t("aides.ajouterAide"))}</span>

      <a class="bouton secondaire" href="#/mode-poussee" style="margin-top:24px">
        <span class="emoji" aria-hidden="true">🌧️</span> ${echapper(t("aides.voirPoussee"))}</a>`;

    // Cocher / décocher une idée : enregistré tout de suite
    zone.querySelectorAll('input[name="aide-idee"]').forEach((caseACocher) => {
      caseACocher.addEventListener("change", async () => {
        const choisis = [...zone.querySelectorAll('input[name="aide-idee"]:checked')].map((c) => c.value);
        await enregistrerAides({ ...aides, choisis });
        aides.choisis = choisis;
        annoncer(t("aides.enregistre"));
      });
    });

    // Ajouter une idée perso
    zone.querySelector("#formulaire-aide").addEventListener("submit", async (e) => {
      e.preventDefault();
      const champ = zone.querySelector("#aide-nouvelle");
      const texte = champ.value.trim().slice(0, LONGUEUR_MAX);
      if (!texte) { champ.focus(); return; }
      await enregistrerAides({ ...aides, perso: [...aides.perso, texte] });
      annoncer(t("aides.ajoutee", { texte }));
      await rafraichir();
      document.getElementById("aide-nouvelle")?.focus();
    });

    // Retirer une idée perso
    zone.querySelectorAll("[data-retirer]").forEach((bouton) => {
      bouton.addEventListener("click", async () => {
        const index = Number(bouton.dataset.retirer);
        const texte = aides.perso[index];
        await enregistrerAides({ ...aides, perso: aides.perso.filter((_, i) => i !== index) });
        annoncer(t("aides.retiree", { texte }));
        await rafraichir();
        document.getElementById("aide-nouvelle")?.focus();
      });
    });
  },
};
