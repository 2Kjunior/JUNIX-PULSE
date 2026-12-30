/** L'heure d'une étape en court (fiche 069) : « 17:00 » le jour du moment, sinon « ven. 18:00 ». */
import { format, isSameDay, type Locale } from 'date-fns';

import { instantEtape, type BornesMoment, type HeureEtape } from '@/domain/rules/regles-heure-etape';

export function heureCourte(heure: HeureEtape, moment: BornesMoment, locale: Locale): string | null {
  const instant = instantEtape(heure, moment);
  if (!instant) return null;
  return format(instant, isSameDay(instant, new Date(moment.startAt)) ? 'HH:mm' : 'EEE HH:mm', { locale });
}
