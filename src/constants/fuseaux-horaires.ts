/**
 * Les fuseaux proposés quand un proche vit ailleurs que l'utilisateur. Les plus courants : la
 * liste est un raccourci, pas une limite (un fuseau peut encore être tapé par son nom IANA).
 */

import type { AppLanguage } from '../domain/rules/language-rules';

export interface OptionFuseau {
  /** La ville, comme on la dit en français. */
  ville: string;
  /** La ville en anglais, quand elle s'écrit autrement. */
  villeEn?: string;
  /** Le nom IANA, ce qui est rangé. */
  valeur: string;
}

export const FUSEAUX_COURANTS: readonly OptionFuseau[] = [
  { ville: 'Abidjan', valeur: 'Africa/Abidjan' },
  { ville: 'Dakar', valeur: 'Africa/Dakar' },
  { ville: 'Lagos', valeur: 'Africa/Lagos' },
  { ville: 'Kinshasa', valeur: 'Africa/Kinshasa' },
  { ville: 'Casablanca', valeur: 'Africa/Casablanca' },
  { ville: 'Johannesburg', valeur: 'Africa/Johannesburg' },
  { ville: 'Paris', valeur: 'Europe/Paris' },
  { ville: 'Londres', villeEn: 'London', valeur: 'Europe/London' },
  { ville: 'Bruxelles', villeEn: 'Brussels', valeur: 'Europe/Brussels' },
  { ville: 'Berlin', valeur: 'Europe/Berlin' },
  { ville: 'New York', valeur: 'America/New_York' },
  { ville: 'Chicago', valeur: 'America/Chicago' },
  { ville: 'Denver', valeur: 'America/Denver' },
  { ville: 'Los Angeles', valeur: 'America/Los_Angeles' },
  { ville: 'Montréal', villeEn: 'Montreal', valeur: 'America/Toronto' },
  { ville: 'São Paulo', villeEn: 'Sao Paulo', valeur: 'America/Sao_Paulo' },
  { ville: 'Dubaï', villeEn: 'Dubai', valeur: 'Asia/Dubai' },
  { ville: 'Pékin', villeEn: 'Beijing', valeur: 'Asia/Shanghai' },
  { ville: 'Tokyo', valeur: 'Asia/Tokyo' },
  { ville: 'Sydney', valeur: 'Australia/Sydney' },
  { ville: 'UTC', valeur: 'UTC' },
];

/** L'option d'un fuseau rangé, ou null quand il n'est pas dans la liste. */
export function optionFuseau(valeur: string | undefined): OptionFuseau | null {
  return FUSEAUX_COURANTS.find(option => option.valeur === valeur) ?? null;
}

/** La ville d'une option dans la langue affichée. */
export function villeFuseau(option: OptionFuseau, langue: AppLanguage = 'fr'): string {
  return langue === 'en' ? (option.villeEn ?? option.ville) : option.ville;
}

/** « New York » pour un fuseau de la liste, sinon le nom IANA lui-même. */
export function libelleFuseau(valeur: string, langue: AppLanguage = 'fr'): string {
  const option = optionFuseau(valeur);
  return option ? villeFuseau(option, langue) : valeur;
}
