/* =====================================================================
   ENREGISTRER OU PARTAGER UN FICHIER
   ---------------------------------------------------------------------
   Sert pour la sauvegarde (.json), le résumé pour le médecin (.pdf)
   et les rappels d'agenda (.ics).
   - Sur le site web : le fichier est téléchargé.
   - Dans l'application Android : le fichier est créé sur le téléphone,
     puis la fenêtre « Partager » s'ouvre (Drive, e-mail, Fichiers,
     WhatsApp…). C'est la personne qui choisit où il va.
   Rien n'est envoyé automatiquement sur internet.
   ===================================================================== */

import { moduleNatif } from "./natif.js";

/** Transforme un Blob en texte base64 (format attendu par Android) */
function versBase64(blob) {
  return new Promise((resoudre, rejeter) => {
    const lecteur = new FileReader();
    lecteur.onload = () => resoudre(String(lecteur.result).split(",")[1] ?? "");
    lecteur.onerror = () => rejeter(lecteur.error);
    lecteur.readAsDataURL(blob);
  });
}

/**
 * Enregistre ou partage un fichier.
 * @param {object} o
 * @param {string} o.nom     nom du fichier, ex. "immuna-sauvegarde.json"
 * @param {Blob} o.contenu
 * @param {string} o.titre   titre de la fenêtre de partage
 * @returns {Promise<"telecharge"|"partage"|"annule"|"erreur">}
 */
export async function enregistrerFichier({ nom, contenu, titre = nom }) {
  const fichiers = moduleNatif("Filesystem");
  const partage = moduleNatif("Share");

  if (fichiers && partage) {
    try {
      const { uri } = await fichiers.writeFile({ path: nom, data: await versBase64(contenu), directory: "CACHE" });
      await partage.share({ title: titre, url: uri, dialogTitle: titre });
      return "partage";
    } catch (erreur) {
      // La personne a fermé la fenêtre de partage sans choisir : ce n'est pas une erreur
      if (/cancel/i.test(String(erreur?.message ?? erreur))) return "annule";
      console.warn("Immuna : partage impossible.", erreur);
      return "erreur";
    }
  }

  // Site web : téléchargement classique
  const lien = document.createElement("a");
  lien.href = URL.createObjectURL(contenu);
  lien.download = nom;
  document.body.appendChild(lien);
  lien.click();
  lien.remove();
  setTimeout(() => URL.revokeObjectURL(lien.href), 10000);
  return "telecharge";
}

/**
 * Partage un texte (ex. une fiche pour l'entourage) par SMS, WhatsApp,
 * e-mail… Si le partage n'existe pas, le texte est copié.
 * @returns {Promise<"partage"|"copie"|"annule"|"erreur">}
 */
export async function partagerTexte({ titre, texte }) {
  const partage = moduleNatif("Share");
  try {
    if (partage) { await partage.share({ title: titre, text: texte, dialogTitle: titre }); return "partage"; }
    if (navigator.share) { await navigator.share({ title: titre, text: texte }); return "partage"; }
    await navigator.clipboard.writeText(texte);
    return "copie";
  } catch (erreur) {
    if (/cancel|abort/i.test(String(erreur?.name ?? "") + String(erreur?.message ?? erreur))) return "annule";
    return "erreur";
  }
}
