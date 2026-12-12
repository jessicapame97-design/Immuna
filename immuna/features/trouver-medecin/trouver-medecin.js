/* =====================================================================
   TROUVER UN MÉDECIN
   ---------------------------------------------------------------------
   - Besoin d'un médecin maintenant (15, médecin de garde 116 117)
   - Liens vers les annuaires officiels
   - Hôpitaux de mon territoire
   - Quel spécialiste pour quoi ?
   Contenus : data/medecins.json
   Adresse : #/sante/trouver-medecin
   ===================================================================== */

import { t, traduireContenu } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { chargerDonnees, territoireChoisi } from "../../core/donnees.js";
import { enteteEcran, boutonAppel } from "../../components/elements.js";

/** Lien externe : s'ouvre dans un nouvel onglet, et on le dit au lecteur d'écran */
function lienExterne(url, texte) {
  return `<a class="lien-externe" href="${echapper(url)}" target="_blank" rel="noopener noreferrer">
    ${echapper(texte)} <span aria-hidden="true">↗</span><span class="visuellement-cache"> (${echapper(t("commun.nouvelOnglet"))})</span></a>`;
}

/** Bloc des hôpitaux du territoire choisi */
function blocHopitaux(donnees, territoire) {
  if (!territoire) {
    return `<p>${echapper(t("trouverMedecin.choisirTerritoire"))}</p>
      <a class="bouton secondaire" href="#/profil/parametres">${echapper(t("trouverMedecin.allerParametres"))}</a>`;
  }
  const liste = donnees.hopitaux?.[territoire.id] || [];
  if (!liste.length) return `<p class="texte-secondaire">${echapper(t("trouverMedecin.aucunHopital"))}</p>`;
  return `<ul class="liste-simple">${liste.map((h) => `
    <li class="carte">
      <h3 class="carte-titre">${echapper(h.nom)}</h3>
      ${h.telephone ? `<p>${echapper(h.telephone)}</p>${boutonAppel(h.telephone, h.nom, "bouton secondaire")}` : ""}
      ${h.site ? `<p>${lienExterne(h.site, t("trouverMedecin.siteWeb"))}</p>` : ""}
      ${!h.telephone && !h.site ? `<p><span class="badge">${echapper(t("trouverMedecin.aCompleter"))}</span></p>` : ""}
    </li>`).join("")}</ul>`;
}

export default {
  onglet: "sante",
  titre: () => t("trouverMedecin.titre"),

  async afficher(zone) {
    const donnees = await chargerDonnees("medecins").catch(() => ({ liens: [], specialites: [], hopitaux: {} }));
    const territoire = await territoireChoisi();
    const specialites = donnees.specialites.filter((s) => traduireContenu(s.role));

    zone.innerHTML = `
      ${enteteEcran(t("trouverMedecin.titre"), "/sante")}

      <section aria-labelledby="titre-maintenant">
        <h2 id="titre-maintenant">${echapper(t("trouverMedecin.maintenant"))}</h2>
        <div class="carte">
          <p><strong>${echapper(t("trouverMedecin.urgenceVitale"))}</strong></p>
          ${boutonAppel("15", "SAMU", "bouton poussee")}
        </div>
        <div class="carte">
          <p><strong>${echapper(t("trouverMedecin.garde"))}</strong></p>
          <p class="petit texte-secondaire">${echapper(t("trouverMedecin.gardeAide"))}</p>
          ${boutonAppel("116 117", t("trouverMedecin.gardeNom"), "bouton secondaire")}
        </div>
        <a class="bouton discret" href="#/urgences">${echapper(t("avertissement.lienUrgences"))}</a>
      </section>

      <section aria-labelledby="titre-annuaires">
        <h2 id="titre-annuaires">${echapper(t("trouverMedecin.annuaires"))}</h2>
        <ul class="liste-simple">${donnees.liens.map((l) => `
          <li class="carte">
            <h3 class="carte-titre">${lienExterne(l.url, traduireContenu(l.nom))}</h3>
            <p>${echapper(traduireContenu(l.description))}</p>
          </li>`).join("")}</ul>
      </section>

      <section aria-labelledby="titre-hopitaux">
        <h2 id="titre-hopitaux">${echapper(territoire
          ? t("trouverMedecin.hopitauxDe", { territoire: traduireContenu(territoire.nom) })
          : t("trouverMedecin.hopitaux"))}</h2>
        ${blocHopitaux(donnees, territoire)}
      </section>

      <section aria-labelledby="titre-specialistes">
        <h2 id="titre-specialistes">${echapper(t("trouverMedecin.specialistes"))}</h2>
        <p>${echapper(t("trouverMedecin.specialistesIntro"))}</p>
        <ul class="menu-liste">${specialites.map((s) => `
          <li><div class="menu-element"><span class="menu-texte">
            <span class="menu-titre">${echapper(traduireContenu(s.nom))}</span>
            <span class="menu-aide">${echapper(traduireContenu(s.role))}</span>
          </span></div></li>`).join("")}</ul>
        <p class="a-valider">${echapper(t("commun.aValider"))}</p>
      </section>

      <a class="bouton" href="#/sante/medecins">
        <span class="emoji" aria-hidden="true">👩‍⚕️</span> ${echapper(t("medecins.titre"))}
      </a>`;
  },
};
