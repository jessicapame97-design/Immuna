/* =====================================================================
   MON JOURNAL – mes journées, une par une
   Adresse : #/suivi/journal

   - bouton pour noter (ou modifier) la journée d'aujourd'hui ;
   - possibilité de noter un jour passé (oubli) ;
   - liste des saisies, de la plus récente à la plus ancienne,
     rangées par mois ; chaque saisie peut être modifiée ou supprimée.
   ===================================================================== */

import { t, traduireContenu, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { naviguer, rafraichir } from "../../core/router.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran } from "../../components/elements.js";
import { confirmer } from "../../components/dialogue.js";
import {
  QUESTIONS, cleJour, cleValide, dateDepuisCle, listerJours, supprimerJour, prendreMessage,
} from "./stockage-journal.js";

/* Nombre de journées affichées ; le bouton « Voir plus » en ajoute */
const PAR_PAGE = 30;
let nombreAffiche = PAR_PAGE;

/** Les réponses d'une journée, en petites étiquettes lisibles */
function resumeJour(s, donnees) {
  const etiquettes = [];
  QUESTIONS.forEach((q) => {
    if (s[q] === undefined || s[q] === "") return;
    const option = donnees.echelles[q].find((o) => o.valeur === s[q]);
    if (option) etiquettes.push(`<li><span aria-hidden="true">${option.emoji} </span>${echapper(t(`saisie.court.${q}`))}${echapper(t("commun.deuxPoints"))}${echapper(traduireContenu(option.texte))}</li>`);
  });
  return etiquettes.length ? `<ul class="resume-jour">${etiquettes.join("")}</ul>` : "";
}

function carteJour(s, donnees) {
  const date = formaterDate(dateDepuisCle(s.date), { weekday: "long", day: "numeric", month: "long" });
  const symptomes = (s.symptomes ?? [])
    .map((id) => donnees.symptomes.find((x) => x.id === id))
    .filter(Boolean)
    .map((x) => traduireContenu(x.texte));
  return `
    <li class="carte">
      <h3 class="carte-titre">${echapper(date)}${s.date === cleJour() ? ` <span class="texte-secondaire petit">(${echapper(t("journal.aujourdhui"))})</span>` : ""}</h3>
      ${s.poussee ? `<p class="badge-poussee"><span aria-hidden="true">🌧️ </span>${echapper(t("journal.enPoussee"))}</p>` : ""}
      ${resumeJour(s, donnees)}
      ${symptomes.length ? `<p class="petit"><strong>${echapper(t("journal.symptomes"))}</strong>${echapper(t("commun.deuxPoints"))}${echapper(symptomes.join(", "))}</p>` : ""}
      ${s.note ? `<p class="petit"><span aria-hidden="true">📝 </span>${echapper(s.note)}</p>` : ""}
      <div class="boutons-ligne">
        <a class="bouton secondaire" href="#/suivi/saisie/${s.date}">
          ${echapper(t("commun.modifier"))}<span class="visuellement-cache"> – ${echapper(date)}</span></a>
        <button type="button" class="bouton secondaire bouton-danger" data-supprimer="${s.date}" data-date="${echapper(date)}">
          ${echapper(t("commun.supprimer"))}<span class="visuellement-cache"> – ${echapper(date)}</span></button>
      </div>
    </li>`;
}

/** Range les saisies par mois : [["décembre 2026", [...]], ...] */
function parMois(saisies) {
  const groupes = new Map();
  saisies.forEach((s) => {
    const mois = formaterDate(dateDepuisCle(s.date), { month: "long", year: "numeric" });
    if (!groupes.has(mois)) groupes.set(mois, []);
    groupes.get(mois).push(s);
  });
  return [...groupes.entries()];
}

export default {
  onglet: "suivi",
  titre: () => t("journal.titre"),

  async afficher(zone) {
    const [saisies, donnees] = await Promise.all([listerJours(), chargerDonnees("suivi")]);
    const message = prendreMessage();
    const dejaAujourdhui = saisies.some((s) => s.date === cleJour());
    const visibles = saisies.slice(0, nombreAffiche);

    zone.innerHTML = `
      ${enteteEcran(t("journal.titre"), "/suivi")}
      ${message ? `<p class="message-ok"><span aria-hidden="true">✓ </span>${echapper(message)}</p>` : ""}

      <a class="bouton" href="#/suivi/saisie" id="bouton-noter">
        <span class="emoji" aria-hidden="true">${dejaAujourdhui ? "✏️" : "😊"}</span>
        ${echapper(dejaAujourdhui ? t("journal.modifierAujourdhui") : t("journal.noterAujourdhui"))}
      </a>

      <details class="carte" style="margin-top:16px">
        <summary class="menu-titre" style="min-height:48px;display:flex;align-items:center;cursor:pointer">${echapper(t("journal.autreJour"))}</summary>
        <form id="formulaire-autre-jour" novalidate style="margin-top:12px">
          <div class="champ">
            <label for="autre-jour-date">${echapper(t("journal.choisirDate"))}</label>
            <input type="date" id="autre-jour-date" max="${cleJour()}" aria-describedby="autre-jour-erreur">
            <span class="erreur" id="autre-jour-erreur" hidden></span>
          </div>
          <button type="submit" class="bouton secondaire">${echapper(t("journal.ouvrirJour"))}</button>
        </form>
      </details>

      ${saisies.length ? `
        <p class="petit texte-secondaire">${echapper(t("journal.nombre", { n: saisies.length }))}</p>
        ${parMois(visibles).map(([mois, liste]) => `
          <h2 class="mois-titre">${echapper(mois)}</h2>
          <ul class="liste-simple">${liste.map((s) => carteJour(s, donnees)).join("")}</ul>`).join("")}
        ${saisies.length > visibles.length
          ? `<button type="button" class="bouton secondaire" id="bouton-voir-plus">${echapper(t("journal.voirPlus"))}</button>`
          : ""}`
      : `<div class="carte douce" style="margin-top:16px"><p>${echapper(t("journal.vide"))}</p></div>`}`;

    // Noter un jour passé
    zone.querySelector("#formulaire-autre-jour").addEventListener("submit", (e) => {
      e.preventDefault();
      const champ = zone.querySelector("#autre-jour-date");
      const erreur = zone.querySelector("#autre-jour-erreur");
      if (!cleValide(champ.value)) {
        champ.setAttribute("aria-invalid", "true");
        erreur.innerHTML = `<span aria-hidden="true">⚠️ </span>${echapper(t("journal.erreurDate"))}`;
        erreur.hidden = false;
        champ.focus();
        return;
      }
      naviguer(`/suivi/saisie/${champ.value}`);
    });

    // Voir plus de journées
    zone.querySelector("#bouton-voir-plus")?.addEventListener("click", async () => {
      const premierNouveau = nombreAffiche;
      nombreAffiche += PAR_PAGE;
      await rafraichir();
      // On place le focus sur la première journée ajoutée
      const cartes = document.querySelectorAll("#contenu .liste-simple > li");
      const cible = cartes[premierNouveau]?.querySelector("h3");
      if (cible) { cible.setAttribute("tabindex", "-1"); cible.focus(); }
    });

    // Suppression, avec confirmation
    zone.querySelectorAll("[data-supprimer]").forEach((bouton) => {
      bouton.addEventListener("click", async () => {
        const date = bouton.dataset.date;
        const ok = await confirmer({
          titre: t("journal.supprimerTitre"),
          message: t("journal.supprimerMessage", { date }),
          oui: t("commun.supprimer"),
        });
        if (!ok) return;
        await supprimerJour(bouton.dataset.supprimer);
        annoncer(t("journal.supprime", { date }));
        await rafraichir();
        document.getElementById("bouton-noter")?.focus();
      });
    });
  },
};
