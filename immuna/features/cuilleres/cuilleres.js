/* =====================================================================
   MON ÉNERGIE – la théorie des cuillères
   Adresse : #/suivi/energie

   Idée : chaque matin, on a un nombre de « cuillères » d'énergie.
   Chaque activité en coûte. Quand il n'y en a plus, il faut se reposer.
   - je règle mon nombre de cuillères du jour ;
   - je touche les activités faites (ou prévues) : elles sont retirées ;
   - j'ajoute mes propres activités, avec leur coût.
   Rangé dans le tiroir « energie » (une fiche par jour) et, pour mes
   activités perso, dans « perso » (clé « activitesPerso »).
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { chargerDonnees } from "../../core/donnees.js";
import { lire, ecrire } from "../../core/db.js";
import { reglage, modifierReglage } from "../../core/reglages.js";
import { enteteEcran } from "../../components/elements.js";
import { cleJour } from "../journal/stockage-journal.js";

const MIN = 1, MAX = 30;

async function lireJourEnergie(cle) {
  return (await lire("energie", cle)) ?? { date: cle, budget: reglage("cuilleresParDefaut") || 12, activites: [] };
}
const enregistrerJourEnergie = (j) => ecrire("energie", j.date, { ...j, modifieLe: new Date().toISOString() });
const lireActivitesPerso = async () => (await lire("perso", "activitesPerso")) ?? [];

/** Rangée de cuillères : pleines (restantes) et vides (utilisées) */
function rangeeCuilleres(budget, utilisees) {
  const pleines = Math.max(budget - utilisees, 0);
  return `<div class="cuilleres" aria-hidden="true">
    ${Array.from({ length: budget }, (_, i) => `<span class="cuillere ${i < pleines ? "pleine" : "vide"}">🥄</span>`).join("")}
  </div>`;
}

