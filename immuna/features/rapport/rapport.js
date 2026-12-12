/* =====================================================================
   RÉSUMÉ POUR LE MÉDECIN (document PDF)
   Adresse : #/sante/rapport

   La personne choisit la période et ce qu'elle veut inclure, voit un
   aperçu, puis crée le PDF. Le PDF est fabriqué SUR le téléphone ;
   c'est la personne qui décide à qui elle l'envoie ou le montre.
   ===================================================================== */

import { t, traduireContenu, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { chargerDonnees } from "../../core/donnees.js";
import { enregistrerFichier } from "../../core/fichiers.js";
import { DocumentPdf } from "../../core/pdf.js";
import { enteteEcran } from "../../components/elements.js";
import { choixUnique, choixMultiple } from "../../components/formulaire.js";
import { QUESTIONS, cleJour, dateDepuisCle, listerJours } from "../journal/stockage-journal.js";
import { mesMaladiesLisibles } from "../maladies/stockage-maladies.js";
import { listerTraitements } from "../traitements/stockage-traitements.js";
import { questionsAPoser } from "../questions/questions.js";

const SECTIONS = ["maladies", "traitements", "suivi", "ressentis", "notes", "questions"];
let choix = { periode: "30", sections: ["maladies", "traitements", "suivi", "ressentis", "questions"] };

/** Rassemble les informations du résumé (servent à l'aperçu ET au PDF) */
async function preparer() {
  const [saisies, donnees, maladies, traitements, questions] = await Promise.all([
    listerJours(), chargerDonnees("suivi"), mesMaladiesLisibles(), listerTraitements(), questionsAPoser(),
  ]);
  const debut = new Date(); debut.setHours(12, 0, 0, 0); debut.setDate(debut.getDate() - Number(choix.periode) + 1);
  const cleDebut = cleJour(debut);
  const periode = saisies.filter((s) => s.date >= cleDebut).reverse();
  const deux = t("commun.deuxPoints");

  const suivi = QUESTIONS.map((q) => {
    const echelle = donnees.echelles[q];
    const valeurs = periode.filter((s) => s[q] !== undefined && s[q] !== "").map((s) => Number(s[q]));
    if (!valeurs.length) return null;
    const lib = (v) => traduireContenu(echelle.find((o) => Number(o.valeur) === v)?.texte);
    const moyenne = Math.round(valeurs.reduce((a, b) => a + b, 0) / valeurs.length);
    return `${t(`saisie.court.${q}`)}${deux}${t("rapport.moyenne", { valeur: lib(moyenne), n: valeurs.length })} ${t("rapport.plage", { min: lib(Math.min(...valeurs)), max: lib(Math.max(...valeurs)) })}`;
  }).filter(Boolean);

  const compte = {};
  periode.forEach((s) => (s.symptomes ?? []).forEach((id) => { compte[id] = (compte[id] ?? 0) + 1; }));
  const ressentis = Object.entries(compte).sort((a, b) => b[1] - a[1])
    .map(([id, n]) => `${traduireContenu(donnees.symptomes.find((x) => x.id === id)?.texte) || id}${deux}${t("stats.foisJours", { n })}`);

  return {
    debut, fin: new Date(),
    joursNotes: periode.length,
    joursPoussee: periode.filter((s) => s.poussee).map((s) => formaterDate(dateDepuisCle(s.date), { day: "numeric", month: "short" })),
    maladies: maladies.map((m) => m.nom),
    traitements: traitements.filter((tr) => tr.actif).map((tr) => [tr.nom, tr.dose, tr.moments.map((m) => t(`traitements.moment.${m}`)).join(", ")].filter(Boolean).join(" – ")),
    suivi, ressentis,
    notes: periode.filter((s) => s.note).map((s) => `${formaterDate(dateDepuisCle(s.date), { day: "numeric", month: "short" })}${deux}${s.note}`),
    questions: questions.map((q) => q.texte),
  };
}

/** Les sections retenues, sous forme [titre, lignes[]] */
function sectionsChoisies(r) {
  const s = [];
  const veut = (x) => choix.sections.includes(x);
  if (veut("maladies")) s.push([t("rapport.sMaladies"), r.maladies.length ? r.maladies : [t("rapport.aucune")]]);
  if (veut("traitements")) s.push([t("rapport.sTraitements"), r.traitements.length ? r.traitements : [t("rapport.aucun")]]);
  if (veut("suivi")) s.push([t("rapport.sSuivi"), [
    t("stats.joursNotes", { n: r.joursNotes, total: choix.periode }),
    r.joursPoussee.length ? `${t("stats.joursPoussee", { n: r.joursPoussee.length })} (${r.joursPoussee.join(", ")})` : t("stats.joursPoussee", { n: 0 }),
    ...r.suivi]]);
  if (veut("ressentis")) s.push([t("stats.ressentis"), r.ressentis.length ? r.ressentis : [t("stats.aucunRessenti")]]);
  if (veut("notes")) s.push([t("rapport.sNotes"), r.notes.length ? r.notes : [t("rapport.aucune")]]);
  if (veut("questions")) s.push([t("rapport.sQuestions"), r.questions.length ? r.questions : [t("rapport.aucune")]]);
  return s;
}

function creerPdf(r) {
  const doc = new DocumentPdf({ piedDePage: t("rapport.pied") });
  const date = (d) => formaterDate(d, { day: "numeric", month: "long", year: "numeric" });
  doc.titre(t("rapport.pdfTitre"));
  doc.paragraphe(t("rapport.periodeTexte", { debut: date(r.debut), fin: date(r.fin) }), { couleur: "0.35 0.32 0.4" });
  doc.paragraphe(t("rapport.avertissement"), { taille: 9, couleur: "0.35 0.32 0.4" });
  sectionsChoisies(r).forEach(([titre, lignes]) => { doc.sousTitre(titre); doc.liste(lignes); });
  return doc.versBlob();
}

export default {
  onglet: "sante",
  titre: () => t("rapport.titre"),

  async afficher(zone) {
    const r = await preparer();
    zone.innerHTML = `
      ${enteteEcran(t("rapport.titre"), "/sante")}
      <p>${echapper(t("rapport.intro"))}</p>
      ${choixUnique({ nom: "rapport-periode", legende: t("stats.periode"), valeur: choix.periode,
        options: ["30", "90"].map((p) => ({ valeur: p, texte: t("stats.jours", { n: p }) })) })}
      ${choixMultiple({ nom: "rapport-section", legende: t("rapport.inclure"), valeurs: choix.sections,
        options: SECTIONS.map((x) => ({ valeur: x, texte: t(`rapport.choix.${x}`) })) })}

      <button type="button" class="bouton" id="bouton-pdf"><span class="emoji" aria-hidden="true">📄</span> ${echapper(t("rapport.creer"))}</button>
      <p class="aide">${echapper(t("rapport.creerAide"))}</p>

      <h2>${echapper(t("rapport.apercu"))}</h2>
      <div class="carte apercu-rapport" id="apercu-rapport">
        ${sectionsChoisies(r).map(([titre, lignes]) => `<h3>${echapper(titre)}</h3><ul>${lignes.map((l) => `<li>${echapper(l)}</li>`).join("")}</ul>`).join("")}
      </div>`;

    const mettreAJour = async () => {
      choix = {
        periode: zone.querySelector('input[name="rapport-periode"]:checked')?.value || "30",
        sections: [...zone.querySelectorAll('input[name="rapport-section"]:checked')].map((c) => c.value),
      };
      const donnees = await preparer();
      zone.querySelector("#apercu-rapport").innerHTML = sectionsChoisies(donnees)
        .map(([titre, lignes]) => `<h3>${echapper(titre)}</h3><ul>${lignes.map((l) => `<li>${echapper(l)}</li>`).join("")}</ul>`).join("")
        || `<p>${echapper(t("rapport.rienChoisi"))}</p>`;
    };
    zone.querySelectorAll('input[name="rapport-periode"], input[name="rapport-section"]').forEach((c) => c.addEventListener("change", mettreAJour));

    zone.querySelector("#bouton-pdf").addEventListener("click", async () => {
      const resultat = await enregistrerFichier({ nom: `immuna-resume-${cleJour()}.pdf`, contenu: creerPdf(await preparer()), titre: t("rapport.pdfTitre") });
      annoncer(resultat === "erreur" ? t("rapport.erreur") : resultat === "annule" ? "" : t("rapport.cree"));
    });
  },
};
