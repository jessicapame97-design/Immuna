/* =====================================================================
   MES RENDEZ-VOUS – liste
   Adresse : #/sante/rendez-vous
   ===================================================================== */

import { t, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { enteteEcran } from "../../components/elements.js";
import { confirmer } from "../../components/dialogue.js";
import { telechargerRendezVous } from "../rappels/agenda.js";
import { listerMedecins } from "../medecins/stockage-medecins.js";
import { cleJour, dateDepuisCle } from "../journal/stockage-journal.js";
import { listerRendezVous, supprimerRendezVous } from "./stockage-rendez-vous.js";

/** Nom de la personne vue au rendez-vous */
export function nomAvec(rdv, medecins) {
  return medecins.find((m) => m.id === rdv.avec)?.nom || rdv.avecAutre || "";
}

function carteRdv(r, medecins, passe) {
  const date = formaterDate(dateDepuisCle(r.date), { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  const avec = nomAvec(r, medecins);
  const titre = [date, r.heure].filter(Boolean).join(t("rdv.a"));
  return `
    <li class="carte">
      <h3 class="carte-titre">${echapper(titre)}</h3>
      ${avec ? `<p><span aria-hidden="true">👩‍⚕️ </span>${echapper(avec)}</p>` : ""}
      ${r.motif ? `<p>${echapper(r.motif)}</p>` : ""}
      ${r.lieu ? `<p class="petit"><span aria-hidden="true">📍 </span>${echapper(r.lieu)}</p>` : ""}
      ${r.notes ? `<p class="petit"><span aria-hidden="true">📝 </span>${echapper(r.notes)}</p>` : ""}
      ${passe ? "" : `<button type="button" class="bouton secondaire" data-agenda="${echapper(r.id)}"><span aria-hidden="true">📅</span> ${echapper(t("rdv.agenda"))}<span class="visuellement-cache"> – ${echapper(titre)}</span></button>`}
      <div class="boutons-ligne">
        <a class="bouton secondaire" href="#/sante/rendez-vous/modifier/${encodeURIComponent(r.id)}">${echapper(t("commun.modifier"))}<span class="visuellement-cache"> – ${echapper(titre)}</span></a>
        <button type="button" class="bouton secondaire bouton-danger" data-supprimer="${echapper(r.id)}" data-titre="${echapper(titre)}">${echapper(t("commun.supprimer"))}<span class="visuellement-cache"> – ${echapper(titre)}</span></button>
      </div>
    </li>`;
}

export default {
  onglet: "sante",
  titre: () => t("rdv.titre"),

  async afficher(zone) {
    const [liste, medecins] = await Promise.all([listerRendezVous(), listerMedecins()]);
    const aujourdhui = cleJour();
    const avenir = liste.filter((r) => r.date >= aujourdhui);
    const passes = liste.filter((r) => r.date < aujourdhui).reverse();

    zone.innerHTML = `
      ${enteteEcran(t("rdv.titre"), "/sante")}
      <a class="bouton" href="#/sante/rendez-vous/nouveau" id="bouton-ajouter-rdv"><span class="emoji" aria-hidden="true">➕</span> ${echapper(t("rdv.ajouter"))}</a>
      <a class="bouton secondaire" href="#/sante/questions"><span class="emoji" aria-hidden="true">❓</span> ${echapper(t("sante.questions"))}</a>
      <h2>${echapper(t("rdv.aVenir"))}</h2>
      ${avenir.length ? `<ul class="liste-simple">${avenir.map((r) => carteRdv(r, medecins, false)).join("")}</ul>`
        : `<p class="texte-secondaire">${echapper(t("rdv.aucunAVenir"))}</p>`}
      ${passes.length ? `
        <details class="carte">
          <summary class="menu-titre" style="min-height:48px;display:flex;align-items:center;cursor:pointer">${echapper(t("rdv.passes", { n: passes.length }))}</summary>
          <ul class="liste-simple" style="margin-top:12px">${passes.map((r) => carteRdv(r, medecins, true)).join("")}</ul>
        </details>` : ""}`;

    zone.querySelectorAll("[data-agenda]").forEach((b) => b.addEventListener("click", () => {
      const r = liste.find((x) => x.id === b.dataset.agenda);
      telechargerRendezVous({ date: r.date, heure: r.heure, titre: [t("rdv.notifTitre"), nomAvec(r, medecins)].filter(Boolean).join(" – "), lieu: r.lieu, description: r.motif });
    }));
    zone.querySelectorAll("[data-supprimer]").forEach((b) => b.addEventListener("click", async () => {
      const titre = b.dataset.titre;
      const ok = await confirmer({ titre: t("rdv.supprimerTitre"), message: t("rdv.supprimerMessage", { date: titre }), oui: t("commun.supprimer") });
      if (!ok) return;
      await supprimerRendezVous(b.dataset.supprimer);
      annoncer(t("rdv.supprime"));
      await rafraichir();
      document.getElementById("bouton-ajouter-rdv")?.focus();
    }));
  },
};
