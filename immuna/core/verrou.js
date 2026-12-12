/* =====================================================================
   CODE PIN – verrouillage d'Immuna
   ---------------------------------------------------------------------
   Le code n'est JAMAIS enregistré en clair : on garde seulement une
   « empreinte » (calcul à sens unique, SHA-256 avec un « sel » au
   hasard). Pour vérifier, on refait le calcul et on compare.

   Immuna se verrouille :
   - à l'ouverture ;
   - quand on revient dans l'application après plus de 2 minutes.
   Après 5 erreurs, il faut attendre 30 secondes.
   Code oublié : la seule solution est de tout effacer (sécurité).
   ===================================================================== */

import { reglage, modifierReglage } from "./reglages.js";
import { t } from "./i18n.js";
import { echapper } from "./dom.js";

const DELAI_VERROU = 2 * 60 * 1000;   // 2 minutes en arrière-plan
const ESSAIS_MAX = 5;
const ATTENTE = 30 * 1000;
export const FORMAT_PIN = /^\d{4,6}$/;

/** Empreinte SHA-256 en hexadécimal */
async function empreinte(texte) {
  const octets = new TextEncoder().encode(texte);
  if (window.crypto?.subtle) {
    const resultat = await crypto.subtle.digest("SHA-256", octets);
    return [...new Uint8Array(resultat)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  // Secours (très rare) : calcul simple, moins solide
  let h = 2166136261;
  for (const b of octets) { h ^= b; h = Math.imul(h, 16777619) >>> 0; }
  return `f${h.toString(16)}`;
}

function selAuHasard() {
  const octets = new Uint8Array(16);
  crypto.getRandomValues(octets);
  return [...octets].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export const pinActif = () => Boolean(reglage("pin")?.empreinte);

export async function definirPin(code) {
  const sel = selAuHasard();
  await modifierReglage("pin", { sel, empreinte: await empreinte(`${sel}:${code}`) });
}

export const retirerPin = () => modifierReglage("pin", null);

export async function verifierPin(code) {
  const pin = reglage("pin");
  if (!pin?.empreinte) return true;
  return (await empreinte(`${pin.sel}:${code}`)) === pin.empreinte;
}

let verrouille = false;
let erreurs = 0;
let bloqueJusqua = 0;

/**
 * Affiche l'écran de verrouillage par-dessus l'application.
 * Se résout quand le bon code est saisi.
 * @param {() => Promise<void>} quandOublie  appelé si la personne choisit « tout effacer »
 */
export function verrouiller(quandOublie) {
  if (!pinActif() || verrouille) return Promise.resolve();
  verrouille = true;
  const fond = [document.querySelector(".appli"), document.getElementById("navigation")].filter(Boolean);
  fond.forEach((el) => { el.inert = true; el.setAttribute("aria-hidden", "true"); });

  const ecran = document.createElement("div");
  ecran.className = "verrou";
  ecran.setAttribute("role", "dialog");
  ecran.setAttribute("aria-modal", "true");
  ecran.setAttribute("aria-labelledby", "verrou-titre");
  ecran.innerHTML = `
    <div class="verrou-boite">
      <p class="verrou-icone" aria-hidden="true">🔐</p>
      <h1 id="verrou-titre" tabindex="-1">${echapper(t("pin.verrouTitre"))}</h1>
      <form id="verrou-formulaire" novalidate>
        <div class="champ">
          <label for="verrou-code">${echapper(t("pin.code"))}</label>
          <input type="password" id="verrou-code" inputmode="numeric" pattern="[0-9]*" maxlength="6" autocomplete="off" aria-describedby="verrou-erreur">
          <span class="erreur" id="verrou-erreur" role="alert"></span>
        </div>
        <button type="submit" class="bouton">${echapper(t("pin.deverrouiller"))}</button>
      </form>
      <button type="button" class="bouton discret" id="verrou-oubli">${echapper(t("pin.oublie"))}</button>
    </div>`;
  document.body.appendChild(ecran);
  const champ = ecran.querySelector("#verrou-code");
  const zoneErreur = ecran.querySelector("#verrou-erreur");
  setTimeout(() => champ.focus(), 50);

  return new Promise((resoudre) => {
    ecran.querySelector("#verrou-formulaire").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (Date.now() < bloqueJusqua) {
        zoneErreur.textContent = t("pin.attendre", { n: Math.ceil((bloqueJusqua - Date.now()) / 1000) });
        return;
      }
      if (await verifierPin(champ.value)) {
        erreurs = 0;
        verrouille = false;
        ecran.remove();
        fond.forEach((el) => { el.inert = false; el.removeAttribute("aria-hidden"); });
        document.querySelector("#contenu h1")?.focus();
        resoudre();
        return;
      }
      erreurs += 1;
      champ.value = "";
      champ.setAttribute("aria-invalid", "true");
      if (erreurs >= ESSAIS_MAX) { bloqueJusqua = Date.now() + ATTENTE; erreurs = 0; zoneErreur.textContent = t("pin.attendre", { n: ATTENTE / 1000 }); }
      else zoneErreur.textContent = t("pin.faux");
      champ.focus();
    });
    ecran.querySelector("#verrou-oubli").addEventListener("click", async () => {
      const { confirmer } = await import("../components/dialogue.js");
      const ok = await confirmer({ titre: t("pin.oublieTitre"), message: t("pin.oublieMessage"), oui: t("donnees.effacerOui") });
      if (ok) await quandOublie();
    });
  });
}

/** Reverrouille quand on revient après un long moment en arrière-plan */
export function surveillerArrierePlan(quandOublie) {
  let cacheDepuis = 0;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) cacheDepuis = Date.now();
    else if (cacheDepuis && Date.now() - cacheDepuis > DELAI_VERROU) verrouiller(quandOublie);
  });
}
