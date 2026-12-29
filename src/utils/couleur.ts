/**
 * Utilitaires de couleur pour Junix Pulse.
 *
 * Fonctions pures, sans dépendance runtime, testables unitairement.
 * Aucune dépendance ajoutée (ni polished, ni tinycolor).
 *
 * CONTRAT PÉDAGOGIQUE :
 * - hexVersRgba : transforme #RRGGBB(AA) en rgba(r, g, b, a).
 * - avecOpacite : applique une opacité à une couleur hex.
 * - melangerHex : mélange deux couleurs hex.
 * - luminance : luminance relative WCAG 2.1 (pour calcul de contraste).
 * - rapportContraste : rapport de contraste WCAG entre deux couleurs.
 * - accentAdapte : adapte une couleur stockée (sombre) pour le mode clair.
 * - schemaEffectif : détermine le mode effectif ('light'|'dark') à partir
 *   du mode choisi et de celui du téléphone.
 */

// ─── Types ───────────────────────────────────────────────────────────────────

/** Neutre (fiche 041) : un thème clair et uni, sans lueur ni verre. */
export type ModeApparence = 'system' | 'light' | 'dark' | 'neutral';
export type Schema = 'light' | 'dark';

// ─── hexVersRgba ─────────────────────────────────────────────────────────────

/**
 * Convertit une couleur hex (#RGB, #RRGGBB ou #RRGGBBAA) en chaîne rgba().
 *
 * @example
 * hexVersRgba('#D0BCFF', 0.5) → 'rgba(208, 188, 255, 0.50)'
 * hexVersRgba('#FFF')          → 'rgba(255, 255, 255, 1.00)'
 */
export function hexVersRgba(hex: string, alpha: number = 1): string {
  const nettoye = hex.replace('#', '');
  let r: number, g: number, b: number;

  if (nettoye.length === 3) {
    r = parseInt(nettoye[0] + nettoye[0], 16);
    g = parseInt(nettoye[1] + nettoye[1], 16);
    b = parseInt(nettoye[2] + nettoye[2], 16);
  } else if (nettoye.length === 6 || nettoye.length === 8) {
    r = parseInt(nettoye.substring(0, 2), 16);
    g = parseInt(nettoye.substring(2, 4), 16);
    b = parseInt(nettoye.substring(4, 6), 16);
    if (nettoye.length === 8 && alpha === 1) {
      alpha = parseInt(nettoye.substring(6, 8), 16) / 255;
    }
  } else {
    throw new Error(`Format hex invalide : "${hex}"`);
  }

  return `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})`;
}

// ─── avecOpacite ─────────────────────────────────────────────────────────────

/**
 * Raccourci : applique une opacité à une couleur hex.
 * Identique à hexVersRgba, avec un nom plus parlant dans les composants.
 */
export function avecOpacite(hex: string, alpha: number): string {
  return hexVersRgba(hex, alpha);
}

// ─── melangerHex ─────────────────────────────────────────────────────────────

/**
 * Mélange deux couleurs hex : `part` de la seconde dans la première (0 = la première, 1 = la
 * seconde). Donne une couleur hex (#RRGGBB). Sert à teinter les gris sombres du thème (fiche 042).
 *
 * @example
 * melangerHex('#141414', '#3B82F6', 0.06) → '#161B22'
 */
export function melangerHex(base: string, teinte: string, part: number): string {
  const canaux = (hex: string) => {
    const nettoye = hex.replace('#', '');
    return [0, 2, 4].map(i => parseInt(nettoye.substring(i, i + 2), 16));
  };
  const a = canaux(base);
  const b = canaux(teinte);
  return '#' + a.map((valeur, i) => Math.round(valeur + (b[i] - valeur) * part).toString(16).padStart(2, '0')).join('').toUpperCase();
}

// ─── Luminance relative (WCAG 2.1) ──────────────────────────────────────────

/**
 * Calcule la luminance relative d'une couleur hex.
 * Formule WCAG 2.1 : https://www.w3.org/TR/WCAG21/#dfn-relative-luminance
 *
 * @returns Nombre entre 0 (noir) et 1 (blanc).
 */
export function luminance(hex: string): number {
  const nettoye = hex.replace('#', '');
  let r: number, g: number, b: number;

  if (nettoye.length === 3) {
    r = parseInt(nettoye[0] + nettoye[0], 16) / 255;
    g = parseInt(nettoye[1] + nettoye[1], 16) / 255;
    b = parseInt(nettoye[2] + nettoye[2], 16) / 255;
  } else {
    r = parseInt(nettoye.substring(0, 2), 16) / 255;
    g = parseInt(nettoye.substring(2, 4), 16) / 255;
    b = parseInt(nettoye.substring(4, 6), 16) / 255;
  }

  const lineariser = (c: number) =>
    c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);

  return 0.2126 * lineariser(r) + 0.7152 * lineariser(g) + 0.0722 * lineariser(b);
}

