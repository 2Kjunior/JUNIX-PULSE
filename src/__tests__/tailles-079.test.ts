/**
 * Fiche 079, lot D : aucun texte sous 12. Seule exception, validée : le contenu des petites
 * cartes de la vue Semaine, à 10 (les vues Journée et Agenda le montrent en grand).
 */
// Le projet ne donne pas les types de Node aux tests : on les déclare, comme app-icons.test.ts
declare const __dirname: string;
const fs = require('fs');
const path = require('path');

const PETITES_CARTES: Record<string, string[]> = {
  'PlanningCard.tsx': ['tinyTitle', 'tinyNote'],
  'WeeklyTimetableGrid.tsx': ['allDayTaskPillText', 'backgroundBlockTitle', 'reminderPillText', 'blockTitle', 'timeBadgeText'],
};

function fichiers(dossier: string): string[] {
  return fs.readdirSync(dossier, { withFileTypes: true }).flatMap((e: { name: string; isDirectory: () => boolean }) => {
    const chemin = path.join(dossier, e.name);
    if (e.isDirectory()) return e.name === '__tests__' ? [] : fichiers(chemin);
    return /\.tsx?$/.test(e.name) ? [chemin] : [];
  });
}

test('aucun texte sous 12, sauf 10 sur les petites cartes de la Semaine', () => {
  const trop: string[] = [];
  for (const chemin of fichiers(path.join(__dirname, '..'))) {
    const nom: string = path.basename(chemin);
    let style = '';
    fs.readFileSync(chemin, 'utf8').split('\n').forEach((ligne: string, i: number) => {
      style = /^\s*(\w+):\s*\{/.exec(ligne)?.[1] ?? style;
      for (const trouve of ligne.matchAll(/fontSize:\s*(\d+(?:\.\d+)?)/g)) {
        const taille = Number(trouve[1]);
        const permise = PETITES_CARTES[nom]?.includes(style) ? 10 : 12;
        if (taille < permise) trop.push(`${nom}:${i + 1} ${style} ${taille}`);
      }
    });
  }
  expect(trop).toEqual([]);
});
