/**
 * Fiche 079, lot B : aucune zone à toucher n'annonce moins de 48 dans son style.
 */
// Le projet ne donne pas les types de Node aux tests : on les déclare, comme app-icons.test.ts
declare const __dirname: string;
const path = require('path');
const { zonesTropPetites } = require('../../scripts/zones-a-toucher');

test('les zones à toucher font au moins 48', () => {
  const zones: { fichier: string; ligne: number; noms: string[] }[] = zonesTropPetites(path.join(__dirname, '..'));
  expect(zones.map((z) => `${path.basename(z.fichier)}:${z.ligne} ${z.noms.join(',')}`)).toEqual([]);
});
