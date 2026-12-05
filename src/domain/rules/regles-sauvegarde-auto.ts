/**
 * Quand la sauvegarde automatique se fait, et lesquels de ses fichiers sont gardés.
 * Les noms de fichiers, de tâche et de notification (« junix-pulse-auto-… ») sont des valeurs
 * connues d'Android et des sauvegardes déjà faites : ils restent.
 */

export const SAUVEGARDE_AUTO_INTERVALLE_MS = 7 * 24 * 60 * 60 * 1000;
export const SAUVEGARDE_AUTO_FICHIERS_GARDES = 4;
export const SAUVEGARDE_AUTO_PREFIXE = 'junix-pulse-auto-';

/** La tâche de fond de la sauvegarde sur Android, et à quelle fréquence au plus le système la lance. */
export const SAUVEGARDE_AUTO_TACHE = 'junix-pulse-auto-backup';
export const SAUVEGARDE_AUTO_TACHE_INTERVALLE_MIN = 12 * 60;
export const SAUVEGARDE_AUTO_ID_NOTIF_ECHEC = 'junix-pulse-auto-backup-failed';

/**
 * Si un échec mérite une notification : le premier après un succès (ou le tout premier), pas les
 * suivants, pour qu'un dossier absent n'en envoie pas deux par jour.
 */
export function prevenirEchecSauvegarde(dernierSucces: number | null, dernierEchec: number | null): boolean {
  if (dernierEchec === null) return true;
  return dernierSucces !== null && dernierSucces > dernierEchec;
}

/** Due une fois par semaine, ou tout de suite si elle n'a jamais réussi. Une horloge reculée compte comme due. */
export function sauvegardeAutoDue(dernierSucces: number | null, maintenant: number): boolean {
  if (dernierSucces === null) return true;
  const ecoule = maintenant - dernierSucces;
  return ecoule < 0 || ecoule >= SAUVEGARDE_AUTO_INTERVALLE_MS;
}

/** Le nom d'un nouveau fichier : la date trie les fichiers du plus ancien au plus récent. */
export function nomFichierSauvegarde(maintenant: Date): string {
  const horodatage = maintenant.toISOString().replace(/[:.]/g, '-');
  return `${SAUVEGARDE_AUTO_PREFIXE}${horodatage}.json`;
}

/** Les fichiers à supprimer pour que seuls les plus récents restent. */
export function fichiersSauvegardeASupprimer(noms: readonly string[]): string[] {
  return noms
    .filter(name => name.startsWith(SAUVEGARDE_AUTO_PREFIXE))
    .sort()
    .reverse()
    .slice(SAUVEGARDE_AUTO_FICHIERS_GARDES);
}

/** Quand la prochaine sauvegarde automatique est attendue : une semaine après la dernière, inconnue avant la première. */
export function prochaineSauvegardeAuto(dernierSucces: number | null): number | null {
  return dernierSucces === null ? null : dernierSucces + SAUVEGARDE_AUTO_INTERVALLE_MS;
}

/**
 * Un nom lisible pour le dossier choisi par le système : « Documents/Junix » pour un dossier du
 * téléphone, « Google Drive » pour Drive, dont les liens cachent le nom du dossier ; null sinon.
 */
export function nomDossierSauvegarde(uri: string): string | null {
  let texte = uri;
  try {
    texte = decodeURIComponent(uri);
  } catch {
    // Un lien bizarre reste tel quel
  }
  if (texte.includes('com.google.android.apps.docs')) return 'Google Drive';
  const arbre = texte.split('/tree/')[1];
  if (!arbre) return null;
  const chemin = arbre.slice(arbre.indexOf(':') + 1).split('/document/')[0].replace(/\/+$/, '');
  return chemin.length > 0 ? chemin : null;
}
