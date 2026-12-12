/* =====================================================================
   MES TRAITEMENTS – liste et prises du jour
   Adresse : #/sante/traitements
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { estNatif } from "../../core/natif.js";
import { enteteEcran, avertissementMedical } from "../../components/elements.js";
import { confirmer } from "../../components/dialogue.js";
import { telechargerRappelsQuotidiens } from "../rappels/agenda.js";
import { cleJour } from "../journal/stockage-journal.js";
import {
  MOMENTS, HEURES_PAR_DEFAUT, listerTraitements, supprimerTraitement, lirePrises, marquerPrise,
} from "./stockage-traitements.js";

function carteTraitement(tr) {
  const moments = tr.moments.map((m) => `${t(`traitements.moment.${m}`)}${tr.rappel ? ` (${tr.heures?.[m] || HEURES_PAR_DEFAUT[m]})` : ""}`);
  return `
    <li class="carte">
      <h3 class="carte-titre">${echapper(tr.nom)}${tr.actif ? "" : ` <span class="texte-secondaire petit">(${echapper(t("traitements.arrete"))})</span>`}</h3>
      ${tr.dose ? `<p>${echapper(tr.dose)}</p>` : ""}
      ${moments.length ? `<p class="petit"><span aria-hidden="true">🕒 </span>${echapper(moments.join(", "))}</p>` : ""}
      <p class="petit texte-secondaire"><span aria-hidden="true">${tr.rappel && tr.actif ? "🔔" : "🔕"} </span>${echapper(tr.rappel && tr.actif ? t("traitements.rappelOui") : t("traitements.rappelNon"))}</p>
      ${tr.notes ? `<p class="petit">${echapper(tr.notes)}</p>` : ""}
      ${tr.rappel && tr.actif && !estNatif() ? `<button type="button" class="bouton secondaire" data-agenda="${echapper(tr.id)}">
        <span aria-hidden="true">📅</span> ${echapper(t("traitements.agenda"))}<span class="visuellement-cache"> : ${echapper(tr.nom)}</span></button>` : ""}
      <div class="boutons-ligne">
        <a class="bouton secondaire" href="#/sante/traitements/modifier/${encodeURIComponent(tr.id)}">${echapper(t("commun.modifier"))}<span class="visuellement-cache"> ${echapper(tr.nom)}</span></a>
        <button type="button" class="bouton secondaire bouton-danger" data-supprimer="${echapper(tr.id)}" data-nom="${echapper(tr.nom)}">${echapper(t("commun.supprimer"))}<span class="visuellement-cache"> ${echapper(tr.nom)}</span></button>
      </div>
    </li>`;
}

export default {
  onglet: "sante",
  titre: () => t("traitements.titre"),

  async afficher(zone) {
    const aujourdhui = cleJour();
    const [liste, prises] = await Promise.all([listerTraitements(), lirePrises(aujourdhui)]);
    const actifs = liste.filter((tr) => tr.actif && tr.moments.length);
    const aPrendre = MOMENTS.flatMap((m) => actifs.filter((tr) => tr.moments.includes(m)).map((tr) => ({ tr, m, cle: `${tr.id}:${m}` })));

    zone.innerHTML = `
      ${enteteEcran(t("traitements.titre"), "/sante")}
      <p class="texte-secondaire petit"><span aria-hidden="true">🔒 </span>${echapper(t("traitements.prive"))}</p>

      ${aPrendre.length ? `
        <section class="carte douce" aria-labelledby="titre-prises">
          <h2 class="carte-titre" id="titre-prises">${echapper(t("traitements.aujourdhui"))}</h2>
          <fieldset class="choix-groupe">
            <legend class="visuellement-cache">${echapper(t("traitements.aujourdhui"))}</legend>
            <div class="choix-options colonne">
              ${aPrendre.map(({ tr, m, cle }) => `
                <label class="choix">
                  <input type="checkbox" name="prise" id="prise-${echapper(cle.replace(/[^a-zA-Z0-9-]/g, "-"))}" value="${echapper(cle)}" ${prises.faites.includes(cle) ? "checked" : ""}>
                  <span>${echapper(t(`traitements.moment.${m}`))} – ${echapper(tr.nom)}</span>
                </label>`).join("")}
            </div>
          </fieldset>
          <p class="aide">${echapper(t("traitements.prisesAide"))}</p>
        </section>` : ""}

      <a class="bouton" href="#/sante/traitements/nouveau" id="bouton-ajouter-traitement">
        <span class="emoji" aria-hidden="true">➕</span> ${echapper(t("traitements.ajouter"))}</a>

      ${liste.length
        ? `<h2>${echapper(t("traitements.liste"))}</h2><ul class="liste-simple">${liste.map(carteTraitement).join("")}</ul>`
        : `<div class="carte douce" style="margin-top:16px"><p>${echapper(t("traitements.vide"))}</p></div>`}
      ${await avertissementMedical()}`;

    zone.querySelectorAll('input[name="prise"]').forEach((c) => c.addEventListener("change", async () => {
      await marquerPrise(aujourdhui, c.value, c.checked);
      annoncer(c.checked ? t("traitements.priseNotee") : t("traitements.priseAnnulee"));
    }));

    zone.querySelectorAll("[data-agenda]").forEach((b) => b.addEventListener("click", () => {
      const tr = liste.find((x) => x.id === b.dataset.agenda);
      telechargerRappelsQuotidiens({
        heures: tr.moments.map((m) => tr.heures?.[m] || HEURES_PAR_DEFAUT[m]),
        titre: t("traitements.notifTitre", { nom: tr.nom }),
        description: tr.dose || "",
        nom: "immuna-traitement.ics",
      });
    }));

    zone.querySelectorAll("[data-supprimer]").forEach((b) => b.addEventListener("click", async () => {
      const nom = b.dataset.nom;
      const ok = await confirmer({ titre: t("traitements.supprimerTitre"), message: t("traitements.supprimerMessage", { nom }), oui: t("commun.supprimer") });
      if (!ok) return;
      await supprimerTraitement(b.dataset.supprimer);
      annoncer(t("traitements.supprime", { nom }));
      await rafraichir();
      document.getElementById("bouton-ajouter-traitement")?.focus();
    }));
  },
};
