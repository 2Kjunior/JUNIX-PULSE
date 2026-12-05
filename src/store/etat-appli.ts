/**
 * L'état de l'appli (Zustand), partagé par tous les écrans.
 * Principe : il contient l'état de l'interface (base prête, thème, langue, bandeau).
 * Les données (rappels, tâches…) viennent des dépôts, lues par chaque écran.
 */

import { create } from 'zustand';
import { AppearanceMode } from '@/domain/entities';
import { CHOIX_COULEURS_DEFAUT, BIBLIOTHEQUE_VIDE, type ChoixCouleurs, type BibliothequeCouleurs } from '@/constants/themes-couleurs';
import type { AppLanguage, LanguageSetting } from '@/domain/rules/language-rules';

// ─── Bandeau du bas (annuler une suppression, confirmations) ─────────────────

export interface EtatBandeau {
  visible: boolean;
  message: string;
  libelleAction?: string;
  surAction?: () => void;
  dureeMs: number;
}

// ─── État global de l'application ────────────────────────────────────────────

interface EtatAppli {
  // Initialisation de la base de données
  basePrete: boolean;
  erreurBase: string | null;
  changerBasePrete: (prete: boolean) => void;
  changerErreurBase: (erreur: string | null) => void;

  // Onboarding
  accueilTermine: boolean;
  changerAccueilTermine: (termine: boolean) => void;

  // Thème & Apparence
  modeTheme: AppearanceMode;
  changerModeTheme: (mode: AppearanceMode) => void;
  /** Verre coupé dans les paramètres : cartes et barres sur un fond uni. */
  transparenceReduite: boolean;
  changerTransparenceReduite: (reduite: boolean) => void;
  /** Les halos de couleur derrière les pages (fiche 041). */
  fondAmbiance: boolean;
  changerFondAmbiance: (active: boolean) => void;
  /** Le thème de couleurs et les couleurs changées à la main (fiche 042). */
  choixCouleurs: ChoixCouleurs;
  changerChoixCouleurs: (choix: ChoixCouleurs) => void;
  /** Les couleurs et les thèmes de l'utilisateur (fiches 051 et 052). */
  bibliothequeCouleurs: BibliothequeCouleurs;
  changerBibliothequeCouleurs: (bibliotheque: BibliothequeCouleurs) => void;

  // Langue : le choix de la personne, et la langue qui en résulte (celle du téléphone sur « auto »)
  reglageLangue: LanguageSetting;
  langue: AppLanguage;
  changerLangue: (reglage: LanguageSetting, resolue: AppLanguage) => void;

  // Le bandeau du bas
  bandeau: EtatBandeau | null;
  afficherBandeau: (message: string, options?: {
    libelleAction?: string;
    surAction?: () => void;
    dureeMs?: number;
  }) => void;
  masquerBandeau: () => void;

  // Le fuseau horaire de l'utilisateur
  fuseauHoraire: string;
  changerFuseauHoraire: (fuseau: string) => void;
}

export const useEtatAppli = create<EtatAppli>((ecrire) => ({
  // Base de données
  basePrete: false,
  erreurBase: null,
  changerBasePrete: (prete) => ecrire({ basePrete: prete }),
  changerErreurBase: (erreur) => ecrire({ erreurBase: erreur }),

  // Onboarding
  accueilTermine: false,
  changerAccueilTermine: (termine) => ecrire({ accueilTermine: termine }),

  // Thème & Apparence (valeur par défaut : sombre)
  modeTheme: 'dark',
  changerModeTheme: (mode) => ecrire({ modeTheme: mode }),
  transparenceReduite: false,
  changerTransparenceReduite: (reduite) => ecrire({ transparenceReduite: reduite }),
  fondAmbiance: true,
  changerFondAmbiance: (active) => ecrire({ fondAmbiance: active }),
  choixCouleurs: CHOIX_COULEURS_DEFAUT,
  changerChoixCouleurs: (choix) => ecrire({ choixCouleurs: choix }),
  bibliothequeCouleurs: BIBLIOTHEQUE_VIDE,
  changerBibliothequeCouleurs: (bibliotheque) => ecrire({ bibliothequeCouleurs: bibliotheque }),

  // Langue
  reglageLangue: 'auto',
  langue: 'fr',
  changerLangue: (reglage, resolue) => ecrire({ reglageLangue: reglage, langue: resolue }),

  // Bandeau
  bandeau: null,
  afficherBandeau: (message, options = {}) => ecrire({
    bandeau: {
      visible: true,
      message,
      libelleAction: options.libelleAction,
      surAction: options.surAction,
      dureeMs: options.dureeMs ?? 4000,
    },
  }),
  masquerBandeau: () => ecrire({ bandeau: null }),

  // Fuseau horaire
  fuseauHoraire: 'UTC',
  changerFuseauHoraire: (fuseau) => ecrire({ fuseauHoraire: fuseau }),
}));

