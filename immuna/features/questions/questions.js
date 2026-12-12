/* =====================================================================
   QUESTIONS À POSER – à préparer avant un rendez-vous
   Adresse : #/sante/questions
   Tiroir « questions » : { id, texte, posee: true/false }
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { collection } from "../../core/collection.js";
import { enteteEcran } from "../../components/elements.js";

const questions = collection("questions");

/** Questions pas encore posées (pour le résumé PDF) */
export async function questionsAPoser() {
  return (await questions.lister()).filter((q) => !q.posee).sort((a, b) => a.modifieLe.localeCompare(b.modifieLe));
}

export default {
  onglet: "sante",
  titre: () => t("questions.titre"),

  async afficher(zone) {
    const liste = (await questions.lister()).sort((a, b) => (a.posee - b.posee) || a.modifieLe.localeCompare(b.modifieLe));
    const aPoser = liste.filter((q) => !q.posee);
    const posees = liste.filter((q) => q.posee);
    const ligne = (q) => `
      <li>
        <label class="choix">
          <input type="checkbox" data-question="${echapper(q.id)}" id="question-${echapper(q.id)}" ${q.posee ? "checked" : ""}>
          <span>${echapper(q.texte)}</span>
        </label>
        <button type="button" class="bouton secondaire bouton-danger" data-supprimer="${echapper(q.id)}">${echapper(t("commun.supprimer"))}<span class="visuellement-cache"> : ${echapper(q.texte)}</span></button>
      </li>`;

    zone.innerHTML = `
      ${enteteEcran(t("questions.titre"), "/sante")}
      <p>${echapper(t("questions.intro"))}</p>
      <form id="formulaire-question" novalidate>
        <div class="champ">
          <label for="question-texte">${echapper(t("questions.nouvelle"))}</label>
          <textarea id="question-texte" rows="2" maxlength="300" aria-describedby="question-aide"></textarea>
          <span class="aide" id="question-aide">${echapper(t("questions.nouvelleAide"))}</span>
        </div>
        <button type="submit" class="bouton">${echapper(t("questions.ajouter"))}</button>
      </form>

      <h2>${echapper(t("questions.aPoser", { n: aPoser.length }))}</h2>
      ${aPoser.length ? `<ul class="liste-questions">${aPoser.map(ligne).join("")}</ul>` : `<p class="texte-secondaire">${echapper(t("questions.aucune"))}</p>`}
      <p class="aide">${echapper(t("questions.cocherAide"))}</p>
      ${posees.length ? `<h2>${echapper(t("questions.posees", { n: posees.length }))}</h2><ul class="liste-questions">${posees.map(ligne).join("")}</ul>` : ""}
      <a class="bouton secondaire" href="#/sante/rapport" style="margin-top:16px">${echapper(t("sante.rapport"))}</a>`;

    zone.querySelector("#formulaire-question").addEventListener("submit", async (e) => {
      e.preventDefault();
      const champ = zone.querySelector("#question-texte");
      const texte = champ.value.trim();
      if (!texte) { champ.focus(); return; }
      await questions.enregistrer({ texte, posee: false });
      annoncer(t("questions.ajoutee"));
      await rafraichir();
      document.getElementById("question-texte")?.focus();
    });
    zone.querySelectorAll("[data-question]").forEach((c) => c.addEventListener("change", async () => {
      const q = liste.find((x) => x.id === c.dataset.question);
      await questions.enregistrer({ ...q, posee: c.checked });
      annoncer(c.checked ? t("questions.marqueePosee") : t("questions.marqueeAPoser"));
      await rafraichir();
      document.getElementById(`question-${q.id}`)?.focus();
    }));
    zone.querySelectorAll("[data-supprimer]").forEach((b) => b.addEventListener("click", async () => {
      await questions.supprimer(b.dataset.supprimer);
      annoncer(t("questions.supprimee"));
      await rafraichir();
      document.getElementById("question-texte")?.focus();
    }));
  },
};
