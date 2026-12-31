/** L'heure d'une étape en court (fiche 069) : « 17:00 » le jour du moment, sinon « ven. 18:00 ». */
import { format, isSameDay, type Locale } from 'date-fns';

import { instantEtape, type BornesMoment, type HeureEtape } from '@/domain/rules/regles-heure-etape';

export function heureCourte(heure: HeureEtape, moment: BornesMoment | undefined, locale: Locale): string | null {
  const instant = instantEtape(heure, moment);
  if (!instant) return null;
  // Sans chose à heure (un « à faire »), le jour se dit toujours
  // L'heure d'abord (fiche 078) : le jour ne se dit que s'il n'est pas celui de la chose, ou aujourd'hui
  const jourAttendu = moment ? new Date(moment.startAt) : new Date();
  const motif = isSameDay(instant, jourAttendu) ? 'HH:mm' : moment ? 'HH:mm · EEE' : 'HH:mm · EEE d';
  return format(instant, motif, { locale });
}
