/* =====================================================================
   APPLICATION ANDROID (Capacitor)
   ---------------------------------------------------------------------
   Le même code sert pour le site web ET pour l'application Android.
   Dans l'application Android, Capacitor ajoute un objet
   « window.Capacitor » qui donne accès aux fonctions du téléphone
   (par exemple les notifications). Sur le site web, il n'existe pas.
   ===================================================================== */

/** Vrai si Immuna tourne dans l'application Android (ou iOS plus tard). */
export function estNatif() {
  return Boolean(window.Capacitor?.isNativePlatform?.());
}

/** Renvoie un module du téléphone (ex. "LocalNotifications"), ou null. */
export function moduleNatif(nom) {
  return estNatif() ? window.Capacitor?.Plugins?.[nom] ?? null : null;
}
