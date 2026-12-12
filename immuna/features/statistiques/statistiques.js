/* =====================================================================
   MES STATISTIQUES – mes courbes sur 7, 30 ou 90 jours
   Adresse : #/suivi/stats

   Pour chaque question de la saisie du jour, une courbe simple.
   Accessibilité : chaque courbe a un résumé en texte, et un bouton
   « Voir les chiffres » ouvre un tableau (lu par les lecteurs d'écran).
   Aucune interprétation médicale : on montre, on n'explique pas.
   ===================================================================== */

import { t, traduireContenu, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { rafraichir } from "../../core/router.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enteteEcran } from "../../components/elements.js";
import { choixUnique } from "../../components/formulaire.js";
import { QUESTIONS, cleJour, dateDepuisCle, listerJours } from "../journal/stockage-journal.js";

const PERIODES = ["7", "30", "90"];
let periode = "30"; // gardée tant que l'application est ouverte

/** Les clés des N derniers jours, du plus ancien au plus récent */
function derniersJours(n) {
  const jours = [];
  for (let i = n - 1; i >= 0; i -= 1) {
    const d = new Date();
    d.setHours(12, 0, 0, 0);
    d.setDate(d.getDate() - i);
    jours.push(cleJour(d));
  }
  return jours;
}

/** Dessine une courbe en SVG (décorative : le texte et le tableau donnent les mêmes informations) */
function courbe(jours, valeurs, max, echelle) {
  const L = 320, H = 150, G = 34, D = 8, HAUT = 10, BAS = 22;
  const x = (i) => G + (jours.length === 1 ? 0 : (i * (L - G - D)) / (jours.length - 1));
  const y = (v) => HAUT + ((max - v) * (H - HAUT - BAS)) / max;
  // Lignes de repère + émoji de chaque niveau
  const reperes = echelle.map((o) => {
    const v = Number(o.valeur);
    return `<line x1="${G}" x2="${L - D}" y1="${y(v)}" y2="${y(v)}" class="courbe-repere"/>
      <text x="2" y="${y(v) + 5}" class="courbe-emoji">${o.emoji}</text>`;
  }).join("");
  // Morceaux de courbe (on ne relie pas les jours sans saisie)
  let morceaux = [], morceau = [];
  valeurs.forEach((v, i) => {
    if (v === null) { if (morceau.length) morceaux.push(morceau); morceau = []; }
    else morceau.push(`${x(i).toFixed(1)},${y(v).toFixed(1)}`);
  });
  if (morceau.length) morceaux.push(morceau);
  const lignes = morceaux.filter((m) => m.length > 1).map((m) => `<polyline points="${m.join(" ")}" class="courbe-ligne"/>`).join("");
  const points = valeurs.map((v, i) => (v === null ? "" : `<circle cx="${x(i).toFixed(1)}" cy="${y(v).toFixed(1)}" r="${jours.length > 31 ? 2.5 : 4}" class="courbe-point"/>`)).join("");
  // Dates au début et à la fin
  const dateCourte = (cle) => formaterDate(dateDepuisCle(cle), { day: "numeric", month: "short" });
  const axe = `<text x="${G}" y="${H - 4}" class="courbe-date">${echapper(dateCourte(jours[0]))}</text>
    <text x="${L - D}" y="${H - 4}" class="courbe-date" text-anchor="end">${echapper(dateCourte(jours[jours.length - 1]))}</text>`;
  return `<svg viewBox="0 0 ${L} ${H}" class="courbe" aria-hidden="true" focusable="false">${reperes}${lignes}${points}${axe}</svg>`;
}

/** Bloc d'une question : titre, résumé, courbe, tableau */
function blocQuestion(q, jours, parJour, donnees) {
  const echelle = donnees.echelles[q];
  const max = Number(echelle[echelle.length - 1].valeur);
  const valeurs = jours.map((j) => (parJour[j]?.[q] !== undefined && parJour[j][q] !== "" ? Number(parJour[j][q]) : null));
  const remplies = valeurs.filter((v) => v !== null);
  const libelle = (v) => traduireContenu(echelle.find((o) => Number(o.valeur) === v)?.texte);
  const titre = t(`saisie.q.${q}`);

  if (!remplies.length) {
    return `<section class="carte" aria-labelledby="stat-${q}">
      <h2 class="carte-titre" id="stat-${q}">${echapper(titre)}</h2>
      <p class="texte-secondaire">${echapper(t("stats.pasDeDonnees"))}</p></section>`;
  }
  const moyenne = remplies.reduce((a, b) => a + b, 0) / remplies.length;
  const resume = t("stats.resume", { n: remplies.length, moyenne: libelle(Math.round(moyenne)) });

  return `
    <section class="carte" aria-labelledby="stat-${q}">
      <h2 class="carte-titre" id="stat-${q}">${echapper(titre)}</h2>
      <p>${echapper(resume)}</p>
      ${courbe(jours, valeurs, max, echelle)}
      <details class="details-chiffres">
        <summary>${echapper(t("stats.voirChiffres"))}<span class="visuellement-cache"> – ${echapper(titre)}</span></summary>
        <table class="tableau">
          <caption class="visuellement-cache">${echapper(titre)}</caption>
          <thead><tr><th scope="col">${echapper(t("stats.date"))}</th><th scope="col">${echapper(t("stats.reponse"))}</th></tr></thead>
          <tbody>
            ${jours.map((j, i) => (valeurs[i] === null ? "" : `<tr><td>${echapper(formaterDate(dateDepuisCle(j), { weekday: "short", day: "numeric", month: "short" }))}</td><td>${echapper(libelle(valeurs[i]))}</td></tr>`)).reverse().join("")}
          </tbody>
        </table>
      </details>
    </section>`;
}

export default {
  onglet: "suivi",
  titre: () => t("stats.titre"),

  async afficher(zone) {
    const [saisies, donnees] = await Promise.all([listerJours(), chargerDonnees("suivi")]);
    const jours = derniersJours(Number(periode));
    const parJour = Object.fromEntries(saisies.map((s) => [s.date, s]));
    const dansPeriode = jours.map((j) => parJour[j]).filter(Boolean);

    // Ressentis les plus fréquents
    const compte = {};
    dansPeriode.forEach((s) => (s.symptomes ?? []).forEach((id) => { compte[id] = (compte[id] ?? 0) + 1; }));
    const frequents = Object.entries(compte).sort((a, b) => b[1] - a[1]).slice(0, 5)
      .map(([id, n]) => ({ n, texte: traduireContenu(donnees.symptomes.find((x) => x.id === id)?.texte) || id }));
    const joursPoussee = dansPeriode.filter((s) => s.poussee).length;

    zone.innerHTML = `
      ${enteteEcran(t("stats.titre"), "/suivi")}
      <p>${echapper(t("stats.intro"))}</p>
      ${choixUnique({
        nom: "periode",
        legende: t("stats.periode"),
        valeur: periode,
        options: PERIODES.map((p) => ({ valeur: p, texte: t("stats.jours", { n: p }) })),
      })}

      ${!dansPeriode.length ? `
        <div class="carte douce"><p>${echapper(t("stats.vide"))}</p>
          <a class="bouton" href="#/suivi/saisie">${echapper(t("journal.noterAujourdhui"))}</a></div>` : `
        <section class="carte douce" aria-labelledby="stat-bilan">
          <h2 class="carte-titre" id="stat-bilan">${echapper(t("stats.bilan"))}</h2>
          <ul class="liste-simple">
            <li><span aria-hidden="true">📖 </span>${echapper(t("stats.joursNotes", { n: dansPeriode.length, total: jours.length }))}</li>
            <li><span aria-hidden="true">🌧️ </span>${echapper(t("stats.joursPoussee", { n: joursPoussee }))}</li>
          </ul>
        </section>
        ${QUESTIONS.map((q) => blocQuestion(q, jours, parJour, donnees)).join("")}
        <section class="carte" aria-labelledby="stat-ressentis">
          <h2 class="carte-titre" id="stat-ressentis">${echapper(t("stats.ressentis"))}</h2>
          ${frequents.length
            ? `<ul>${frequents.map((f) => `<li>${echapper(f.texte)}${echapper(t("commun.deuxPoints"))}${echapper(t("stats.foisJours", { n: f.n }))}</li>`).join("")}</ul>`
            : `<p class="texte-secondaire">${echapper(t("stats.aucunRessenti"))}</p>`}
        </section>
        <p class="petit texte-secondaire">${echapper(t("stats.medecin"))}</p>
        <a class="bouton secondaire" href="#/sante/rapport">${echapper(t("sante.rapport"))}</a>`}`;

    zone.querySelectorAll('input[name="periode"]').forEach((r) => r.addEventListener("change", async () => {
      periode = r.value;
      await rafraichir(); // garde le focus sur le bouton choisi
    }));
  },
};
