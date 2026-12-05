/**
 * Les évènements des agendas du téléphone (Google Agenda, Samsung Agenda…), montrés en lecture
 * seule à côté des rappels. Pure : le service donne ce que le système a rendu, déjà lu.
 * Les noms des champs (title, startDate, allDay…) sont ceux de l'agenda du téléphone : ils restent.
 */

export interface EvenementTelephoneBrut {
  id: string;
  title: string;
  startDate: string | Date;
  endDate: string | Date;
  allDay: boolean;
  location: string | null;
}

export interface EvenementTelephone {
  id: string;
  title: string;
  startAt: Date;
  endAt: Date;
  allDay: boolean;
  location: string | null;
}

/** Les évènements valides, chaque occurrence une fois, triés par début (ceux de la journée entière d'abord). */
export function versEvenementsTelephone(bruts: readonly EvenementTelephoneBrut[]): EvenementTelephone[] {
  const vus = new Set<string>();
  const evenements: EvenementTelephone[] = [];
  for (const element of bruts) {
    const startAt = new Date(element.startDate);
    const endAt = new Date(element.endDate);
    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) continue;
    // Un évènement répété revient une fois par occurrence, avec le même id
    const cle = `${element.id}:${startAt.getTime()}`;
    if (vus.has(cle)) continue;
    vus.add(cle);
    evenements.push({
      id: cle,
      title: element.title.trim() || '—',
      startAt,
      endAt,
      allDay: element.allDay,
      location: element.location?.trim() || null,
    });
  }
  return evenements.sort((a, b) => Number(b.allDay) - Number(a.allDay) || a.startAt.getTime() - b.startAt.getTime());
}

/** Les évènements qui touchent ce jour, de minuit à minuit. */
export function evenementsTelephoneDuJour(evenements: readonly EvenementTelephone[], jour: Date): EvenementTelephone[] {
  const debutJour = new Date(jour);
  debutJour.setHours(0, 0, 0, 0);
  const finJour = new Date(debutJour);
  finJour.setDate(finJour.getDate() + 1);
  return evenements.filter(evenement => evenement.startAt < finJour && evenement.endAt > debutJour);
}
