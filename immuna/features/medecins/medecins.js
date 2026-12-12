/* =====================================================================
   MES MÉDECINS ET SOIGNANTS – la liste
   Adresse : #/sante/medecins
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran, boutonAppel } from "../../components/elements.js";
import { confirmer } from "../../components/dialogue.js";
import { listerMedecins, supprimerMedecin } from "./stockage-medecins.js";

/** Nom lisible de la spécialité d'une fiche */
export function nomSpecialite(fiche, specialites) {
  if (fiche.specialite === "autre") return fiche.specialiteAutre || traduireContenu(specialites.find((s) => s.id === "autre")?.nom);
  const s = specialites.find((x) => x.id === fiche.specialite);
  return s ? traduireContenu(s.nom) : "";
}

function carteMedecin(m, specialites) {
  const specialite = nomSpecialite(m, specialites);
  return `
    <li class="carte">
      <h2 class="carte-titre">${echapper(m.nom)}</h2>
      ${specialite ? `<p class="texte-secondaire">${echapper(specialite)}</p>` : ""}
      ${m.telephone ? `<p><span aria-hidden="true">📞 </span>${echapper(m.telephone)}</p>` : ""}
      ${m.adresse ? `<p><span aria-hidden="true">📍 </span>${echapper(m.adresse)}</p>` : ""}
      ${m.notes ? `<p class="petit">${echapper(m.notes)}</p>` : ""}
      ${m.telephone ? boutonAppel(m.telephone, m.nom, "bouton secondaire") : ""}
      <div class="boutons-ligne">
        <a class="bouton secondaire" href="#/sante/medecins/modifier/${encodeURIComponent(m.id)}">
          ${echapper(t("commun.modifier"))}<span class="visuellement-cache"> ${echapper(m.nom)}</span></a>
        <button type="button" class="bouton secondaire bouton-danger" data-supprimer="${echapper(m.id)}" data-nom="${echapper(m.nom)}">
          ${echapper(t("commun.supprimer"))}<span class="visuellement-cache"> ${echapper(m.nom)}</span></button>
      </div>
    </li>`;
}

export default {
  onglet: "sante",
  titre: () => t("medecins.titre"),

  async afficher(zone) {
    const [medecins, donnees] = await Promise.all([
      listerMedecins(),
      chargerDonnees("medecins").catch(() => ({ specialites: [] })),
    ]);

    zone.innerHTML = `
      ${enteteEcran(t("medecins.titre"), "/sante")}
      <p class="texte-secondaire petit"><span aria-hidden="true">🔒 </span>${echapper(t("medecins.prive"))}</p>

      <a class="bouton" href="#/sante/medecins/nouveau" id="bouton-ajouter-medecin">
        <span class="emoji" aria-hidden="true">➕</span> ${echapper(t("medecins.ajouter"))}
      </a>

      ${medecins.length
        ? `<p class="petit texte-secondaire" style="margin-top:16px">${echapper(t("medecins.nombre", { n: medecins.length }))}</p>
           <ul class="liste-simple">${medecins.map((m) => carteMedecin(m, donnees.specialites)).join("")}</ul>`
        : `<div class="carte douce" style="margin-top:16px"><p>${echapper(t("medecins.vide"))}</p></div>`}

      <a class="bouton discret" href="#/sante/trouver-medecin">${echapper(t("trouverMedecin.titre"))}</a>`;

    // Suppression, avec confirmation
    zone.querySelectorAll("[data-supprimer]").forEach((bouton) => {
      bouton.addEventListener("click", async () => {
        const nom = bouton.dataset.nom;
        const ok = await confirmer({
          titre: t("medecins.supprimerTitre"),
          message: t("medecins.supprimerMessage", { nom }),
          oui: t("commun.supprimer"),
        });
        if (!ok) return;
        await supprimerMedecin(bouton.dataset.supprimer);
        annoncer(t("medecins.supprime", { nom }));
        await rafraichir();
        document.getElementById("bouton-ajouter-medecin")?.focus();
      });
    });
  },
};