export default {
  onglet: "suivi",
  titre: () => t("cuilleres.titre"),

  async afficher(zone) {
    const cle = cleJour();
    const [jour, donnees, perso] = await Promise.all([lireJourEnergie(cle), chargerDonnees("suivi"), lireActivitesPerso()]);
    const utilisees = jour.activites.reduce((total, a) => total + a.cout, 0);
    const restantes = jour.budget - utilisees;
    const activites = [
      ...donnees.activites.map((a) => ({ emoji: a.emoji, nom: traduireContenu(a.texte), cout: a.cout })),
      ...perso.map((a) => ({ emoji: "💜", nom: a.nom, cout: a.cout, perso: true })),
    ];

    zone.innerHTML = `
      ${enteteEcran(t("cuilleres.titre"), "/suivi")}
      <details class="carte douce">
        <summary class="menu-titre" style="min-height:48px;display:flex;align-items:center;cursor:pointer">${echapper(t("cuilleres.cestQuoi"))}</summary>
        <p style="margin-top:8px">${echapper(t("cuilleres.explication"))}</p>
      </details>

      <section class="carte" aria-labelledby="titre-budget">
        <h2 class="carte-titre" id="titre-budget">${echapper(t("cuilleres.aujourdhui"))}</h2>
        <p class="cuilleres-restantes" id="cuilleres-restantes">${echapper(restantes >= 0
          ? t("cuilleres.restantes", { n: restantes, total: jour.budget })
          : t("cuilleres.depassement", { n: -restantes }))}</p>
        ${rangeeCuilleres(jour.budget, utilisees)}
        ${restantes <= 2 ? `<p class="message-ok">${echapper(restantes < 0 ? t("cuilleres.doux") : t("cuilleres.presqueVide"))}</p>` : ""}

        <div class="reglage-nombre" role="group" aria-labelledby="libelle-budget">
          <span id="libelle-budget" class="libelle">${echapper(t("cuilleres.budget"))}</span>
          <button type="button" class="bouton secondaire" id="budget-moins" ${jour.budget <= MIN ? "disabled" : ""}>
            <span aria-hidden="true">−</span><span class="visuellement-cache">${echapper(t("cuilleres.moins"))}</span></button>
          <output id="budget-valeur" aria-live="polite">${jour.budget}</output>
          <button type="button" class="bouton secondaire" id="budget-plus" ${jour.budget >= MAX ? "disabled" : ""}>
            <span aria-hidden="true">+</span><span class="visuellement-cache">${echapper(t("cuilleres.plus"))}</span></button>
        </div>
      </section>

      <h2>${echapper(t("cuilleres.activites"))}</h2>
      <p class="aide">${echapper(t("cuilleres.activitesAide"))}</p>
      <ul class="liste-activites">
        ${activites.map((a, i) => `
          <li><button type="button" class="bouton secondaire activite" data-activite="${i}">
            <span aria-hidden="true">${a.emoji}</span>
            <span class="activite-nom">${echapper(a.nom)}</span>
            <span class="activite-cout">${echapper(t("cuilleres.cout", { n: a.cout }))}</span>
          </button></li>`).join("")}
      </ul>

      <h2>${echapper(t("cuilleres.faites"))}</h2>
      ${jour.activites.length ? `
        <ul class="liste-aides carte">
          ${jour.activites.map((a, i) => `
            <li><span class="texte-aide">${echapper(a.nom)} (${echapper(t("cuilleres.cout", { n: a.cout }))})</span>
              <button type="button" class="bouton secondaire" data-annuler="${i}">${echapper(t("cuilleres.annuler"))}<span class="visuellement-cache"> : ${echapper(a.nom)}</span></button></li>`).join("")}
        </ul>` : `<p class="texte-secondaire">${echapper(t("cuilleres.aucune"))}</p>`}

      <h2>${echapper(t("cuilleres.mesActivites"))}</h2>
      <form id="formulaire-activite" novalidate>
        <div class="champ">
          <label for="activite-nom">${echapper(t("cuilleres.nouvelleNom"))}</label>
          <input type="text" id="activite-nom" maxlength="60" autocomplete="off" aria-describedby="activite-nom-erreur">
          <span class="erreur" id="activite-nom-erreur" hidden></span>
        </div>
        <div class="champ">
          <label for="activite-cout">${echapper(t("cuilleres.nouvelleCout"))}</label>
          <select id="activite-cout">
            ${[1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${n === 2 ? "selected" : ""}>${n}</option>`).join("")}
          </select>
        </div>
        <button type="submit" class="bouton secondaire">${echapper(t("cuilleres.ajouterActivite"))}</button>
      </form>
      ${perso.length ? `
        <ul class="liste-aides" style="margin-top:12px">
          ${perso.map((a, i) => `<li><span class="texte-aide">${echapper(a.nom)} (${echapper(t("cuilleres.cout", { n: a.cout }))})</span>
            <button type="button" class="bouton secondaire bouton-danger" data-supprimer-activite="${i}">${echapper(t("aides.retirer"))}<span class="visuellement-cache"> : ${echapper(a.nom)}</span></button></li>`).join("")}
        </ul>` : ""}`;

    const sauver = async (nouveauJour, message, idFocus) => {
      await enregistrerJourEnergie(nouveauJour);
      annoncer(message);
      await rafraichir();
      if (idFocus) document.getElementById(idFocus)?.focus();
    };
    const resteApres = (j) => j.budget - j.activites.reduce((s, a) => s + a.cout, 0);

    // Régler le nombre de cuillères (il devient aussi le nombre par défaut)
    const changerBudget = async (delta, id) => {
      const budget = Math.min(MAX, Math.max(MIN, jour.budget + delta));
      await modifierReglage("cuilleresParDefaut", budget);
      const j = { ...jour, budget };
      await sauver(j, t("cuilleres.restantes", { n: resteApres(j), total: budget }), budget <= MIN || budget >= MAX ? "budget-valeur" : id);
    };
    zone.querySelector("#budget-moins").addEventListener("click", () => changerBudget(-1, "budget-moins"));
    zone.querySelector("#budget-plus").addEventListener("click", () => changerBudget(1, "budget-plus"));

    // Faire une activité
    zone.querySelectorAll("[data-activite]").forEach((b) => b.addEventListener("click", async () => {
      const a = activites[Number(b.dataset.activite)];
      const j = { ...jour, activites: [...jour.activites, { nom: a.nom, cout: a.cout }] };
      const reste = resteApres(j);
      await sauver(j, reste >= 0 ? t("cuilleres.restantes", { n: reste, total: j.budget }) : t("cuilleres.depassement", { n: -reste }), `${b.id || ""}`);
      document.querySelector(`[data-activite="${b.dataset.activite}"]`)?.focus();
    }));

    // Annuler une activité
    zone.querySelectorAll("[data-annuler]").forEach((b) => b.addEventListener("click", async () => {
      const j = { ...jour, activites: jour.activites.filter((_, i) => i !== Number(b.dataset.annuler)) };
      await sauver(j, t("cuilleres.restantes", { n: resteApres(j), total: j.budget }), "cuilleres-restantes");
    }));

    // Mes activités perso
    zone.querySelector("#formulaire-activite").addEventListener("submit", async (e) => {
      e.preventDefault();
      const nom = zone.querySelector("#activite-nom").value.trim();
      const erreur = zone.querySelector("#activite-nom-erreur");
      if (!nom) {
        zone.querySelector("#activite-nom").setAttribute("aria-invalid", "true");
        erreur.innerHTML = `<span aria-hidden="true">⚠️ </span>${echapper(t("cuilleres.erreurNom"))}`;
        erreur.hidden = false;
        zone.querySelector("#activite-nom").focus();
        return;
      }
      await ecrire("perso", "activitesPerso", [...perso, { nom, cout: Number(zone.querySelector("#activite-cout").value) }]);
      annoncer(t("aides.ajoutee", { texte: nom }));
      await rafraichir();
      document.getElementById("activite-nom")?.focus();
    });
    zone.querySelectorAll("[data-supprimer-activite]").forEach((b) => b.addEventListener("click", async () => {
      const i = Number(b.dataset.supprimerActivite);
      await ecrire("perso", "activitesPerso", perso.filter((_, k) => k !== i));
      annoncer(t("aides.retiree", { texte: perso[i].nom }));
      await rafraichir();
      document.getElementById("activite-nom")?.focus();
    }));
  },
};
