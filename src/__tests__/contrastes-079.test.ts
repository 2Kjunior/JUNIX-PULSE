/**
 * Fiche 079, lot C : en clair, les couleurs d'état se lisent (4,5 au moins) sur les fonds de
 * l'application et sur leur propre teinte pâle.
 */
import { paletteClaire, neutreDe } from '../constants/palettes';
import { rapportContraste, melangerHex, PART_FOND_PALE } from '../utils/couleur';

const neutre = neutreDe(paletteClaire);
const FONDS = [paletteClaire.surface.base, paletteClaire.surface.conteneur, neutre.surface.base, '#FFFFFF'];
const ENCRES: [string, string][] = [
  ['Fait', paletteClaire.succes.defaut],
  ['En retard', paletteClaire.priorite.HIGH],
  ['Urgent', paletteClaire.priorite.URGENT],
  ['Erreur', paletteClaire.erreur.defaut],
];

test.each(ENCRES)('%s (%s) se lit sur les fonds et sur sa teinte', (_nom, encre) => {
  const rapports = FONDS.flatMap((fond) => [fond, melangerHex(fond, encre, PART_FOND_PALE)])
    .map((fond) => rapportContraste(encre, fond));
  expect(Math.min(...rapports)).toBeGreaterThanOrEqual(4.5);
});

test('le texte grisé se lit aussi sur les cartes', () => {
  for (const palette of [paletteClaire, neutre]) {
    for (const fond of [palette.surface.base, palette.surface.conteneur]) {
      expect(rapportContraste(palette.texte.desactive, fond)).toBeGreaterThanOrEqual(4.5);
    }
  }
});
