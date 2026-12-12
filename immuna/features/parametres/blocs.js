/* =====================================================================
   BLOCS DE RÉGLAGES RÉUTILISABLES
   ---------------------------------------------------------------------
   Utilisés à deux endroits : le parcours de premier lancement et
   l'écran Paramètres. Chaque bloc a deux fonctions :
     blocXxx()             → renvoie le HTML
     brancherXxx(racine)   → active les boutons (ce qui se passe au clic)
   ===================================================================== */

import { t, LANGUES, traduireContenu } from "../../core/i18n.js";
import { reglage, modifierReglage } from "../../core/reglages.js";
import { chargerDonnees } from "../../core/donnees.js";
import { annoncer } from "../../core/a11y.js";
import { echapper } from "../../core/dom.js";
import { choixUnique, interrupteur, brancherInterrupteur, listeDeroulante } from "../../components/formulaire.js";
import { telechargerRappelQuotidien } from "../rappels/agenda.js";
import { notificationsDisponibles, programmerRappelQuotidien, annulerRappelQuotidien } from "../rappels/notifications.js";

/** Relie un groupe de boutons radio à un réglage. */
function brancherChoix(racine, nom) {
  racine.querySelectorAll(`input[name="${nom}"]`).forEach((radio) => {
    radio.addEventListener("change", () => modifierReglage(nom, radio.value));
  });
}

/* ---------------------------------------------------------------------
   1. CONFORT DE LECTURE : taille, thème, contraste, animations
   --------------------------------------------------------------------- */
export function blocAccessibilite() {
  return `
    ${choixUnique({
      nom: "taille",
      legende: t("parametres.taille"),
      valeur: reglage("taille"),
      options: [
        { valeur: "1", texte: t("parametres.tailleNormal") },
        { valeur: "2", texte: t("parametres.tailleGrand") },
        { valeur: "3", texte: t("parametres.tailleTresGrand") },
      ],
    })}
    <p class="apercu-texte" aria-hidden="true">${echapper(t("parametres.apercu"))}</p>
    ${choixUnique({
      nom: "theme",
      legende: t("parametres.theme"),
      valeur: reglage("theme"),
      aide: t("parametres.themeAide"),
      options: [
        { valeur: "auto", texte: t("parametres.themeAuto") },
        { valeur: "clair", texte: t("parametres.themeClair") },
        { valeur: "sombre", texte: t("parametres.themeSombre") },
      ],
    })}
    ${interrupteur({
      id: "reglage-contraste",
      libelle: t("parametres.contraste"),
      aide: t("parametres.contrasteAide"),
      actif: reglage("contraste") === "fort",
    })}
    ${interrupteur({
      id: "reglage-animations",
      libelle: t("parametres.animations"),
      aide: t("parametres.animationsAide"),
      actif: reglage("animations") === "reduites",
    })}`;
}

export function brancherAccessibilite(racine) {
  brancherChoix(racine, "taille");
  brancherChoix(racine, "theme");
  brancherInterrupteur(racine, "reglage-contraste", (actif) => {
    modifierReglage("contraste", actif ? "fort" : "normal");
    annoncer(t(actif ? "commun.active" : "commun.desactive"));
  });
  brancherInterrupteur(racine, "reglage-animations", (actif) => {
    modifierReglage("animations", actif ? "reduites" : "normales");
    annoncer(t(actif ? "commun.active" : "commun.desactive"));
  });
}

/* ---------------------------------------------------------------------
   2. LANGUE ET TERRITOIRE
   --------------------------------------------------------------------- */
export async function blocLangue() {
  const donnees = await chargerDonnees("territoires").catch(() => ({ territoires: [] }));
  // L'ordre est celui du fichier data/territoires.json
  const options = donnees.territoires.map((x) => ({ valeur: x.id, texte: traduireContenu(x.nom) }));

  return `
    ${choixUnique({
      nom: "langue",
      legende: t("parametres.langue"),
      valeur: reglage("langue"),
      // Chaque langue est écrite dans sa propre langue, avec l'attribut lang
      // pour que le lecteur d'écran la prononce correctement.
      options: LANGUES.map((l) => ({ valeur: l.code, texte: l.nom, lang: l.code })),
    })}
    ${listeDeroulante({
      id: "reglage-territoire",
      libelle: t("parametres.territoire"),
      aide: t("parametres.territoireAide"),
      options,
      valeur: reglage("territoire"),
    })}`;
}

export function brancherLangue(racine) {
  brancherChoix(racine, "langue");
  racine.querySelector("#reglage-territoire")?.addEventListener("change", (e) => {
    modifierReglage("territoire", e.target.value);
  });
}

/* ---------------------------------------------------------------------
   3. RAPPEL QUOTIDIEN
   --------------------------------------------------------------------- */
export function blocRappel() {
  const actif = reglage("rappelActif");
  // Application Android : vraie notification. Site web : fichier agenda.
  const natif = notificationsDisponibles();
  return `
    ${interrupteur({
      id: "reglage-rappel",
      libelle: t("parametres.rappelActif"),
      actif,
    })}
    <div id="zone-rappel" ${actif ? "" : "hidden"}>
      <div class="champ">
        <label for="reglage-rappel-heure">${echapper(t("parametres.rappelHeure"))}</label>
        <input type="time" id="reglage-rappel-heure" value="${echapper(reglage("rappelHeure"))}">
      </div>
      ${natif
        ? `<p class="aide" id="etat-notification">${echapper(t("parametres.rappelNotificationAide"))}</p>`
        : `<button type="button" class="bouton secondaire" id="bouton-agenda">
            <span class="emoji" aria-hidden="true">📅</span> ${echapper(t("parametres.rappelAgenda"))}
          </button>
          <p class="aide">${echapper(t("parametres.rappelAgendaAide"))}</p>`}
    </div>`;
}

/** Application Android : programme ou annule la notification selon les réglages. */
async function mettreAJourNotification(racine) {
  if (!notificationsDisponibles()) return;
  const etat = racine.querySelector("#etat-notification");
  if (!reglage("rappelActif")) { await annulerRappelQuotidien(); return; }
  const resultat = await programmerRappelQuotidien({
    heure: reglage("rappelHeure"),
    titre: t("rappel.titre"),
    texte: t("rappel.description"),
  });
  const message = {
    ok: t("rappel.programme", { heure: reglage("rappelHeure") }),
    refuse: t("rappel.refuse"),
    indisponible: t("rappel.indisponible"),
  }[resultat];
  if (etat) etat.textContent = message;
  annoncer(message);
}

export function brancherRappel(racine) {
  const zone = racine.querySelector("#zone-rappel");
  brancherInterrupteur(racine, "reglage-rappel", async (actif) => {
    await modifierReglage("rappelActif", actif);
    zone.hidden = !actif;
    annoncer(t(actif ? "commun.active" : "commun.desactive"));
    await mettreAJourNotification(racine);
  });
  racine.querySelector("#reglage-rappel-heure")?.addEventListener("change", async (e) => {
    if (!e.target.value) return;
    await modifierReglage("rappelHeure", e.target.value);
    await mettreAJourNotification(racine);
  });
  racine.querySelector("#bouton-agenda")?.addEventListener("click", () => {
    telechargerRappelQuotidien({
      heure: reglage("rappelHeure"),
      titre: t("rappel.titre"),
      description: t("rappel.description"),
    });
    annoncer(t("rappel.telecharge"));
  });
}
