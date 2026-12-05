/**
 * Tests unitaires pour le système de thème et les hooks globaux (Phase P3 tranche 1).
 *
 * Couverture :
 * - useAppStore.themeMode et setThemeMode.
 * - useTheme() : résolution du mode effectif (dark, light, system).
 * - useThemedStyles() : appel et mémoïsation de makeStyles(theme).
 */

import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';
import { paletteSombre, paletteClaire } from '../constants/palettes';
import { useTheme } from '../hooks/use-theme';
import { useStylesDuTheme } from '../hooks/use-styles-du-theme';
import { useEtatAppli } from '../store/etat-appli';

// Mock de useColorScheme
const mockColorScheme = jest.fn<string | null, []>();
jest.mock('../hooks/use-color-scheme', () => ({
  useColorScheme: () => mockColorScheme(),
}));

function renderHook<T>(hook: () => T) {
  const result = {} as { current: T };
  function TestComponent() {
    result.current = hook();
    return null;
  }
  let root: ReactTestRenderer.ReactTestRenderer;
  act(() => {
    root = ReactTestRenderer.create(React.createElement(TestComponent));
  });
  return {
    result,
    rerender: () => {
      act(() => {
        root.update(React.createElement(TestComponent));
      });
    },
  };
}

describe('Phase P3 — Hooks de thème et Zustand store', () => {
  beforeEach(() => {
    act(() => {
      useEtatAppli.setState({ modeTheme: 'dark' });
    });
    mockColorScheme.mockReturnValue('dark');
  });

  describe('useAppStore — themeMode', () => {
    it('initialise themeMode à "dark" par défaut', () => {
      const mode = useEtatAppli.getState().modeTheme;
      expect(mode).toBe('dark');
    });

    it('setThemeMode met à jour themeMode', () => {
      act(() => {
        useEtatAppli.getState().changerModeTheme('light');
      });
      expect(useEtatAppli.getState().modeTheme).toBe('light');

      act(() => {
        useEtatAppli.getState().changerModeTheme('system');
      });
      expect(useEtatAppli.getState().modeTheme).toBe('system');
    });
  });

  describe('useTheme()', () => {
    it('en mode "dark", retourne la darkPalette même si le système est clair', () => {
      mockColorScheme.mockReturnValue('light');
      act(() => {
        useEtatAppli.setState({ modeTheme: 'dark' });
      });

      const { result } = renderHook(() => useTheme());

      expect(result.current.mode).toBe('dark');
      expect(result.current.estSombre).toBe(true);
      expect(result.current.theme).toBe(paletteSombre);
      expect(result.current.surface.base).toBe(paletteSombre.surface.base);
    });

    it('en mode "light", retourne la lightPalette même si le système est sombre', () => {
      mockColorScheme.mockReturnValue('dark');
      act(() => {
        useEtatAppli.setState({ modeTheme: 'light' });
      });

      const { result } = renderHook(() => useTheme());

      expect(result.current.mode).toBe('light');
      expect(result.current.estSombre).toBe(false);
      expect(result.current.theme).toBe(paletteClaire);
      expect(result.current.surface.base).toBe(paletteClaire.surface.base);
    });

    it('en mode "system", suit le système d\'exploitation', () => {
      act(() => {
        useEtatAppli.setState({ modeTheme: 'system' });
      });

      mockColorScheme.mockReturnValue('light');
      const { result, rerender } = renderHook(() => useTheme());
      expect(result.current.mode).toBe('light');
      expect(result.current.theme).toBe(paletteClaire);

      mockColorScheme.mockReturnValue('dark');
      rerender();
      expect(result.current.mode).toBe('dark');
      expect(result.current.theme).toBe(paletteSombre);
    });

    it('en mode "system" avec système null/unspecified, repli sur "dark"', () => {
      act(() => {
        useEtatAppli.setState({ modeTheme: 'system' });
      });
      mockColorScheme.mockReturnValue(null);

      const { result } = renderHook(() => useTheme());
      expect(result.current.mode).toBe('dark');
      expect(result.current.estSombre).toBe(true);
      expect(result.current.theme).toBe(paletteSombre);
    });
  });

  describe('useThemedStyles()', () => {
    it('exécute makeStyles avec la palette active', () => {
      act(() => {
        useEtatAppli.setState({ modeTheme: 'light' });
      });

      const makeStyles = jest.fn((t) => ({
        container: { backgroundColor: t.surface.base },
      }));

      const { result } = renderHook(() => useStylesDuTheme(makeStyles));

      expect(makeStyles).toHaveBeenCalledWith(paletteClaire);
      expect(result.current.container.backgroundColor).toBe(paletteClaire.surface.base);
    });

    it('recalcule les styles lorsque le thème change', () => {
      act(() => {
        useEtatAppli.setState({ modeTheme: 'dark' });
      });

      const makeStyles = (t: typeof paletteSombre) => ({
        bg: t.surface.base,
      });

      const { result, rerender } = renderHook(() => useStylesDuTheme(makeStyles));
      expect(result.current.bg).toBe(paletteSombre.surface.base);

      act(() => {
        useEtatAppli.setState({ modeTheme: 'light' });
      });
      rerender();
      expect(result.current.bg).toBe(paletteClaire.surface.base);
    });
  });
});
