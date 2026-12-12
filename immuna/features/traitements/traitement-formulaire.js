/* =====================================================================
   MES TRAITEMENTS – formulaire d'ajout et de modification
   Adresses : #/sante/traitements/nouveau
              #/sante/traitements/modifier/<identifiant>
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { naviguer } from "../../core/router.js";
import { estNatif } from "../../core/natif.js";
import { enteteEcran } from "../../components/elements.js";
import { champTexte, choixMultiple, interrupteur, brancherInterrupteur, verifierFormulaire, zoneErreurs } from "../../components/formulaire.js";
import { MOMENTS, HEURES_PAR_DEFAUT, lireTraitement, enregistrerTraitement } from "./stockage-traitements.js";

export default {
  onglet: "sante",
  titre: () => t("traitements.formulaireTitre"),

  async afficher(zone, params) {
    const id = params[0] ? decodeURIComponent(params[0]) : null;
    const fiche = id ? await lireTraitement(id) : null;
    if (id && !fiche) { zone.innerHTML = enteteEcran(t("traitements.introuvable"), "/sante/traitements"); return; }
    const tr = fiche || { nom: "", dose: "", moments: [], heures: { ...HEURES_PAR_DEFAUT }, rappel: false, actif: true, notes: "" };

    zone.innerHTML = `
      ${enteteEcran(fiche ? t("traitements.modifierTitre") : t("traitements.ajouter"), "/sante/traitements")}
      <p class="petit texte-secondaire">${echapper(t("traitements.formulaireIntro"))}</p>
      ${zoneErreurs()}
      <form id="formulaire-traitement" novalidate>
        ${champTexte({ id: "traitement-nom", libelle: t("traitements.nom"), valeur: tr.nom, obligatoire: true, aide: t("traitements.nomAide") })}
        ${champTexte({ id: "traitement-dose", libelle: t("traitements.dose"), valeur: tr.dose, aide: t("traitements.doseAide") })}
        ${choixMultiple({
          nom: "traitement-moment",
          legende: t("traitements.moments"),
          options: MOMENTS.map((m) => ({ valeur: m, texte: t(`traitements.moment.${m}`) })),
          valeurs: tr.moments,
        })}
        <div class="section-saisie">
          ${interrupteur({ id: "traitement-rappel", libelle: t("traitements.rappel"), actif: tr.rappel, aide: estNatif() ? t("traitements.rappelAideNatif") : t("traitements.rappelAideWeb") })}
          <div id="zone-heures" ${tr.rappel ? "" : "hidden"}>
            ${MOMENTS.map((m) => `
              <div class="champ" data-heure="${m}" ${tr.moments.includes(m) ? "" : "hidden"}>
                <label for="heure-${m}">${echapper(t("traitements.heureDe", { moment: t(`traitements.moment.${m}`) }))}</label>
                <input type="time" id="heure-${m}" value="${echapper(tr.heures?.[m] || HEURES_PAR_DEFAUT[m])}">
              </div>`).join("")}
          </div>
        </div>
        <div class="section-saisie">
          ${interrupteur({ id: "traitement-actif", libelle: t("traitements.actif"), actif: tr.actif, aide: t("traitements.actifAide") })}
        </div>
        ${champTexte({ id: "traitement-notes", libelle: t("traitements.notes"), valeur: tr.notes, multiligne: true, aide: t("traitements.notesAide") })}
        <div class="boutons-ligne">
          <a class="bouton secondaire" href="#/sante/traitements">${echapper(t("commun.annuler"))}</a>
          <button type="submit" class="bouton">${echapper(t("commun.enregistrer"))}</button>
        </div>
      </form>`;

    let rappel = tr.rappel, actif = tr.actif;
    const zoneHeures = zone.querySelector("#zone-heures");
    brancherInterrupteur(zone, "traitement-rappel", (v) => { rappel = v; zoneHeures.hidden = !v; });
    brancherInterrupteur(zone, "traitement-actif", (v) => { actif = v; });
    // N'afficher que les heures des moments cochés
    zone.querySelectorAll('input[name="traitement-moment"]').forEach((c) => c.addEventListener("change", () => {
      zone.querySelector(`[data-heure="${c.value}"]`).hidden = !c.checked;
    }));

    zone.querySelector("#formulaire-traitement").addEventListener("submit", async (e) => {
      e.preventDefault();
      const moments = [...zone.querySelectorAll('input[name="traitement-moment"]:checked')].map((c) => c.value);
      const nouvelle = {
        ...tr,
        nom: zone.querySelector("#traitement-nom").value.trim(),
        dose: zone.querySelector("#traitement-dose").value.trim(),
        notes: zone.querySelector("#traitement-notes").value.trim(),
        moments, rappel, actif,
        heures: Object.fromEntries(MOMENTS.map((m) => [m, zone.querySelector(`#heure-${m}`).value || HEURES_PAR_DEFAUT[m]])),
      };
      const erreurs = [];
      if (!nouvelle.nom) erreurs.push(["traitement-nom", t("traitements.erreurNom")]);
      if (rappel && !moments.length) erreurs.push(["traitement-moment-matin", t("traitements.erreurMoment")]);
      if (!verifierFormulaire(zone, erreurs, ["traitement-nom"])) return;

      const { etat } = await enregistrerTraitement(nouvelle);
      let message = t("traitements.enregistre", { nom: nouvelle.nom });
      if (etat === "refuse") message += " " + t("rappel.refuse");
      annoncer(message);
      naviguer("/sante/traitements");
    });
  },
};
