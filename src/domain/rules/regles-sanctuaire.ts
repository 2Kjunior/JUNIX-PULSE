/**
 * Règles métier pures pour le coffre-fort Sanctum (Sanctuaire).
 * Couvre la validation des codes PIN, le filtrage des carnets, l'extraction de dossiers et l'affichage.
 */

export interface NoteSanctuaire {
  id: string;
  title: string;
  content: string;
  folder: string;
  created_at: string;
  updated_at: string;
  unreadable?: boolean;
}

export const DOSSIERS_SANCTUAIRE_DEFAUT = [
  'Général',
  'Personnel',
  'Idées',
  'Coffre',
  'Projets',
] as const;

/**
 * Valide la saisie d'un code PIN existant pour le déverrouillage du Sanctuaire.
 * Accepte de 4 à 8 chiffres pour assurer la rétrocompatibilité des anciens PINs.
 */
export function validerPinSanctuaire(pin: string, longueurMin: number = 4): { valid: boolean; error?: string } {
  const nettoye = pin.trim();
  if (!nettoye) {
    return { valid: false, error: 'Le code PIN ne peut pas être vide' };
  }
  if (!/^\d+$/.test(nettoye)) {
    return { valid: false, error: 'Le code PIN doit comporter uniquement des chiffres' };
  }
  if (nettoye.length < longueurMin) {
    return { valid: false, error: `Le code PIN doit contenir au moins ${longueurMin} chiffres` };
  }
  if (nettoye.length > 8) {
    return { valid: false, error: 'Le code PIN ne peut pas dépasser 8 chiffres' };
  }
  return { valid: true };
}

/**
 * Valide la création ou modification d'un code PIN (V-02 : 6 à 8 chiffres recommandés).
 * Un PIN de 6 chiffres offre 1 000 000 de combinaisons (contre 10 000 pour 4 chiffres).
 */
export function validerNouveauPinSanctuaire(pin: string): { valid: boolean; error?: string } {
  return validerPinSanctuaire(pin, 6);
}

// ─── Règles de limitation des tentatives & Lockout (V-03) ───────────────────

export interface EtatBlocageSanctuaire {
  failedAttempts: number;
  lockedUntil: number | null; // Timestamp en millisecondes ou null si non verrouillé
}

export const BLOCAGE_SANCTUAIRE_INITIAL: EtatBlocageSanctuaire = {
  failedAttempts: 0,
  lockedUntil: null,
};

/**
 * Calcule la durée de pénalité en millisecondes selon le nombre d'échecs consécutifs.
 * - Moins de 3 échecs : aucune pénalité (tolérance erreur de frappe).
 * - 3 à 4 échecs : 30 secondes.
 * - 5 à 7 échecs : 120 secondes (2 minutes).
 * - 8 échecs et plus : 900 secondes (15 minutes).
 */
export function dureeBlocageSanctuaireMs(echecs: number): number {
  if (echecs < 3) return 0;
  if (echecs < 5) return 30 * 1000;
  if (echecs < 8) return 120 * 1000;
  return 900 * 1000;
}

/**
 * Calcule le nouvel état de verrouillage suite à une tentative infructueuse.
 */
export function noterEchecSanctuaire(
  etatActuel: EtatBlocageSanctuaire,
  maintenantMs: number = Date.now()
): EtatBlocageSanctuaire {
  const echecsSuivants = etatActuel.failedAttempts + 1;
  const dureePenaliteMs = dureeBlocageSanctuaireMs(echecsSuivants);

  return {
    failedAttempts: echecsSuivants,
    lockedUntil: dureePenaliteMs > 0 ? maintenantMs + dureePenaliteMs : null,
  };
}

/**
 * Détermine si le coffre est actuellement verrouillé et renvoie les secondes restantes.
 */
export function statutBlocageSanctuaire(
  etat: EtatBlocageSanctuaire,
  maintenantMs: number = Date.now()
): { isLocked: boolean; remainingSeconds: number } {
  if (!etat.lockedUntil || maintenantMs >= etat.lockedUntil) {
    return { isLocked: false, remainingSeconds: 0 };
  }
  const resteMs = etat.lockedUntil - maintenantMs;
  return {
    isLocked: true,
    remainingSeconds: Math.max(1, Math.ceil(resteMs / 1000)),
  };
}


/**
 * Formate un extrait d'une note secrète pour l'aperçu dans la liste.
 * Nettoie les retours à la ligne consécutifs et tronque avec élégance.
 */
export function extraitNoteSanctuaire(contenu: string, longueurMax: number = 90): string {
  if (!contenu) return '';
  const uneLigne = contenu.replace(/\s+/g, ' ').trim();
  if (uneLigne.length <= longueurMax) return uneLigne;
  return `${uneLigne.slice(0, longueurMax).trim()}...`;
}

/**
 * Filtre et trie les notes secrètes par dossier et recherche textuelle.
 * Le tri est toujours antéchronologique (dernière modification en premier).
 */
export function filtrerNotesSanctuaire(
  notes: NoteSanctuaire[],
  recherche: string = '',
  dossier: string = 'Tous'
): NoteSanctuaire[] {
  const rechercheSimplifiee = recherche.trim().toLowerCase();

  return [...notes]
    .filter((note) => {
      // Filtre dossier
      if (dossier !== 'Tous' && note.folder.toLowerCase() !== dossier.toLowerCase()) {
        return false;
      }
      // Filtre recherche
      if (rechercheSimplifiee) {
        const trouveTitre = note.title.toLowerCase().includes(rechercheSimplifiee);
        const trouveContenu = note.content.toLowerCase().includes(rechercheSimplifiee);
        const trouveDossier = note.folder.toLowerCase().includes(rechercheSimplifiee);
        return trouveTitre || trouveContenu || trouveDossier;
      }
      return true;
    })
    .sort((a, b) => {
      const instantA = new Date(a.updated_at).getTime() || 0;
      const instantB = new Date(b.updated_at).getTime() || 0;
      return instantB - instantA;
    });
}

/**
 * Extrait la liste ordonnée des dossiers disponibles, sans doublons.
 */
export function dossiersUniques(
  notes: NoteSanctuaire[],
  dossiersDeBase: readonly string[] = DOSSIERS_SANCTUAIRE_DEFAUT
): string[] {
  const ensembleDossiers = new Set<string>(dossiersDeBase);
  for (const note of notes) {
    if (note.folder && note.folder.trim()) {
      ensembleDossiers.add(note.folder.trim());
    }
  }
  return ['Tous', ...Array.from(ensembleDossiers)];
}

/**
 * Valide les champs requis pour la création ou mise à jour d'un carnet secret.
 */
export function validerNoteSanctuaire(
  title: string,
  contenu: string
): { valid: boolean; error?: string } {
  if (!title.trim() && !contenu.trim()) {
    return { valid: false, error: 'Le carnet ne peut pas être entièrement vide' };
  }
  return { valid: true };
}
