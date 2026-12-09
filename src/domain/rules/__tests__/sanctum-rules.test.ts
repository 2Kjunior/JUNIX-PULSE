/**
 * Tests unitaires des règles métier du Sanctuaire (Sanctum).
 * Couvre : validation PIN, snippet, filtrage/tri des notes, extraction de dossiers,
 * et validation d'entrée de carnet.
 */

import {
  validerPinSanctuaire,
  extraitNoteSanctuaire,
  filtrerNotesSanctuaire,
  dossiersUniques,
  validerNoteSanctuaire,
  DOSSIERS_SANCTUAIRE_DEFAUT,
  type NoteSanctuaire,
} from '../regles-sanctuaire';

// ────────────────────────────────────────────────────────────────────────────
// validateSanctumPin
// ────────────────────────────────────────────────────────────────────────────
describe('validateSanctumPin', () => {
  it('rejette un PIN vide', () => {
    expect(validerPinSanctuaire('')).toEqual({
      valid: false,
      error: 'Le code PIN ne peut pas être vide',
    });
  });

  it('rejette un PIN uniquement composé d\'espaces', () => {
    expect(validerPinSanctuaire('   ')).toEqual({
      valid: false,
      error: 'Le code PIN ne peut pas être vide',
    });
  });

  it('rejette un PIN contenant des lettres', () => {
    expect(validerPinSanctuaire('12ab')).toEqual({
      valid: false,
      error: 'Le code PIN doit comporter uniquement des chiffres',
    });
  });

  it('rejette un PIN contenant des caractères spéciaux', () => {
    expect(validerPinSanctuaire('12-34')).toEqual({
      valid: false,
      error: 'Le code PIN doit comporter uniquement des chiffres',
    });
  });

  it('rejette un PIN de moins de 4 chiffres', () => {
    expect(validerPinSanctuaire('123')).toEqual({
      valid: false,
      error: 'Le code PIN doit contenir au moins 4 chiffres',
    });
  });

  it('rejette un PIN de plus de 8 chiffres', () => {
    expect(validerPinSanctuaire('123456789')).toEqual({
      valid: false,
      error: 'Le code PIN ne peut pas dépasser 8 chiffres',
    });
  });

  it('accepte un PIN de 4 chiffres', () => {
    expect(validerPinSanctuaire('1234')).toEqual({ valid: true });
  });

  it('accepte un PIN de 6 chiffres', () => {
    expect(validerPinSanctuaire('987654')).toEqual({ valid: true });
  });

  it('accepte un PIN de 8 chiffres', () => {
    expect(validerPinSanctuaire('12345678')).toEqual({ valid: true });
  });
});

// ────────────────────────────────────────────────────────────────────────────
// formatSanctumSnippet
// ────────────────────────────────────────────────────────────────────────────
describe('formatSanctumSnippet', () => {
  it('retourne une chaîne vide pour un contenu vide', () => {
    expect(extraitNoteSanctuaire('')).toBe('');
  });

  it('retourne le contenu intact si inférieur à maxLength', () => {
    expect(extraitNoteSanctuaire('Bonjour le monde')).toBe('Bonjour le monde');
  });

  it('tronque le contenu avec des points de suspension', () => {
    const long = 'A'.repeat(120);
    const result = extraitNoteSanctuaire(long, 90);
    expect(result.length).toBeLessThanOrEqual(93); // 90 + '...'
    expect(result.endsWith('...')).toBe(true);
  });

  it('remplace les sauts de ligne multiples par un espace', () => {
    expect(extraitNoteSanctuaire('Ligne 1\n\n\nLigne 2')).toBe('Ligne 1 Ligne 2');
  });

  it('respecte le maxLength personnalisé', () => {
    const result = extraitNoteSanctuaire('ABCDEFGHIJ', 5);
    expect(result).toBe('ABCDE...');
  });
});

