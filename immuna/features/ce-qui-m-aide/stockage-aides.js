/* =====================================================================
   CE QUI M'AIDE – enregistrement sur l'appareil
   Rangé dans le tiroir « perso », sous la clé « ceQuiMaide » :
   {
     choisis: ["repos", "chaleur"],   (ids des idées de data/suivi.json)
     perso: ["Appeler ma sœur", …]    (mes propres idées)
   }
   ===================================================================== */

import { lire, ecrire } from "../../core/db.js";

const RAYON = "perso";
const CLE = "ceQuiMaide";

export async function lireAides() {
  const valeur = await lire(RAYON, CLE);
  return { choisis: valeur?.choisis ?? [], perso: valeur?.perso ?? [] };
}

export const enregistrerAides = (aides) => ecrire(RAYON, CLE, aides);
