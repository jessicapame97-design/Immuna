/* =====================================================================
   FENÊTRE DE CONFIRMATION ACCESSIBLE
   ---------------------------------------------------------------------
   Remplace la fenêtre « confirm() » du navigateur, peu accessible et
   impossible à mettre en forme. Utilise l'élément <dialog> :
   - le focus reste DANS la fenêtre tant qu'elle est ouverte ;
   - la touche Échap la ferme (= « Annuler ») ;
   - à la fermeture, le focus revient sur le bouton d'origine.

   Utilisation :
     const ok = await confirmer({ titre: "...", message: "...", oui: "Supprimer" });
     if (ok) { ... }
   ===================================================================== */

import { echapper } from "../core/dom.js";
import { t } from "../core/i18n.js";

export function confirmer({ titre, message, oui, non = t("commun.annuler"), danger = true }) {
  return new Promise((resoudre) => {
    const origine = document.activeElement;
    const dialogue = document.createElement("dialog");
    dialogue.className = "dialogue";
    dialogue.setAttribute("aria-labelledby", "dialogue-titre");
    dialogue.setAttribute("aria-describedby", "dialogue-message");
    dialogue.innerHTML = `
      <h2 id="dialogue-titre">${echapper(titre)}</h2>
      <p id="dialogue-message">${echapper(message)}</p>
      <div class="boutons-ligne">
        <button type="button" class="bouton secondaire" value="non">${echapper(non)}</button>
        <button type="button" class="bouton ${danger ? "danger" : ""}" value="oui">${echapper(oui)}</button>
      </div>`;
    document.body.appendChild(dialogue);

    dialogue.querySelectorAll("button").forEach((bouton) =>
      bouton.addEventListener("click", () => dialogue.close(bouton.value)));
    dialogue.addEventListener("close", () => {
      const reponse = dialogue.returnValue === "oui";
      dialogue.remove();
      if (origine && document.contains(origine)) origine.focus();
      resoudre(reponse);
    });

    dialogue.showModal();
    // Par prudence, le focus commence sur « Annuler »
    dialogue.querySelector('button[value="non"]').focus();
  });
}