// ────────────────────────────────────────────────────────────────────────────
// filterSanctumNotes
// ────────────────────────────────────────────────────────────────────────────
describe('filterSanctumNotes', () => {
  const now = new Date().toISOString();
  const yesterday = new Date(Date.now() - 86400000).toISOString();
  const twoDaysAgo = new Date(Date.now() - 172800000).toISOString();

  const mockNotes: NoteSanctuaire[] = [
    { id: '1', title: 'Code bancaire', content: 'Mon code est 1234', folder: 'Coffre', created_at: twoDaysAgo, updated_at: now },
    { id: '2', title: 'Idée startup', content: 'Créer une app de jardinage', folder: 'Idées', created_at: twoDaysAgo, updated_at: yesterday },
    { id: '3', title: 'Journal perso', content: 'Bonne journée au parc', folder: 'Personnel', created_at: twoDaysAgo, updated_at: twoDaysAgo },
  ];

  it('retourne toutes les notes sans filtres', () => {
    const result = filtrerNotesSanctuaire(mockNotes);
    expect(result).toHaveLength(3);
  });

  it('filtre par dossier', () => {
    const result = filtrerNotesSanctuaire(mockNotes, '', 'Coffre');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('filtre par recherche textuelle dans le titre', () => {
    const result = filtrerNotesSanctuaire(mockNotes, 'bancaire');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('filtre par recherche textuelle dans le contenu', () => {
    const result = filtrerNotesSanctuaire(mockNotes, 'jardinage');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('2');
  });

  it('filtre par recherche dans le nom du dossier', () => {
    const result = filtrerNotesSanctuaire(mockNotes, 'personnel');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('3');
  });

  it('combine filtre dossier et recherche', () => {
    const result = filtrerNotesSanctuaire(mockNotes, 'code', 'Coffre');
    expect(result).toHaveLength(1);
    expect(result[0].id).toBe('1');
  });

  it('retourne un tableau vide si aucun résultat', () => {
    const result = filtrerNotesSanctuaire(mockNotes, 'xyz inexistant');
    expect(result).toHaveLength(0);
  });

  it('trie par date de mise à jour décroissante', () => {
    const result = filtrerNotesSanctuaire(mockNotes);
    expect(result[0].id).toBe('1'); // now
    expect(result[1].id).toBe('2'); // yesterday
    expect(result[2].id).toBe('3'); // twoDaysAgo
  });

  it('est insensible à la casse pour la recherche', () => {
    const result = filtrerNotesSanctuaire(mockNotes, 'CODE');
    expect(result.length).toBeGreaterThanOrEqual(1);
  });

  it('ignore les espaces avant/après la recherche', () => {
    const result = filtrerNotesSanctuaire(mockNotes, '  bancaire  ');
    expect(result).toHaveLength(1);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// extractUniqueFolders
// ────────────────────────────────────────────────────────────────────────────
describe('extractUniqueFolders', () => {
  it('retourne les dossiers de base précédés de Tous', () => {
    const result = dossiersUniques([]);
    expect(result[0]).toBe('Tous');
    expect(result.length).toBe(DOSSIERS_SANCTUAIRE_DEFAUT.length + 1);
  });

  it('ajoute les dossiers personnalisés sans doublons', () => {
    const notes: NoteSanctuaire[] = [
      { id: '1', title: '', content: '', folder: 'Voyages', created_at: '', updated_at: '' },
      { id: '2', title: '', content: '', folder: 'Général', created_at: '', updated_at: '' },
    ];
    const result = dossiersUniques(notes);
    expect(result).toContain('Voyages');
    // Pas de doublon pour 'Général'
    expect(result.filter((f) => f === 'Général')).toHaveLength(1);
  });

  it('ignore les dossiers vides ou composés uniquement d\'espaces', () => {
    const notes: NoteSanctuaire[] = [
      { id: '1', title: '', content: '', folder: '', created_at: '', updated_at: '' },
      { id: '2', title: '', content: '', folder: '   ', created_at: '', updated_at: '' },
    ];
    const result = dossiersUniques(notes);
    // Seuls les dossiers de base + 'Tous'
    expect(result.length).toBe(DOSSIERS_SANCTUAIRE_DEFAUT.length + 1);
  });
});

// ────────────────────────────────────────────────────────────────────────────
// validateSanctumNoteInput
// ────────────────────────────────────────────────────────────────────────────
describe('validateSanctumNoteInput', () => {
  it('rejette un carnet totalement vide', () => {
    expect(validerNoteSanctuaire('', '')).toEqual({
      valid: false,
      error: 'Le carnet ne peut pas être entièrement vide',
    });
  });

  it('rejette un carnet avec uniquement des espaces', () => {
    expect(validerNoteSanctuaire('   ', '   ')).toEqual({
      valid: false,
      error: 'Le carnet ne peut pas être entièrement vide',
    });
  });

  it('accepte un carnet avec un titre seul', () => {
    expect(validerNoteSanctuaire('Mon carnet', '')).toEqual({ valid: true });
  });

  it('accepte un carnet avec un contenu seul', () => {
    expect(validerNoteSanctuaire('', 'Du texte ici')).toEqual({ valid: true });
  });

  it('accepte un carnet avec titre et contenu', () => {
    expect(validerNoteSanctuaire('Titre', 'Contenu')).toEqual({ valid: true });
  });
});
