/**
 * Tests unitaires pour Lot 7 (DEF-16, U-06).
 *
 * Couverture :
 * - makeCalendarStyles : todayBtnDisabled possède une bordure visible et un contraste adapté
 * - makePulseStyles : remplacement des rayures rgba(255,255,255,0.04) par les jetons theme.glass.card et theme.surface.container
 */

import { makeCalendarStyles } from '../styles/tabs/calendar-styles';
import { makePulseStyles } from '../styles/tabs/pulse-styles';
import { paletteSombre, paletteClaire } from '../constants/palettes';

describe('Lot 7 — Barres et composition d\'écran (DEF-16, U-06)', () => {
  describe('Calendar Styles (DEF-16)', () => {
    it('définit todayBtnDisabled avec une bordure visible et un fond thématique en mode sombre', () => {
      const darkStyles = makeCalendarStyles(paletteSombre);
      expect(darkStyles.todayBtnDisabled).toBeDefined();
      expect(darkStyles.todayBtnDisabled.borderColor).toBe(paletteSombre.contour.defaut);
      expect(darkStyles.todayBtnDisabled.opacity).toBeGreaterThanOrEqual(0.7);
      expect(darkStyles.todayBtnDisabled.backgroundColor).not.toBe('transparent');
    });

    it('définit todayBtnDisabled avec une bordure visible et un fond thématique en mode clair', () => {
      const lightStyles = makeCalendarStyles(paletteClaire);
      expect(lightStyles.todayBtnDisabled).toBeDefined();
      expect(lightStyles.todayBtnDisabled.borderColor).toBe(paletteClaire.contour.defaut);
      expect(lightStyles.todayBtnDisabled.opacity).toBeGreaterThanOrEqual(0.7);
      expect(lightStyles.todayBtnDisabled.backgroundColor).toBe(paletteClaire.surface.conteneur);
    });

    it('associe todayBtnTextDisabled à la couleur onSurface.disabled', () => {
      const darkStyles = makeCalendarStyles(paletteSombre);
      const lightStyles = makeCalendarStyles(paletteClaire);
      expect(darkStyles.todayBtnTextDisabled.color).toBe(paletteSombre.texte.desactive);
      expect(lightStyles.todayBtnTextDisabled.color).toBe(paletteClaire.texte.desactive);
    });
  });

  describe('Pulse Styles (DEF-16)', () => {
    it('utilise les jetons theme.glass.card en mode sombre pour moduleCard et statCell', () => {
      const darkStyles = makePulseStyles(paletteSombre);
      expect(darkStyles.moduleCard.backgroundColor).toBe(paletteSombre.verre.carte.backgroundColor);
      expect(darkStyles.moduleCard.borderColor).toBe(paletteSombre.verre.carte.borderColor);
      expect(darkStyles.statCell.backgroundColor).toBe(paletteSombre.verre.carte.backgroundColor);
      expect(darkStyles.statCell.borderColor).toBe(paletteSombre.verre.carte.borderColor);
    });

    it('utilise aussi les jetons theme.glass.card en mode clair pour moduleCard et statCell', () => {
      const lightStyles = makePulseStyles(paletteClaire);
      expect(lightStyles.moduleCard.backgroundColor).toBe(paletteClaire.verre.carte.backgroundColor);
      expect(lightStyles.moduleCard.borderColor).toBe(paletteClaire.verre.carte.borderColor);
      expect(lightStyles.statCell.backgroundColor).toBe(paletteClaire.verre.carte.backgroundColor);
      expect(lightStyles.statCell.borderColor).toBe(paletteClaire.verre.carte.borderColor);
    });

    it('harmonise refuseBtn et emptyCard avec les jetons thématiques', () => {
      const darkStyles = makePulseStyles(paletteSombre);
      expect(darkStyles.refuseBtn.borderColor).toBe(paletteSombre.contour.defaut);
      expect(darkStyles.emptyCard.borderColor).toBe(paletteSombre.contour.defaut);
    });
  });
});
