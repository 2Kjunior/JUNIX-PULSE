import { cheminDe, cochesApres, cochesDuDessus, descendantsDe, enfantsDe, remontee, type NoeudEtape } from '../regles-arbre-etapes';

const n = (id: string, parentId: string | null, position = 0, faite = false): NoeudEtape => ({ id, parentId, position, faite });
// code > configurer > (dossier, extensions > eslint) ; puis mettre à jour
const arbre = [n('code', null), n('config', 'code'), n('maj', 'code', 1), n('dossier', 'config'), n('ext', 'config', 1), n('eslint', 'ext')];

describe('des étapes sous les étapes (fiche 065 b)', () => {
  it('lit les enfants, les descendants et le chemin', () => {
    expect(enfantsDe(arbre, 'code').map(e => e.id)).toEqual(['config', 'maj']);
    expect(descendantsDe(arbre, 'config').map(e => e.id)).toEqual(['dossier', 'ext', 'eslint']);
    expect(cheminDe(arbre, 'eslint').map(e => e.id)).toEqual(['code', 'config', 'ext', 'eslint']);
  });

  it('coche tout ce qu’une étape contient, sans cocher le dessus tant qu’il reste quelque chose', () => {
    expect([...cochesApres(arbre, 'config', true)].sort()).toEqual([['config', true], ['dossier', true], ['eslint', true], ['ext', true]]);
  });

  it('coche l’étape du dessus quand la dernière sous-étape est faite, et la décoche ensuite', () => {
    const presque = arbre.map(e => (['config', 'dossier', 'ext', 'eslint'].includes(e.id) ? { ...e, faite: true } : e));
    expect([...cochesApres(presque, 'maj', true)].sort()).toEqual([['code', true], ['maj', true]]);
    expect(cochesApres(presque, 'eslint', false).get('ext')).toBe(false);
    expect(cochesApres(presque, 'eslint', false).get('config')).toBe(false);
    expect(cochesDuDessus(presque, null).size).toBe(0);
  });

  it('remonte une étape juste après son ancienne étape du dessus', () => {
    const r = remontee(arbre, 'dossier')!;
    expect([r.parentId, r.ancienParentId]).toEqual(['code', 'config']);
    expect([...r.positions]).toEqual([['config', 0], ['dossier', 1], ['maj', 2]]);
    expect(remontee(arbre, 'code')).toBeNull();
  });
});
