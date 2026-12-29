import { IDS_PASTILLES, PASTILLES } from '@/constants/themes-couleurs';
import { encreSur, melangerHex, PART_FOND_PALE, rapportContraste } from '@/utils/couleur';

describe('fiche 066 b — les cartes sans effet verre restent lisibles', () => {
  const textes = { light: '#1C1917', dark: '#E6E1E7' } as const;
  const fonds = { light: '#FFFFFF', dark: '#14141E' } as const;

  describe.each(['light', 'dark'] as const)('%s', mode => {
    it.each(IDS_PASTILLES)('%s : le texte se lit sur le fond pâle et sur l\'aplat', id => {
      const couleur = PASTILLES[id][mode].defaut;
      const pale = melangerHex(fonds[mode], couleur, PART_FOND_PALE);
      expect(rapportContraste(textes[mode], pale)).toBeGreaterThanOrEqual(4.5);
      expect(rapportContraste(encreSur(couleur), couleur)).toBeGreaterThanOrEqual(4.5);
    });
  });
});
