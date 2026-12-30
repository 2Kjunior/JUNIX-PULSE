/** L'heure d'une étape en court (fiche 069) : « 17:00 » le jour du moment, sinon « ven. 18:00 ». */
import { format, isSameDay, type Locale } from 'date-fns';

import { instantEtape, type BornesMoment, type HeureEtape } from '@/domain/rules/regles-heure-etape';

export function heureCourte(heure: HeureEtape, moment: BornesMoment | undefined, locale: Locale): string | null {
  const instant = instantEtape(heure, moment);
  if (!instant) return null;
  // Sans chose à heure (un « à faire »), le jour se dit toujours
  const motif = !moment ? 'EEE d, HH:mm' : isSameDay(instant, new Date(moment.startAt)) ? 'HH:mm' : 'EEE HH:mm';
  return format(instant, motif, { locale });
}
