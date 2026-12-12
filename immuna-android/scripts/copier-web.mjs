/* =====================================================================
   COPIE DE L'APPLICATION WEB DANS LE PROJET ANDROID
   ---------------------------------------------------------------------
   L'application Android affiche l'application web du dossier ../immuna.
   Ce script la copie dans www/ (le dossier lu par Capacitor).
   On ne modifie JAMAIS www/ à la main : on modifie ../immuna, puis on
   relance « npm run synchroniser ».
   ===================================================================== */
import { cpSync, rmSync, existsSync } from "node:fs";
import { resolve, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const ici = dirname(fileURLToPath(import.meta.url));
const source = resolve(ici, "../../immuna");
const destination = resolve(ici, "../www");

if (!existsSync(source)) {
  console.error(`Dossier introuvable : ${source}\nPlace « immuna » et « immuna-android » côte à côte.`);
  process.exit(1);
}
rmSync(destination, { recursive: true, force: true });
cpSync(source, destination, {
  recursive: true,
  // Les fichiers de documentation ne servent pas dans l'application
  filter: (chemin) => !/\.(md)$/i.test(chemin),
});
console.log("✅ Application web copiée dans www/");
