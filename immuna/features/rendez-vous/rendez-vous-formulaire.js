/* =====================================================================
   MES RENDEZ-VOUS – formulaire
   Adresses : #/sante/rendez-vous/nouveau
              #/sante/rendez-vous/modifier/<identifiant>
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { naviguer } from "../../core/router.js";
import { enteteEcran } from "../../components/elements.js";
import { champTexte, listeDeroulante, verifierFormulaire, zoneErreurs } from "../../components/formulaire.js";
import { listerMedecins } from "../medecins/stockage-medecins.js";
import { lireRendezVous, enregistrerRendezVous } from "./stockage-rendez-vous.js";
import { nomAvec } from "./rendez-vous.js";

export default {
  onglet: "sante",
  titre: () => t("rdv.formulaireTitre"),

  async afficher(zone, params) {
    const id = params[0] ? decodeURIComponent(params[0]) : null;
    const [fiche, medecins] = await Promise.all([id ? lireRendezVous(id) : null, listerMedecins()]);
    if (id && !fiche) { zone.innerHTML = enteteEcran(t("rdv.introuvable"), "/sante/rendez-vous"); return; }
    const r = fiche || { date: "", heure: "", avec: "", avecAutre: "", lieu: "", motif: "", notes: "" };

    zone.innerHTML = `
      ${enteteEcran(fiche ? t("rdv.modifierTitre") : t("rdv.ajouter"), "/sante/rendez-vous")}
      ${zoneErreurs()}
      <form id="formulaire-rdv" novalidate>
        ${champTexte({ id: "rdv-date", libelle: t("rdv.date"), type: "date", valeur: r.date, obligatoire: true })}
        ${champTexte({ id: "rdv-heure", libelle: t("rdv.heure"), type: "time", valeur: r.heure })}
        ${listeDeroulante({
          id: "rdv-avec",
          libelle: t("rdv.avec"),
          valeur: r.avec || (r.avecAutre ? "autre" : ""),
          options: [...medecins.map((m) => ({ valeur: m.id, texte: m.nom })), { valeur: "autre", texte: t("rdv.autrePersonne") }],
          aide: medecins.length ? "" : t("rdv.avecAide"),
        })}
        <div id="zone-avec-autre" ${r.avecAutre && !r.avec ? "" : "hidden"}>
          ${champTexte({ id: "rdv-avec-autre", libelle: t("rdv.avecAutre"), valeur: r.avecAutre })}
        </div>
        ${champTexte({ id: "rdv-motif", libelle: t("rdv.motif"), valeur: r.motif, aide: t("rdv.motifAide") })}
        ${champTexte({ id: "rdv-lieu", libelle: t("rdv.lieu"), valeur: r.lieu, multiligne: true })}
        ${champTexte({ id: "rdv-notes", libelle: t("rdv.notes"), valeur: r.notes, multiligne: true, aide: t("rdv.notesAide") })}
        <div class="boutons-ligne">
          <a class="bouton secondaire" href="#/sante/rendez-vous">${echapper(t("commun.annuler"))}</a>
          <button type="submit" class="bouton">${echapper(t("commun.enregistrer"))}</button>
        </div>
      </form>`;

    const choixAvec = zone.querySelector("#rdv-avec");
    choixAvec.addEventListener("change", () => { zone.querySelector("#zone-avec-autre").hidden = choixAvec.value !== "autre"; });

    zone.querySelector("#formulaire-rdv").addEventListener("submit", async (e) => {
      e.preventDefault();
      const v = (champ) => zone.querySelector(`#${champ}`).value.trim();
      const nouvelle = {
        ...r,
        date: v("rdv-date"), heure: v("rdv-heure"),
        avec: choixAvec.value === "autre" ? "" : choixAvec.value,
        avecAutre: choixAvec.value === "autre" ? v("rdv-avec-autre") : "",
        motif: v("rdv-motif"), lieu: v("rdv-lieu"), notes: v("rdv-notes"),
      };
      const erreurs = [];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(nouvelle.date)) erreurs.push(["rdv-date", t("rdv.erreurDate")]);
      if (!verifierFormulaire(zone, erreurs, ["rdv-date"])) return;
      const { etat } = await enregistrerRendezVous(nouvelle, nomAvec(nouvelle, medecins));
      annoncer(t("rdv.enregistre") + (etat === "refuse" ? " " + t("rappel.refuse") : ""));
      naviguer("/sante/rendez-vous");
    });
  },
};
