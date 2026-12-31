/** Fiche 078 — la page d'une chose supprimée dit pourquoi, et ramène à l'accueil. */

import React from 'react';
import ReactTestRenderer, { act } from 'react-test-renderer';

import { ChoseDisparue } from '../components/feedback/ChoseDisparue';
import { ErrorState } from '../components/feedback/States';

const mockReplace = jest.fn();
jest.mock('expo-router', () => ({ useRouter: () => ({ replace: mockReplace }) }));

describe('ChoseDisparue', () => {
  it("ramène à l'accueil", () => {
    let vue: ReactTestRenderer.ReactTestRenderer;
    act(() => {
      vue = ReactTestRenderer.create(<ChoseDisparue />);
    });
    act(() => vue!.root.findByType(ErrorState).props.onRetry());
    expect(mockReplace).toHaveBeenCalledWith('/');
  });
});
