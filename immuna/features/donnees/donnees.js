/* =====================================================================
   MES DONNÉES – sauvegarder, restaurer, tout effacer
   Adresse : #/profil/donnees

   - Sauvegarder : crée un fichier .json avec TOUTES les données.
     La personne le garde où elle veut (Drive, clé USB, e-mail à soi…).
   - Restaurer : relit ce fichier (par exemple sur un nouveau téléphone).
   - Tout effacer : supprime toutes les données d'Immuna sur l'appareil.
   Rien n'est envoyé sur un serveur.
   ===================================================================== */

import { t, formaterDate } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { exporterTout, remplacerTout, toutEffacer } from "../../core/db.js";
import { reglage, modifierReglage } from "../../core/reglages.js";
import { enregistrerFichier } from "../../core/fichiers.js";
import { moduleNatif } from "../../core/natif.js";
import { enteteEcran } from "../../components/elements.js";
import { confirmer } from "../../components/dialogue.js";
import { cleJour } from "../journal/stockage-journal.js";

const FORMAT = "immuna-sauvegarde";

/** Annule toutes les notifications programmées (avant d'effacer ou de restaurer) */
export async function annulerToutesNotifications() {
  const n = moduleNatif("LocalNotifications");
  if (!n) return;
  try {
    const { notifications } = await n.getPending();
    if (notifications.length) await n.cancel({ notifications: notifications.map((x) => ({ id: x.id })) });
  } catch { /* rien */ }
}

/** Efface tout et revient au premier lancement */
export async function effacerEtRecommencer() {
  await annulerToutesNotifications();
  await toutEffacer();
  location.hash = "#/bienvenue/1";
  location.reload();
}

export default {
  onglet: "profil",
  titre: () => t("donnees.titre"),

  async afficher(zone) {
    const derniere = reglage("derniereSauvegarde");
    zone.innerHTML = `
      ${enteteEcran(t("donnees.titre"), "/profil")}
      <p class="texte-secondaire"><span aria-hidden="true">🔒 </span>${echapper(t("donnees.intro"))}</p>

      <section class="carte" aria-labelledby="titre-sauver">
        <h2 class="carte-titre" id="titre-sauver"><span aria-hidden="true">💾 </span>${echapper(t("donnees.sauvegarder"))}</h2>
        <p>${echapper(t("donnees.sauvegarderAide"))}</p>
        <p class="petit texte-secondaire" id="derniere-sauvegarde">${echapper(derniere
          ? t("donnees.derniere", { date: formaterDate(new Date(derniere), { day: "numeric", month: "long", year: "numeric" }) })
          : t("donnees.jamais"))}</p>
        <button type="button" class="bouton" id="bouton-sauvegarder">${echapper(t("donnees.creerSauvegarde"))}</button>
        <p class="aide">${echapper(t("donnees.attention"))}</p>
      </section>

      <section class="carte" aria-labelledby="titre-restaurer">
        <h2 class="carte-titre" id="titre-restaurer"><span aria-hidden="true">📥 </span>${echapper(t("donnees.restaurer"))}</h2>
        <p>${echapper(t("donnees.restaurerAide"))}</p>
        <input type="file" id="fichier-sauvegarde" accept="application/json,.json" class="champ-fichier visuellement-cache">
        <label class="bouton secondaire" for="fichier-sauvegarde">${echapper(t("donnees.choisirFichier"))}</label>
        <p class="erreur" id="erreur-restauration" role="alert" hidden></p>
      </section>

      <section class="carte" aria-labelledby="titre-effacer">
        <h2 class="carte-titre" id="titre-effacer"><span aria-hidden="true">🗑️ </span>${echapper(t("donnees.effacer"))}</h2>
        <p>${echapper(t("donnees.effacerAide"))}</p>
        <button type="button" class="bouton danger" id="bouton-effacer">${echapper(t("donnees.effacerBouton"))}</button>
      </section>`;

    // Sauvegarder
    zone.querySelector("#bouton-sauvegarder").addEventListener("click", async () => {
      const donnees = await exporterTout();
      if (donnees.reglages) delete donnees.reglages.pin; // le code PIN ne part jamais dans le fichier
      const contenu = new Blob([JSON.stringify({ format: FORMAT, version: 1, date: new Date().toISOString(), donnees }, null, 1)], { type: "application/json" });
      const resultat = await enregistrerFichier({ nom: `immuna-sauvegarde-${cleJour()}.json`, contenu, titre: t("donnees.sauvegarder") });
      if (resultat === "telecharge" || resultat === "partage") {
        await modifierReglage("derniereSauvegarde", new Date().toISOString());
        zone.querySelector("#derniere-sauvegarde").textContent = t("donnees.derniere", { date: formaterDate(new Date(), { day: "numeric", month: "long", year: "numeric" }) });
        annoncer(t("donnees.sauvegardeOk"));
      } else if (resultat === "erreur") annoncer(t("donnees.sauvegardeErreur"));
    });

    // Restaurer
    const champFichier = zone.querySelector("#fichier-sauvegarde");
    const erreur = zone.querySelector("#erreur-restauration");
    champFichier.addEventListener("change", async () => {
      const fichier = champFichier.files?.[0];
      champFichier.value = "";
      if (!fichier) return;
      erreur.hidden = true;
      let sauvegarde;
      try {
        sauvegarde = JSON.parse(await fichier.text());
        if (sauvegarde?.format !== FORMAT || typeof sauvegarde.donnees !== "object") throw new Error("format");
      } catch {
        erreur.innerHTML = `<span aria-hidden="true">⚠️ </span>${echapper(t("donnees.fichierInvalide"))}`;
        erreur.hidden = false;
        return;
      }
      const date = formaterDate(new Date(sauvegarde.date), { day: "numeric", month: "long", year: "numeric" });
      const ok = await confirmer({ titre: t("donnees.restaurerTitre"), message: t("donnees.restaurerMessage", { date }), oui: t("donnees.restaurerOui") });
      if (!ok) return;
      await annulerToutesNotifications();
      // On garde le code PIN actuel (il n'est pas dans le fichier)
      const pin = reglage("pin");
      const donnees = sauvegarde.donnees;
      donnees.reglages = { ...(donnees.reglages ?? {}), premierLancementFait: true, ...(pin ? { pin } : {}) };
      await remplacerTout(donnees);
      location.hash = "#/accueil";
      location.reload();
    });

    // Tout effacer (double confirmation)
    zone.querySelector("#bouton-effacer").addEventListener("click", async () => {
      const ok = await confirmer({ titre: t("donnees.effacerTitre"), message: t("donnees.effacerMessage"), oui: t("donnees.effacerOui") });
      if (!ok) return;
      const sur = await confirmer({ titre: t("donnees.effacerTitre2"), message: t("donnees.effacerMessage2"), oui: t("donnees.effacerOui") });
      if (sur) await effacerEtRecommencer();
    });
  },
};
