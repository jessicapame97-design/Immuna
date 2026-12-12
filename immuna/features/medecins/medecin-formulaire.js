/* =====================================================================
   MES MÉDECINS – formulaire d'ajout et de modification
   Adresses : #/sante/medecins/nouveau
              #/sante/medecins/modifier/<identifiant>
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { naviguer } from "../../core/router.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran } from "../../components/elements.js";
import { listeDeroulante } from "../../components/formulaire.js";
import { lireMedecin, enregistrerMedecin } from "./stockage-medecins.js";

/* Téléphone : chiffres, espaces, points, tirets, parenthèses et « + » */
const FORMAT_TELEPHONE = /^[0-9+().\s-]{2,20}$/;

/** Champ texte avec libellé, aide et zone d'erreur reliés pour les lecteurs d'écran */
function champ({ id, libelle, valeur = "", type = "text", aide = "", obligatoire = false, autocomplete = "off", multiligne = false, inputmode = "" }) {
  const decrit = [aide ? `${id}-aide` : "", `${id}-erreur`].filter(Boolean).join(" ");
  const attributs = `id="${id}" name="${id}" aria-describedby="${decrit}" autocomplete="${autocomplete}"
    ${obligatoire ? 'required aria-required="true"' : ""} ${inputmode ? `inputmode="${inputmode}"` : ""}`;
  return `
    <div class="champ">
      <label for="${id}">${echapper(libelle)}${obligatoire
        ? ` <span class="obligatoire">(${echapper(t("commun.obligatoire"))})</span>`
        : ` <span class="texte-secondaire petit">(${echapper(t("commun.facultatif"))})</span>`}</label>
      ${multiligne
        ? `<textarea ${attributs} rows="3">${echapper(valeur)}</textarea>`
        : `<input type="${type}" ${attributs} value="${echapper(valeur)}">`}
      ${aide ? `<span class="aide" id="${id}-aide">${echapper(aide)}</span>` : ""}
      <span class="erreur" id="${id}-erreur" hidden></span>
    </div>`;
}

/** Affiche ou efface l'erreur d'un champ */
function marquerErreur(zone, id, message) {
  const entree = zone.querySelector(`#${id}`);
  const zoneErreur = zone.querySelector(`#${id}-erreur`);
  if (message) {
    entree.setAttribute("aria-invalid", "true");
    zoneErreur.innerHTML = `<span aria-hidden="true">⚠️ </span>${echapper(message)}`;
    zoneErreur.hidden = false;
  } else {
    entree.removeAttribute("aria-invalid");
    zoneErreur.hidden = true;
    zoneErreur.textContent = "";
  }
}

export default {
  onglet: "sante",
  titre: () => t("medecins.formulaireTitre"),

  async afficher(zone, params) {
    const id = params[0] ? decodeURIComponent(params[0]) : null;
    const fiche = id ? await lireMedecin(id) : null;
    if (id && !fiche) { // fiche introuvable (supprimée entre-temps)
      zone.innerHTML = `${enteteEcran(t("medecins.introuvable"), "/sante/medecins")}`;
      return;
    }
    const m = fiche || { nom: "", specialite: "", specialiteAutre: "", telephone: "", adresse: "", notes: "" };
    const donnees = await chargerDonnees("medecins").catch(() => ({ specialites: [] }));
    const titre = fiche ? t("medecins.modifierTitre") : t("medecins.ajouter");

    zone.innerHTML = `
      ${enteteEcran(titre, "/sante/medecins")}
      <p class="texte-secondaire petit"><span aria-hidden="true">🔒 </span>${echapper(t("medecins.prive"))}</p>

      <div id="resume-erreurs" class="resume-erreurs" role="alert" tabindex="-1" hidden></div>

      <form id="formulaire-medecin" novalidate>
        ${champ({ id: "medecin-nom", libelle: t("medecins.nom"), valeur: m.nom, obligatoire: true, aide: t("medecins.nomAide") })}
        ${listeDeroulante({
          id: "medecin-specialite",
          libelle: t("medecins.specialite"),
          valeur: m.specialite,
          options: donnees.specialites.map((s) => ({ valeur: s.id, texte: traduireContenu(s.nom) })),
        })}
        <div id="zone-specialite-autre" ${m.specialite === "autre" ? "" : "hidden"}>
          ${champ({ id: "medecin-specialite-autre", libelle: t("medecins.specialiteAutre"), valeur: m.specialiteAutre })}
        </div>
        ${champ({ id: "medecin-telephone", libelle: t("medecins.telephone"), valeur: m.telephone, type: "tel", autocomplete: "tel", inputmode: "tel" })}
        ${champ({ id: "medecin-adresse", libelle: t("medecins.adresse"), valeur: m.adresse, multiligne: true })}
        ${champ({ id: "medecin-notes", libelle: t("medecins.notes"), valeur: m.notes, multiligne: true, aide: t("medecins.notesAide") })}

        <div class="boutons-ligne">
          <a class="bouton secondaire" href="#/sante/medecins">${echapper(t("commun.annuler"))}</a>
          <button type="submit" class="bouton">${echapper(t("commun.enregistrer"))}</button>
        </div>
      </form>`;

    // Afficher le champ « Autre spécialité » seulement si « Autre » est choisi
    const choixSpecialite = zone.querySelector("#medecin-specialite");
    const zoneAutre = zone.querySelector("#zone-specialite-autre");
    choixSpecialite.addEventListener("change", () => { zoneAutre.hidden = choixSpecialite.value !== "autre"; });

    // Enregistrement
    zone.querySelector("#formulaire-medecin").addEventListener("submit", async (e) => {
      e.preventDefault();
      const valeur = (champId) => zone.querySelector(`#${champId}`).value.trim();
      const nouvelle = {
        ...m,
        nom: valeur("medecin-nom"),
        specialite: choixSpecialite.value,
        specialiteAutre: choixSpecialite.value === "autre" ? valeur("medecin-specialite-autre") : "",
        telephone: valeur("medecin-telephone"),
        adresse: valeur("medecin-adresse"),
        notes: valeur("medecin-notes"),
      };

      // Vérifications
      const erreurs = [];
      if (!nouvelle.nom) erreurs.push(["medecin-nom", t("medecins.erreurNom")]);
      if (nouvelle.telephone && !FORMAT_TELEPHONE.test(nouvelle.telephone)) erreurs.push(["medecin-telephone", t("medecins.erreurTelephone")]);
      ["medecin-nom", "medecin-telephone"].forEach((champId) =>
        marquerErreur(zone, champId, erreurs.find(([c]) => c === champId)?.[1]));

      const resume = zone.querySelector("#resume-erreurs");
      if (erreurs.length) {
        // Résumé des erreurs en haut, avec un lien vers chaque champ
        resume.innerHTML = `<p><strong>${echapper(t("commun.erreursTitre", { n: erreurs.length }))}</strong></p>
          <ul>${erreurs.map(([c, msg]) => `<li><a href="#${c}" data-champ="${c}">${echapper(msg)}</a></li>`).join("")}</ul>`;
        resume.hidden = false;
        resume.querySelectorAll("[data-champ]").forEach((lien) => lien.addEventListener("click", (ev) => {
          ev.preventDefault(); // le # sert à la navigation : on place juste le focus
          zone.querySelector(`#${lien.dataset.champ}`).focus();
        }));
        zone.querySelector(`#${erreurs[0][0]}`).focus();
        return;
      }
      resume.hidden = true;

      await enregistrerMedecin(nouvelle);
      annoncer(t("medecins.enregistre", { nom: nouvelle.nom }));
      naviguer("/sante/medecins");
    });
  },
};
