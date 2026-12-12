/* =====================================================================
   DÉMARRAGE D'IMMUNA
   ---------------------------------------------------------------------
   C'est le premier fichier JavaScript lu par le navigateur. Il :
     1. charge les réglages enregistrés (et la langue) ;
     2. dessine l'en-tête et la barre de navigation ;
     3. déclare tous les écrans (« routes ») ;
     4. active le mode hors connexion (service worker).

   AJOUTER UN ÉCRAN :
     1. créer son fichier dans features/<nom>/<nom>.js ;
     2. l'importer ci-dessous ;
     3. l'ajouter avec definirRoute("/adresse", page).
   ===================================================================== */

import { chargerReglages, reglage } from "./reglages.js";
import { t } from "./i18n.js";
import { echapper } from "./dom.js";
import { definirRoute, definirGarde, demarrerRouteur, rafraichir } from "./router.js";
import { surveillerInstallation } from "./installation.js";
import { estNatif } from "./natif.js";
import { logo } from "../components/logo.js";

// --- Les écrans ---
import pageBienvenue from "../features/premier-lancement/premier-lancement.js";
import pageAccueil from "../features/accueil/accueil.js";
import pageModePoussee from "../features/mode-poussee/mode-poussee.js";
import pageSuivi from "../features/suivi/suivi.js";
import pageSante from "../features/sante/sante.js";
import pageRessources from "../features/ressources/ressources.js";
import pageProfil from "../features/profil/profil.js";
import pageParametres from "../features/parametres/parametres.js";
import pageConfidentialite from "../features/confidentialite/confidentialite.js";
import pageAPropos from "../features/a-propos/a-propos.js";
import pageIntrouvable from "../features/introuvable/introuvable.js";
import pageUrgences from "../features/urgences/urgences.js";
import pageTrouverMedecin from "../features/trouver-medecin/trouver-medecin.js";
import pageMesMedecins from "../features/medecins/medecins.js";
import pageFormulaireMedecin from "../features/medecins/medecin-formulaire.js";
import pageSaisie from "../features/saisie/saisie.js";
import pageJournal from "../features/journal/journal.js";
import pageCeQuiMaide from "../features/ce-qui-m-aide/ce-qui-m-aide.js";

/* Les 5 onglets de la barre du bas */
const ONGLETS = [
  { id: "accueil", icone: "🏠" },
  { id: "suivi", icone: "📈" },
  { id: "sante", icone: "💊" },
  { id: "ressources", icone: "📚" },
  { id: "profil", icone: "👤" },
];

/** Dessine l'en-tête, la barre de navigation et le lien d'évitement (dans la langue choisie). */
function dessinerCadre() {
  document.getElementById("entete").innerHTML = `
    ${logo(44)}
    <div>
      <span class="entete-nom">Immuna</span>
      <span class="entete-sous-titre">${echapper(t("app.sousTitre"))}</span>
    </div>`;

  const nav = document.getElementById("navigation");
  nav.setAttribute("aria-label", t("nav.label"));
  // On garde l'onglet actif si la barre existait déjà
  const actif = nav.querySelector('[aria-current="page"]')?.dataset.onglet;
  nav.innerHTML = `
    <ul>
      ${ONGLETS.map((o) => `
        <li><a href="#/${o.id}" data-onglet="${o.id}" ${o.id === actif ? 'aria-current="page"' : ""}>
          <span class="icone" aria-hidden="true">${o.icone}</span>
          <span>${echapper(t(`nav.${o.id}`))}</span>
        </a></li>`).join("")}
    </ul>`;

  document.getElementById("lien-evitement").textContent = t("app.evitement");
}

/** Déclare toutes les adresses de l'application. */
function declarerRoutes() {
  definirRoute("/bienvenue", pageBienvenue);
  definirRoute("/accueil", pageAccueil);
  definirRoute("/mode-poussee", pageModePoussee);
  definirRoute("/suivi", pageSuivi);
  definirRoute("/suivi/saisie", pageSaisie);          // + /date ou /rapide
  definirRoute("/suivi/journal", pageJournal);
  definirRoute("/suivi/ce-qui-m-aide", pageCeQuiMaide);
  definirRoute("/sante", pageSante);
  definirRoute("/ressources", pageRessources);
  definirRoute("/profil", pageProfil);
  definirRoute("/profil/parametres", pageParametres);
  definirRoute("/profil/confidentialite", pageConfidentialite);
  definirRoute("/profil/a-propos", pageAPropos);
  definirRoute("/introuvable", pageIntrouvable);
  definirRoute("/urgences", pageUrgences);
  definirRoute("/sante/trouver-medecin", pageTrouverMedecin);
  definirRoute("/sante/medecins", pageMesMedecins);
  definirRoute("/sante/medecins/nouveau", pageFormulaireMedecin);
  definirRoute("/sante/medecins/modifier", pageFormulaireMedecin); // + /identifiant

  // Tant que le premier lancement n'est pas terminé, on y renvoie
  definirGarde((chemin) => {
    if (!reglage("premierLancementFait") && !chemin.startsWith("/bienvenue")) return "/bienvenue/1";
    return null;
  });
}

/** Active le mode hors connexion. */
function activerHorsConnexion() {
  // Dans l'application Android, les fichiers sont déjà sur le téléphone :
  // pas besoin de service worker.
  if (estNatif() || !("serviceWorker" in navigator)) return;
  const enregistrer = () => navigator.serviceWorker.register("./service-worker.js").catch((erreur) =>
    console.warn("Immuna : mode hors connexion indisponible.", erreur));
  // Si la page est déjà entièrement chargée, on enregistre tout de suite ; sinon on attend
  if (document.readyState === "complete") enregistrer();
  else window.addEventListener("load", enregistrer);
}

async function demarrer() {
  surveillerInstallation();
  await chargerReglages();
  dessinerCadre();
  declarerRoutes();

  // Si la langue ou le territoire change : on redessine le cadre et l'écran
  document.addEventListener("reglages-modifies", (e) => {
    if (e.detail.cle === "langue" || e.detail.cle === "territoire") {
      dessinerCadre();
      rafraichir();
    }
  });

  await demarrerRouteur();
  document.body.classList.remove("chargement");
  activerHorsConnexion();
}

demarrer().catch((erreur) => {
  // En cas de gros problème, on affiche un message simple plutôt qu'un écran blanc
  console.error(erreur);
  document.body.classList.remove("chargement");
  document.getElementById("contenu").innerHTML =
    "<h1>Oups…</h1><p>Immuna n'a pas pu démarrer. Rechargez la page. / Immuna could not start. Please reload the page.</p>";
});
