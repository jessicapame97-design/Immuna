/* =====================================================================
   MA CARTE MALADIE INVISIBLE
   Adresses : #/profil/carte            → la carte, à montrer
              #/profil/carte/modifier   → la remplir
   Une carte claire, en grands caractères, à montrer en un geste
   (au travail, à l'école, dans une file d'attente, aux urgences…).
   Rangée dans le tiroir « perso », clé « carte ».
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { naviguer } from "../../core/router.js";
import { lire, ecrire } from "../../core/db.js";
import { enteteEcran, boutonAppel } from "../../components/elements.js";
import { champTexte, choixMultiple, interrupteur, brancherInterrupteur, verifierFormulaire, zoneErreurs } from "../../components/formulaire.js";
import { mesMaladiesLisibles } from "../maladies/stockage-maladies.js";

export const BESOINS = ["asseoir", "toilettes", "boire", "pause", "charges", "soleil", "repeter", "aide"];
const FORMAT_TELEPHONE = /^[0-9+().\s-]{2,20}$/;

export async function lireCarte() {
  return (await lire("perso", "carte")) ?? null;
}

/** HTML de la carte (réutilisé dans le Mode poussée) */
export async function dessinerCarte(carte) {
  const maladies = carte.afficherMaladies ? (await mesMaladiesLisibles()).map((m) => m.nom) : [];
  return `
    <article class="carte-invisible" aria-labelledby="carte-titre">
      <p class="carte-invisible-entete"><span aria-hidden="true">💜 </span>${echapper(t("carte.entete"))}</p>
      <h2 id="carte-titre" class="carte-invisible-titre">${echapper(carte.message || t("carte.messageDefaut"))}</h2>
      ${carte.prenom ? `<p class="carte-invisible-nom">${echapper(carte.prenom)}</p>` : ""}
      ${maladies.length ? `<p><strong>${echapper(t("carte.maladies"))}</strong>${echapper(t("commun.deuxPoints"))}${echapper(maladies.join(", "))}</p>` : ""}
      ${carte.besoins?.length ? `
        <p><strong>${echapper(t("carte.besoinsTitre"))}</strong></p>
        <ul class="carte-invisible-besoins">${carte.besoins.map((b) => `<li>${echapper(t(`carte.besoin.${b}`))}</li>`).join("")}</ul>` : ""}
      ${carte.allergies ? `<p><strong>${echapper(t("carte.allergies"))}</strong>${echapper(t("commun.deuxPoints"))}${echapper(carte.allergies)}</p>` : ""}
      ${carte.infos ? `<p><strong>${echapper(t("carte.infos"))}</strong>${echapper(t("commun.deuxPoints"))}${echapper(carte.infos)}</p>` : ""}
      ${carte.contactNom || carte.contactTel ? `<p><strong>${echapper(t("carte.contact"))}</strong>${echapper(t("commun.deuxPoints"))}${echapper([carte.contactNom, carte.contactTel].filter(Boolean).join(" – "))}</p>` : ""}
      <p class="carte-invisible-merci">${echapper(t("carte.merci"))}</p>
    </article>`;
}

export const pageCarte = {
  onglet: "profil",
  titre: () => t("profil.carte"),
  async afficher(zone, params) {
    if (params[0] === "modifier") return afficherFormulaire(zone);
    const carte = await lireCarte();
    if (!carte) {
      zone.innerHTML = `
        ${enteteEcran(t("profil.carte"), "/profil")}
        <p>${echapper(t("carte.intro"))}</p>
        <a class="bouton" href="#/profil/carte/modifier"><span class="emoji" aria-hidden="true">✏️</span> ${echapper(t("carte.creer"))}</a>`;
      return;
    }
    zone.innerHTML = `
      ${enteteEcran(t("profil.carte"), "/profil")}
      <div id="zone-carte">${await dessinerCarte(carte)}</div>
      <button type="button" class="bouton" id="bouton-plein-ecran"><span class="emoji" aria-hidden="true">⛶</span> ${echapper(t("carte.pleinEcran"))}</button>
      ${carte.contactTel ? boutonAppel(carte.contactTel, carte.contactNom, "bouton secondaire") : ""}
      <a class="bouton secondaire" href="#/profil/carte/modifier">${echapper(t("carte.modifier"))}</a>`;

    // Plein écran : la carte seule, en très grand (Échap ou le bouton pour sortir)
    zone.querySelector("#bouton-plein-ecran").addEventListener("click", async () => {
      const element = zone.querySelector("#zone-carte");
      try { await element.requestFullscreen(); } catch { element.classList.add("plein-ecran-secours"); }
      element.classList.add("plein-ecran");
      if (!element.querySelector(".fermer-plein-ecran")) {
        element.insertAdjacentHTML("beforeend", `<button type="button" class="bouton fermer-plein-ecran">${echapper(t("carte.fermer"))}</button>`);
        element.querySelector(".fermer-plein-ecran").addEventListener("click", fermer);
      }
      element.querySelector(".fermer-plein-ecran").focus();
      document.addEventListener("fullscreenchange", surSortie);
      element.addEventListener("keydown", surEchap);
    });
    // Sortie du plein écran par le bouton « retour » du téléphone ou la touche Échap
    function surSortie() { if (!document.fullscreenElement) fermer(); }
    function surEchap(e) { if (e.key === "Escape") fermer(); }
    async function fermer() {
      const element = zone.querySelector("#zone-carte");
      if (!element?.classList.contains("plein-ecran")) return;
      document.removeEventListener("fullscreenchange", surSortie);
      element.removeEventListener("keydown", surEchap);
      if (document.fullscreenElement) await document.exitFullscreen().catch(() => {});
      element.classList.remove("plein-ecran", "plein-ecran-secours");
      element.querySelector(".fermer-plein-ecran")?.remove();
      // Petit délai : le navigateur replace le focus en sortant du plein écran
      setTimeout(() => zone.querySelector("#bouton-plein-ecran")?.focus(), 100);
    }
  },
};

