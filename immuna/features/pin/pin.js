/* =====================================================================
   CODE PIN – activer, changer ou retirer
   Adresse : #/profil/pin
   ===================================================================== */

import { t } from "../../core/i18n.js";
import { echapper } from "../../core/dom.js";
import { annoncer } from "../../core/a11y.js";
import { rafraichir } from "../../core/router.js";
import { FORMAT_PIN, pinActif, definirPin, retirerPin, verifierPin } from "../../core/verrou.js";
import { enteteEcran } from "../../components/elements.js";
import { champTexte, verifierFormulaire, zoneErreurs } from "../../components/formulaire.js";

const champPin = (id, libelle, aide = "") => champTexte({
  id, libelle, aide, type: "password", inputmode: "numeric", obligatoire: true, attributs: 'maxlength="6" pattern="[0-9]*"',
});

export default {
  onglet: "profil",
  titre: () => t("parametres.pin"),
  async afficher(zone) {
    const actif = pinActif();
    zone.innerHTML = `
      ${enteteEcran(t("parametres.pin"), "/profil/parametres")}
      <p>${echapper(t("pin.intro"))}</p>
      <p class="carte douce"><span aria-hidden="true">${actif ? "🔐" : "🔓"} </span><strong>${echapper(actif ? t("pin.etatActif") : t("pin.etatInactif"))}</strong></p>
      ${zoneErreurs()}
      <form id="formulaire-pin" novalidate>
        ${actif ? champPin("pin-actuel", t("pin.actuel")) : ""}
        ${champPin("pin-nouveau", actif ? t("pin.nouveauChanger") : t("pin.nouveau"), t("pin.nouveauAide"))}
        ${champPin("pin-confirmation", t("pin.confirmation"))}
        <button type="submit" class="bouton">${echapper(actif ? t("pin.changer") : t("pin.activer"))}</button>
      </form>
      ${actif ? `
        <form id="formulaire-retirer" novalidate class="carte" style="margin-top:24px">
          <h2 class="carte-titre">${echapper(t("pin.retirerTitre"))}</h2>
          ${champPin("pin-retirer", t("pin.actuel"))}
          <button type="submit" class="bouton secondaire bouton-danger">${echapper(t("pin.retirer"))}</button>
        </form>` : ""}
      <p class="aide" style="margin-top:16px">${echapper(t("pin.oubliInfo"))}</p>`;

    const valeur = (id) => zone.querySelector(`#${id}`)?.value ?? "";
    zone.querySelector("#formulaire-pin").addEventListener("submit", async (e) => {
      e.preventDefault();
      const erreurs = [];
      if (actif && !(await verifierPin(valeur("pin-actuel")))) erreurs.push(["pin-actuel", t("pin.faux")]);
      if (!FORMAT_PIN.test(valeur("pin-nouveau"))) erreurs.push(["pin-nouveau", t("pin.erreurFormat")]);
      else if (valeur("pin-nouveau") !== valeur("pin-confirmation")) erreurs.push(["pin-confirmation", t("pin.erreurDifferent")]);
      if (!verifierFormulaire(zone, erreurs, ["pin-actuel", "pin-nouveau", "pin-confirmation"])) return;
      await definirPin(valeur("pin-nouveau"));
      annoncer(actif ? t("pin.change") : t("pin.active"));
      await rafraichir();
    });
    zone.querySelector("#formulaire-retirer")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!verifierFormulaire(zone, (await verifierPin(valeur("pin-retirer"))) ? [] : [["pin-retirer", t("pin.faux")]], ["pin-retirer"])) return;
      await retirerPin();
      annoncer(t("pin.retire"));
      await rafraichir();
    });
  },
};