// ─── Rapport de contraste WCAG ───────────────────────────────────────────────

/**
 * Calcule le rapport de contraste entre deux couleurs hex.
 * Résultat entre 1 (identiques) et 21 (noir/blanc).
 *
 * @example
 * rapportContraste('#1C1917', '#FBF7F2') → ~15.8
 * rapportContraste('#6B46C1', '#FBF7F2') → ~5.2
 */
export function rapportContraste(hex1: string, hex2: string): number {
  const l1 = luminance(hex1);
  const l2 = luminance(hex2);
  const plusClaire = Math.max(l1, l2);
  const plusSombre = Math.min(l1, l2);
  return (plusClaire + 0.05) / (plusSombre + 0.05);
}

// ─── Cartes sans effet verre (fiche 066 b) ───────────────────────────────────

/** La part de la couleur d'une carte dans son fond pâle. */
export const PART_FOND_PALE = 0.14;

/** L'encre d'un aplat de couleur : blanc ou noir, celui qui se lit le mieux (toujours ≥ 4,5:1). */
export function encreSur(fond: string): string {
  return rapportContraste('#FFFFFF', fond) >= rapportContraste('#000000', fond) ? '#FFFFFF' : '#000000';
}

// ─── accentAdapte ────────────────────────────────────────────────────────────

/**
 * Adapte une couleur d'accent stockée (optimisée sombre) pour l'affichage
 * en mode clair.
 *
 * Stratégie :
 * - En sombre : retourne la couleur originale (identité).
 * - En clair : si la couleur a un contraste < 3:1 sur le fond clair,
 *   on la remplace par la variante « profonde » fournie.
 *   Sinon on garde l'originale.
 *
 * POURQUOI NE PAS MIGRER LES DONNÉES ?
 * Les couleurs sont des données utilisateur (habit.color, planning_blocks.color).
 * Réécrire #D0BCFF en #6B46C1 casserait le rendu sombre.
 * On adapte à l'affichage uniquement.
 *
 * @param stockee   Couleur stockée en base (ex: '#D0BCFF')
 * @param mode      Mode effectif actuel
 * @param fondClair Fond clair de référence (défaut: '#FBF7F2')
 * @param replisProfond Variante profonde pour le clair (défaut: '#6B46C1')
 * @param contrasteMin  Contraste minimum acceptable (défaut: 3.0)
 */
export function accentAdapte(
  stockee: string,
  mode: Schema,
  fondClair: string = '#FBF7F2',
  replisProfond: string = '#6B46C1',
  contrasteMin: number = 3.0,
): string {
  if (mode === 'dark') return stockee;

  const ratio = rapportContraste(stockee, fondClair);
  return ratio >= contrasteMin ? stockee : replisProfond;
}

// ─── schemaEffectif ──────────────────────────────────────────────────────────

/**
 * Détermine le mode effectif (clair ou sombre) à partir du mode choisi par l'utilisateur
 * et de celui du téléphone (fourni par `Appearance.getColorScheme()` ou
 * `useColorScheme()`).
 *
 * @param modeChoisi  'system' | 'light' | 'dark' | 'neutral' — le réglage, en base
 * @param schemaTelephone 'light' | 'dark' | null — le mode du téléphone
 * @returns 'light' | 'dark' — le mode à appliquer
 *
 * @example
 * schemaEffectif('system', 'light')  → 'light'
 * schemaEffectif('system', 'dark')   → 'dark'
 * schemaEffectif('system', null)     → 'dark' (par défaut)
 * schemaEffectif('light', 'dark')    → 'light'
 * schemaEffectif('dark', 'light')    → 'dark'
 */
export function schemaEffectif(
  modeChoisi: ModeApparence,
  schemaTelephone: Schema | 'unspecified' | null | undefined,
): Schema {
  // Neutre est un thème clair pour tout ce qui demande clair ou sombre (fiche 041)
  if (modeChoisi === 'light' || modeChoisi === 'neutral') return 'light';
  if (modeChoisi === 'dark') return 'dark';
  // 'system' : suit le téléphone, 'dark' s'il ne dit rien
  return schemaTelephone === 'light' ? 'light' : 'dark';
}

