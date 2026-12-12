/* =====================================================================
   SAISIE DU JOUR – « Comment je me sens aujourd'hui ? »
   ---------------------------------------------------------------------
   Adresses :
     #/suivi/saisie              → la saisie d'aujourd'hui
     #/suivi/saisie/2026-12-10   → la saisie d'un jour passé
     #/suivi/saisie/rapide       → version très courte (mode poussée)

   Presque tout se fait en touchant des pastilles : très peu à écrire.
   Toutes les questions sont facultatives. Si une saisie existe déjà
   pour ce jour, elle est reprise et peut être modifiée.
   ===================================================================== */

import { t, traduireContenu, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { naviguer } from "../../core/router.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran } from "../../components/elements.js";
import { choixUnique, choixMultiple, interrupteur, brancherInterrupteur } from "../../components/formulaire.js";
import {
  QUESTIONS, cleJour, cleValide, dateDepuisCle, lireJour, enregistrerJour,
  saisieRemplie, preparerMessage,
} from "../journal/stockage-journal.js";

/* Questions posées dans la version rapide (jours difficiles) */
const QUESTIONS_RAPIDES = ["douleur", "fatigue"];

/** Transforme une échelle de data/suivi.json en options de pastilles */
function optionsEchelle(echelle) {
  return echelle.map((o) => ({ valeur: o.valeur, emoji: o.emoji, texte: traduireContenu(o.texte) }));
}

export default {
  onglet: "suivi",
  titre: () => t("saisie.titre"),

  async afficher(zone, params) {
    const rapide = params[0] === "rapide";
    const cle = !params[0] || rapide ? cleJour() : params[0];

    if (!cleValide(cle)) { // date impossible ou dans le futur
      zone.innerHTML = `${enteteEcran(t("saisie.dateInvalide"), "/suivi/journal")}`;
      return;
    }

    const [existante, donnees] = await Promise.all([lireJour(cle), chargerDonnees("suivi")]);
    const s = existante || { date: cle, symptomes: [], poussee: rapide, note: "" };
    if (rapide) s.poussee = true; // en mode poussée, on le coche d'office (modifiable)
    const estAujourdhui = cle === cleJour();
    const retour = rapide ? "/mode-poussee" : "/suivi";
    const questions = rapide ? QUESTIONS_RAPIDES : QUESTIONS;

    zone.innerHTML = `
      ${enteteEcran(rapide ? t("saisie.titreRapide") : t("saisie.titre"), retour)}
      <p class="texte-secondaire">
        <span aria-hidden="true">📅 </span>${echapper(estAujourdhui ? t("saisie.aujourdhui") : "")}${echapper(formaterDate(dateDepuisCle(cle), { weekday: "long", day: "numeric", month: "long", year: "numeric" }))}
      </p>
      <p>${echapper(rapide ? t("saisie.introRapide") : t("saisie.intro"))}</p>
      ${existante ? `<p class="petit texte-secondaire"><span aria-hidden="true">✏️ </span>${echapper(t("saisie.dejaNote"))}</p>` : ""}

      <div id="resume-erreurs" class="resume-erreurs" role="alert" tabindex="-1" hidden></div>

      <form id="formulaire-saisie" novalidate>
        ${questions.map((q) => `
          <div class="echelle">
            ${choixUnique({
              nom: `saisie-${q}`,
              legende: t(`saisie.q.${q}`),
              options: optionsEchelle(donnees.echelles[q]),
              valeur: s[q] ?? "",
            })}
          </div>`).join("")}

        ${rapide ? "" : `
          <div class="section-saisie">
            ${choixMultiple({
              nom: "saisie-symptomes",
              legende: t("saisie.q.symptomes"),
              aide: t("saisie.symptomesAide"),
              options: donnees.symptomes.map((x) => ({ valeur: x.id, emoji: x.emoji, texte: traduireContenu(x.texte) })),
              valeurs: s.symptomes ?? [],
            })}
          </div>`}

        <div class="section-saisie">
          ${interrupteur({ id: "saisie-poussee", libelle: t("saisie.q.poussee"), actif: Boolean(s.poussee), aide: t("saisie.pousseeAide") })}
        </div>

        ${rapide ? "" : `
          <div class="champ section-saisie">
            <label for="saisie-note">${echapper(t("saisie.q.note"))}
              <span class="texte-secondaire petit">(${echapper(t("commun.facultatif"))})</span></label>
            <textarea id="saisie-note" rows="3" aria-describedby="saisie-note-aide">${echapper(s.note ?? "")}</textarea>
            <span class="aide" id="saisie-note-aide">${echapper(t("saisie.noteAide"))}</span>
          </div>`}

        <div class="boutons-ligne">
          <a class="bouton secondaire" href="#${retour}">${echapper(t("commun.annuler"))}</a>
          <button type="submit" class="bouton">${echapper(t("commun.enregistrer"))}</button>
        </div>
      </form>
      <p class="petit texte-secondaire" style="margin-top:16px"><span aria-hidden="true">🔒 </span>${echapper(t("saisie.prive"))}</p>`;

    // L'interrupteur « Je suis en poussée »
    let poussee = Boolean(s.poussee);
    brancherInterrupteur(zone, "saisie-poussee", (actif) => { poussee = actif; });

    zone.querySelector("#formulaire-saisie").addEventListener("submit", async (e) => {
      e.preventDefault();
      const formulaire = e.currentTarget;
      const nouvelle = { ...s, poussee };
      questions.forEach((q) => {
        const coche = formulaire.querySelector(`input[name="saisie-${q}"]:checked`);
        if (coche) nouvelle[q] = coche.value; else delete nouvelle[q];
      });
      if (!rapide) {
        nouvelle.symptomes = [...formulaire.querySelectorAll('input[name="saisie-symptomes"]:checked')].map((c) => c.value);
        nouvelle.note = formulaire.querySelector("#saisie-note").value.trim();
      }

      // Rien n'est rempli : on le dit gentiment, sans rien enregistrer
      const resume = zone.querySelector("#resume-erreurs");
      if (!saisieRemplie(nouvelle)) {
        resume.innerHTML = `<p>${echapper(t("saisie.rienARemplir"))}</p>`;
        resume.hidden = false;
        resume.focus();
        return;
      }
      resume.hidden = true;

      await enregistrerJour(nouvelle);
      preparerMessage(t("saisie.enregistre"));
      annoncer(t("saisie.enregistre"));
      naviguer(rapide ? "/mode-poussee" : "/suivi/journal");
    });
  },
};
