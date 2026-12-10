/**
 * « En faire une habitude » (étude 001, 15.2 ; fiche 020) : ce qui revient souvent devient une
 * habitude, si l'utilisateur le veut. Un rappel répété chaque jour ou chaque semaine, ou une tâche
 * faite au moins 3 fois en 14 jours, et pas déjà une habitude. Une proposition à la fois. Pur :
 * testé seul. Les clés de `proposedData` restent : elles sont rangées en base avec la proposition.
 */

import type { SuggestionCandidate } from './mascot-candidate-rules';

export const HABITUDE_MIN_TACHES = 3;
export const HABITUDE_FENETRE_JOURS = 14;

export interface RappelRepete {
  id: string;
  title: string;
  /** "HH:mm" */
  time: string;
  frequency: 'DAILY' | 'WEEKLY';
}

export interface TacheFaite {
  id: string;
  title: string;
  completedAt: string;
}

/** Un titre tel qu'il est comparé : minuscules, sans accents, espaces simples. */
export function simplifierTitre(title: string): string {
  return title
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

export function propositionsHabitude({
  maintenant,
  rappelsRepetes = [],
  tachesFaitesRecentes = [],
  titresHabitudes = [],
}: {
  maintenant: Date;
  rappelsRepetes?: readonly RappelRepete[];
  tachesFaitesRecentes?: readonly TacheFaite[];
  titresHabitudes?: readonly string[];
}): SuggestionCandidate[] {
  const habitudes = new Set(titresHabitudes.map(simplifierTitre));

  // Un rappel qui se répète : l'habitude sonne à la même heure, et le remplace
  const rappel = rappelsRepetes.find(element => !habitudes.has(simplifierTitre(element.title)));
  if (rappel) {
    return [
      {
        type: 'MAKE_HABIT',
        targetId: `reminder:${rappel.id}`,
        targetType: 'reminder',
        title: `Faire de "${rappel.title}" une habitude`,
        explanation: 'Ce rappel revient souvent. Pulse peut en faire une habitude qui sonne à la même heure, et retirer le rappel répété.',
        proposedData: JSON.stringify({
          title: rappel.title,
          source: 'reminder',
          reminderId: rappel.id,
          frequency: rappel.frequency,
          targetDaysPerWeek: rappel.frequency === 'WEEKLY' ? 1 : undefined,
          time: rappel.time,
        }),
      },
    ];
  }

  // Une tâche faite souvent : le même titre au moins 3 fois en 14 jours
  const depuis = maintenant.getTime() - HABITUDE_FENETRE_JOURS * 24 * 60 * 60 * 1000;
  const groupes = new Map<string, TacheFaite[]>();
  for (const tache of tachesFaitesRecentes) {
    const faiteLe = new Date(tache.completedAt).getTime();
    if (Number.isNaN(faiteLe) || faiteLe < depuis || faiteLe > maintenant.getTime()) continue;
    const cle = simplifierTitre(tache.title);
    if (!cle || habitudes.has(cle)) continue;
    groupes.set(cle, [...(groupes.get(cle) ?? []), tache]);
  }
  const souvent = [...groupes.values()]
    .filter(groupe => groupe.length >= HABITUDE_MIN_TACHES)
    .sort((a, b) => b.length - a.length)[0];
  if (!souvent) return [];
  const derniere = [...souvent].sort((a, b) => b.completedAt.localeCompare(a.completedAt))[0];
  return [
    {
      type: 'MAKE_HABIT',
      targetId: `task:${simplifierTitre(derniere.title)}`,
      targetType: 'task',
      title: `Faire de "${derniere.title}" une habitude`,
      explanation: `Cette chose à faire a été faite ${souvent.length} fois en ${HABITUDE_FENETRE_JOURS} jours. En faire une habitude ?`,
      proposedData: JSON.stringify({
        title: derniere.title,
        source: 'task',
        frequency: 'WEEKLY',
        targetDaysPerWeek: Math.min(7, Math.ceil(souvent.length / 2)),
      }),
    },
  ];
}