async function afficherFormulaire(zone) {
  const c = (await lireCarte()) ?? { prenom: "", message: t("carte.messageDefaut"), afficherMaladies: true, besoins: [], allergies: "", infos: "", contactNom: "", contactTel: "" };
  zone.innerHTML = `
    ${enteteEcran(t("carte.modifierTitre"), "/profil/carte")}
    <p class="petit texte-secondaire"><span aria-hidden="true">🔒 </span>${echapper(t("carte.prive"))}</p>
    ${zoneErreurs()}
    <form id="formulaire-carte" novalidate>
      ${champTexte({ id: "carte-prenom", libelle: t("carte.prenom"), valeur: c.prenom, autocomplete: "given-name" })}
      ${champTexte({ id: "carte-message", libelle: t("carte.message"), valeur: c.message, multiligne: true, aide: t("carte.messageAide") })}
      ${interrupteur({ id: "carte-maladies", libelle: t("carte.afficherMaladies"), actif: c.afficherMaladies, aide: t("carte.afficherMaladiesAide") })}
      ${choixMultiple({ nom: "carte-besoin", legende: t("carte.besoinsTitre"), valeurs: c.besoins,
        options: BESOINS.map((b) => ({ valeur: b, texte: t(`carte.besoin.${b}`) })) })}
      ${champTexte({ id: "carte-allergies", libelle: t("carte.allergies"), valeur: c.allergies })}
      ${champTexte({ id: "carte-infos", libelle: t("carte.infos"), valeur: c.infos, multiligne: true, aide: t("carte.infosAide") })}
      <fieldset class="choix-groupe">
        <legend>${echapper(t("carte.contact"))}</legend>
        ${champTexte({ id: "carte-contact-nom", libelle: t("carte.contactNom"), valeur: c.contactNom })}
        ${champTexte({ id: "carte-contact-tel", libelle: t("carte.contactTel"), valeur: c.contactTel, type: "tel", inputmode: "tel", autocomplete: "tel" })}
      </fieldset>
      <div class="boutons-ligne">
        <a class="bouton secondaire" href="#/profil/carte">${echapper(t("commun.annuler"))}</a>
        <button type="submit" class="bouton">${echapper(t("commun.enregistrer"))}</button>
      </div>
    </form>`;

  let afficherMaladies = c.afficherMaladies;
  brancherInterrupteur(zone, "carte-maladies", (v) => { afficherMaladies = v; });
  zone.querySelector("#formulaire-carte").addEventListener("submit", async (e) => {
    e.preventDefault();
    const v = (id) => zone.querySelector(`#${id}`).value.trim();
    const carte = {
      prenom: v("carte-prenom"), message: v("carte-message"), afficherMaladies,
      besoins: [...zone.querySelectorAll('input[name="carte-besoin"]:checked')].map((x) => x.value),
      allergies: v("carte-allergies"), infos: v("carte-infos"),
      contactNom: v("carte-contact-nom"), contactTel: v("carte-contact-tel"),
    };
    const erreurs = [];
    if (carte.contactTel && !FORMAT_TELEPHONE.test(carte.contactTel)) erreurs.push(["carte-contact-tel", t("medecins.erreurTelephone")]);
    if (!verifierFormulaire(zone, erreurs, ["carte-contact-tel"])) return;
    await ecrire("perso", "carte", carte);
    annoncer(t("carte.enregistree"));
    naviguer("/profil/carte");
  });
}
