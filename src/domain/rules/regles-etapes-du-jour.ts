/** Les étapes à heure d'un jour du Planning (fiche 069), de la plus tôt à la plus tardive. Pur. */
import { isSameDay } from 'date-fns';

import type { Evenement } from '../entities';
import { instantEtape, pendantLeMoment, type HeureEtape } from './regles-heure-etape';

export interface EtapeDuJour {
  id: string;
  titre: string;
  idMoment: string;
  moment: Evenement;
  instant: Date;
  pendant: boolean;
}

export function etapesDuJourChoisi(
  etapes: readonly { id: string; titre: string; idMoment: string; heure: HeureEtape }[],
  moments: ReadonlyMap<string, Evenement>,
  jour: Date
): EtapeDuJour[] {
  return etapes
    .flatMap(etape => {
      const moment = moments.get(etape.idMoment);
      if (!moment || moment.deletedAt) return [];
      const instant = instantEtape(etape.heure, moment);
      if (!instant || !isSameDay(instant, jour)) return [];
      return [{ id: etape.id, titre: etape.titre, idMoment: etape.idMoment, moment, instant, pendant: pendantLeMoment(instant, moment) }];
    })
    .sort((a, b) => a.instant.getTime() - b.instant.getTime());
}
