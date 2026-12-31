/**
 * Le formulaire unique (étude 002, sections 8 et 9 ; fiches 063 et 064). On écrit ce qu'il y a à
 * faire, on répond à « Quand ? », et l'appli range la chose toute seule : une tâche, un rappel ou
 * un moment (règles dans domain/rules/regles-formulaire-unique). L'en-tête et la couleur suivent
 * la réponse ; ce qui a été tapé reste quand on change de réponse.
 * Le même formulaire modifie une chose enregistrée (`modification`, fiche 064) : il s'ouvre rempli.
 * Fiche 064 c : une autre réponse à « Quand ? » la change de sorte (« Changer en… ») ; un encadré
 * dit ce qui est gardé et ce qui se perd, et le bouton dit « Changer ». Une chose faite, et un
 * rappel répété pour le Moment, gardent leurs réponses estompées (domain/rules/regles-changer-en).
 * Fiche 064 b : « À faire | Moment » en haut, « Quand ? » à trois réponses pour un À faire, la
 * ligne « Dire ou écrire une phrase », et « Refaire » (`copie`) : rempli, mais une chose nouvelle.
 */

import { Ionicons } from '@expo/vector-icons';
import { addHours, format } from 'date-fns';
import { router } from 'expo-router';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import DateTimePickerModal from 'react-native-modal-datetime-picker';

import {
  ChoiceChips,
  LignePhrase,
  DictatedInput,
  FieldLabel,
  FormSection,
  FormShell,
  MoreOptions,
  SwitchRow,
  type Choice,
  type IconName,
} from '@/components/create/form/FormBricks';
import { CardColorField } from '@/components/create/form/CardColorField';
import { DurationField, useDurationLabel } from '@/components/create/form/DurationField';
import { PriorityField } from '@/components/create/form/PriorityField';
import { LoadingState } from '@/components/feedback/States';
import { PersonField } from '@/components/people/PersonField';
import { TagField } from '@/components/tags/TagField';
import { DeadlineField } from '@/components/tasks/DeadlineField';
import { couleurCarte } from '@/constants/familles';
import { momentAlerte, OPTIONS_DEPART, paramHeure, paramJour } from '@/constants/formulaires';
import { ALLURES_MOMENTS } from '@/constants/sortes-moments';
import { Espacement, Rayon } from '@/constants/theme';
import type { IdCouleur } from '@/constants/themes-couleurs';
import {
  NIVEAU_SANS_SONNERIE,
  type Personne,
  type PrioriteRappel,
  type Rappel,
  type SorteElement,
  type SorteEvenement,
  type SorteMoment,
  type StatutTache,
} from '@/domain/entities';
import { aFaireDepuisPhrase, momentDepuisPhrase, quandDepuisPhrase } from '@/domain/rules/regles-dictee-formulaire';
import {
  champsPlusUnique,
  estSansSonnerie,
  familleDepuisQuand,
  heureParDefaut,
  jourPropose,
  joursRapides,
  mePrevenirAuDepart,
  mePrevenirVisible,
  jourDeLaCopie,
  ouvertureFormulaire,
  quandApresBascule,
  quandDeLaSorte,
  reponseDansSorte,
  REPONSES_A_FAIRE,
  sonnera,
  sorteDepuisQuand,
  type ChampPlusUnique,
  type ReponseQuand,
} from '@/domain/rules/regles-formulaire-unique';
import {
  aChoisirDuChangement,
  famillesEnModifiant,
  pertesDuChangement,
  quandDuChangement,
  raisonDuVerrou,
  reponsesEnModifiant,
  type CeQuElleAvait,
  type EtatDeLaChose,
  type Perte,
} from '@/domain/rules/regles-changer-en';
import { heureAlerteRefusee, statutTacheApresModif } from '@/domain/rules/regles-modification';
import { sansSonnerie } from '@/domain/rules/regles-niveau-notif';
import { devinerSorteMoment, SORTES_MOMENTS } from '@/domain/rules/regles-sortes-moments';
import { loadMomentForEdit, loadTodoForEdit } from '@/features/create/edit-loaders';
import { routeDetail } from '@/features/create/new-item-route';
import { offerExactAlarmsForConfirmation } from '@/features/reminders/offer-exact-alarms';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useDateLocale, useLanguage, useT, type MessageKey } from '@/i18n';
import { ChangementSorteRepository } from '@/repositories/changement-sorte-repository';
import { PersonRepository } from '@/repositories/person-repository';
import { useEtatAppli } from '@/store/etat-appli';
import { makeFormStyles } from '@/styles/common/form-styles';
import { changerDeSorte } from '@/use-cases/changer-sorte-use-cases';
import { EventUseCases } from '@/use-cases/event-use-cases';
import { createReminder, updateReminder } from '@/use-cases/reminder-use-cases';
import { TaskUseCases } from '@/use-cases/task-use-cases';

type SorteActionRappel = Rappel['actionType'];
type Repetition = 'DAILY' | 'WEEKLY' | 'MONTHLY';

const PRIORITES: readonly { value: PrioriteRappel; labelKey: MessageKey }[] = [
  { value: 'LOW', labelKey: 'form.priority.low' },
  { value: 'NORMAL', labelKey: 'priority.normal' },
  { value: 'HIGH', labelKey: 'priority.high' },
  { value: 'URGENT', labelKey: 'form.priority.urgentF' },
];

const ACTIONS: readonly { value: SorteActionRappel; labelKey: MessageKey; icon: IconName }[] = [
  { value: 'NONE', labelKey: 'form.none', icon: 'remove-outline' },
  { value: 'CALL', labelKey: 'people.call', icon: 'call-outline' },
  { value: 'MESSAGE', labelKey: 'reminders.action.MESSAGE', icon: 'chatbubble-outline' },
  { value: 'EMAIL', labelKey: 'reminders.action.EMAIL', icon: 'mail-outline' },
  { value: 'MEET', labelKey: 'remNew.action.meet', icon: 'people-outline' },
  { value: 'TASK', labelKey: 'reminders.action.TASK', icon: 'checkmark-outline' },
];

const REPETITIONS: readonly { value: Repetition; labelKey: MessageKey }[] = [
  { value: 'DAILY', labelKey: 'remNew.daily' },
  { value: 'WEEKLY', labelKey: 'remNew.weekly' },
  { value: 'MONTHLY', labelKey: 'remNew.monthly' },
];

const LIBELLES_QUAND: Readonly<Record<ReponseQuand, { labelKey: MessageKey; icon: IconName }>> = {
  none: { labelKey: 'unique.when.none', icon: 'file-tray-outline' },
  day: { labelKey: 'unique.when.day', icon: 'today-outline' },
  time: { labelKey: 'unique.when.time', icon: 'time-outline' },
  range: { labelKey: 'unique.when.range', icon: 'swap-horizontal-outline' },
};

const deuxChiffres = (valeur: number) => String(valeur).padStart(2, '0');
const horloge = (heure: { hour: number; minute: number }) => `${deuxChiffres(heure.hour)}:${deuxChiffres(heure.minute)}`;

export interface FormulaireUniqueProps {
  /** Le jour d'où l'on vient (un jour du Planning), 'AAAA-MM-JJ'. */
  jourParDefaut?: string;
  /** L'heure du créneau touché dans le Planning (0 à 23) : « De … à … » sur une heure. */
  heureParDefautParam?: string;
  /** Ouvert depuis la page d'une personne : c'est déjà avec elle. */
  personId?: string;
  /** Ouvert depuis « Rappels » : Me prévenir est allumé. */
  alerte?: boolean;
  /** La réponse à « Quand ? » choisie par la route (fiche 064). */
  quandInitial?: ReponseQuand;
  /** Une chose enregistrée à modifier (fiche 064) plutôt qu'une nouvelle. */
  modification?: { sorte: SorteElement; id: string };
  /** Refaire (fiche 064 b) : rempli comme cette chose, mais enregistré comme une nouvelle. */
  copie?: { sorte: SorteElement; id: string };
  /** « Changer en… » (fiche 064 c) : la modification s'ouvre déjà sur cette sorte. */
  changerVers?: SorteElement;
  /** Ouvert depuis la page de la chose : après un changement, la page de la nouvelle sorte la remplace. */
  depuisDetail?: boolean;
}

export function FormulaireUnique({
  jourParDefaut,
  heureParDefautParam,
  personId,
  alerte,
  quandInitial,
  modification,
  copie,
  changerVers,
  depuisDetail = false,
}: FormulaireUniqueProps) {
  const t = useT();
  const language = useLanguage();
  const dateLocale = useDateLocale();
  const { palette } = useTheme();
  const formStyles = useStylesDuTheme(makeFormStyles);
  const { afficherBandeau, fuseauHoraire } = useEtatAppli();

  const maintenant = useMemo(() => new Date(), []);
  const { aujourdhui, demain, lundiProchain } = joursRapides(maintenant);
  const jourParam = paramJour(jourParDefaut);
  const heureParam = paramHeure(heureParDefautParam);
  const ouverture = ouvertureFormulaire({ jour: jourParam, heure: heureParam, alerte, quand: quandInitial });

  // ─── Ce qui est écrit ────────────────────────────────────────────────────────────────
  const [titre, setTitre] = useState('');
  const [notes, setNotes] = useState('');
  const [erreurTitre, setErreurTitre] = useState('');

  // ─── Quand ? ─────────────────────────────────────────────────────────────────────────
  const [quand, setQuand] = useState<ReponseQuand>(ouverture.quand);
  const [mePrevenir, setMePrevenir] = useState(ouverture.mePrevenir);
  // Le jour pour « Un jour » et « À une heure », et le jour du début d'un moment
  const [jour, setJour] = useState(() =>
    heureParam === undefined && (jourParam ?? aujourdhui) === aujourdhui ? jourPropose(ouverture.quand, maintenant) : (jourParam ?? aujourdhui)
  );
  // Tant que le jour n'est pas choisi, il suit la réponse à « Quand ? » (le soir après 23 h)
  const jourTouche = useRef(jourParam !== undefined);
  // L'heure : de l'alerte, de « À une heure », ou du début d'un moment. Elle suit le jour tant
  // qu'on ne l'a pas choisie (l'heure suivante aujourd'hui, 9:00 un autre jour)
  const [heure, setHeure] = useState(() =>
    heureParam !== undefined ? { hour: heureParam, minute: 0 } : heureParDefaut(jourParam ?? aujourdhui, maintenant)
  );
  const [heureChoisie, setHeureChoisie] = useState(heureParam !== undefined);
  const debut = momentAlerte(jour, heure, maintenant);
  // La fin d'un moment : une heure après le début, au départ
  const [fin, setFin] = useState(() => addHours(debut, 1));

  // ─── Me prévenir ─────────────────────────────────────────────────────────────────────
  const [priorite, setPriorite] = useState<PrioriteRappel>('NORMAL');
  const [action, setAction] = useState<SorteActionRappel>('NONE');
  const [repeter, setRepeter] = useState(false);
  // null : une répétition enregistrée que le formulaire ne sait pas montrer (tous les 3 jours…),
  // gardée telle quelle tant qu'on n'en choisit pas une autre
  const [repetition, setRepetition] = useState<Repetition | null>('DAILY');
  const [repetitionTouchee, setRepetitionTouchee] = useState(false);
  const [aConfirmer, setAConfirmer] = useState(false);

  // ─── Un moment ───────────────────────────────────────────────────────────────────────
  const [sorteMoment, setSorteMoment] = useState<SorteMoment>('other');
  const [sorteChoisie, setSorteChoisie] = useState(false);
  const [disponibilite, setDisponibilite] = useState<SorteEvenement>('BUSY');
  const [lieu, setLieu] = useState('');
  const [trajet, setTrajet] = useState(0);

  // ─── Plus d'options, avec qui ────────────────────────────────────────────────────────
  const [echeance, setEcheance] = useState<string | undefined>(undefined);
  const [duree, setDuree] = useState<number | undefined>(undefined);
  const [sousTaches, setSousTaches] = useState<string[]>([]);
  const [sousTacheSaisie, setSousTacheSaisie] = useState('');
  const [saisieOuverte, setSaisieOuverte] = useState(false);
  const [personIds, setPersonIds] = useState<string[]>(() => (personId ? [personId] : []));
  const [tagIds, setTagIds] = useState<string[]>([]);
  const [couleur, setCouleur] = useState<IdCouleur | null>(null);

  const [selecteur, setSelecteur] = useState<'jour' | 'heure' | 'debut' | 'fin' | null>(null);
  const [enregistrement, setEnregistrement] = useState(false);
  const [personnes, setPersonnes] = useState<Personne[]>([]);
  const [compris, setCompris] = useState<string[]>([]);
  const dureeLibelle = useDurationLabel();

  useEffect(() => {
    PersonRepository.findAll()
      .then(setPersonnes)
      .catch(() => {});
  }, []);

  // ─── Modifier : ce qui est enregistré, lu une fois (fiche 064) ───────────────────────
  // La chose lue : celle qu'on modifie, ou celle qu'on refait (fiche 064 b)
  const source = modification ?? copie;
  const [pret, setPret] = useState(!source);
  const [avisSorte, setAvisSorte] = useState(false);
  const enregistre = useRef<{ heure: Date | null; statut: StatutTache | null }>({ heure: null, statut: null });
  // « Changer en… » (fiche 064 c) : ce que la chose peut devenir, ce qu'elle avait, ses étapes
  const [etat, setEtat] = useState<EtatDeLaChose>({ fait: false, repete: false });
  const avait = useRef<CeQuElleAvait>({ sonne: false, repete: false, action: false, aConfirmer: false, sorteMoment: false, trajet: false });
  const [etapes, setEtapes] = useState(0);
  useEffect(() => {
    if (!source) return;
    let actif = true;
    const introuvable = source.sorte === 'event' ? 'eventDetail.notFound' : source.sorte === 'reminder' ? 'remDetail.notFound' : 'taskDetail.notFound';
    // Refaire : le même jour s'il est à venir, aujourd'hui s'il est passé ; l'heure et la durée restent
    const jourLu = (lu: string | null | undefined) => (copie ? jourDeLaCopie(lu, aujourdhui) : lu ?? aujourdhui);
    const lire = async () => {
      if (source.sorte === 'event') {
        const valeurs = await loadMomentForEdit(source.id);
        if (!actif) return;
        if (!valeurs) throw new Error(introuvable);
        const jourDebut = jourLu(format(valeurs.startAt, 'yyyy-MM-dd'));
        const heureDebut = { hour: valeurs.startAt.getHours(), minute: valeurs.startAt.getMinutes() };
        setTitre(valeurs.title);
        setNotes(valeurs.notes);
        setJour(jourDebut);
        setHeure(heureDebut);
        setFin(new Date(momentAlerte(jourDebut, heureDebut, new Date()).getTime() + (valeurs.endAt.getTime() - valeurs.startAt.getTime())));
        setLieu(valeurs.location);
        setTrajet(valeurs.travelBufferMinutes);
        setDisponibilite(valeurs.type);
        setSorteMoment(valeurs.momentKind);
        setPriorite(valeurs.priority);
        setCouleur(valeurs.color);
        setPersonIds(valeurs.personIds);
        setTagIds(valeurs.tagIds);
        setQuand('range');
        setMePrevenir(!sansSonnerie(valeurs));
        const etatLu = { fait: false, repete: false };
        setEtat(etatLu);
        avait.current = {
          sonne: !sansSonnerie(valeurs),
          repete: false,
          action: false,
          aConfirmer: false,
          sorteMoment: valeurs.momentKind !== 'other',
          trajet: valeurs.travelBufferMinutes > 0,
        };
        if (modification) {
          const debutLu = momentAlerte(jourDebut, heureDebut, new Date());
          ouvrirLeChangement(etatLu, { jour: jourDebut, heure: heureDebut, debut: debutLu, sonne: !sansSonnerie(valeurs), duree: undefined });
        }
      } else {
        const valeurs = await loadTodoForEdit({ kind: source.sorte, id: source.id });
        if (!actif) return;
        if (!valeurs) throw new Error(introuvable);
        setTitre(valeurs.title);
        setNotes(valeurs.notes);
        setJour(jourLu(valeurs.day));
        setHeure(valeurs.time);
        setPriorite(valeurs.priority);
        setAction(valeurs.actionType);
        setRepeter(valeurs.repeat);
        setRepetition(valeurs.repeat ? valeurs.recurrence : 'DAILY');
        setAConfirmer(valeurs.confirm);
        setEcheance(valeurs.dueDate);
        setDuree(valeurs.estimatedMinutes);
        setCouleur(valeurs.color);
        setLieu(valeurs.location);
        setPersonIds(valeurs.personIds);
        setTagIds(valeurs.tagIds);
        setQuand(quandDeLaSorte(source.sorte, Boolean(valeurs.day)));
        setMePrevenir(source.sorte === 'reminder' && !sansSonnerie(valeurs));
        if (modification) enregistre.current = { heure: valeurs.scheduledAt, statut: valeurs.status };
        const etatLu = { fait: valeurs.done, repete: valeurs.repeat };
        setEtat(etatLu);
        const sonneLu = source.sorte === 'reminder' && !sansSonnerie(valeurs);
        avait.current = {
          sonne: sonneLu,
          repete: valeurs.repeat,
          action: valeurs.actionType !== 'NONE',
          aConfirmer: valeurs.confirm,
          sorteMoment: false,
          trajet: false,
        };
        if (modification) {
          const jourDebut = valeurs.day ?? aujourdhui;
          ouvrirLeChangement(etatLu, {
            jour: jourDebut,
            heure: valeurs.time,
            debut: momentAlerte(jourDebut, valeurs.time, new Date()),
            // Un « À faire » sans heure prendra la sonnerie ; un rappel garde la sienne
            sonne: source.sorte === 'task' ? true : sonneLu,
            duree: valeurs.estimatedMinutes,
            aUnJour: Boolean(valeurs.day),
          });
        }
      }
      if (modification) setEtapes(await ChangementSorteRepository.compterEtapes(source.sorte, source.id));
      setHeureChoisie(true);
      setSorteChoisie(true);
      setPret(true);
    };
    lire().catch(erreur => {
      if (!actif) return;
      afficherBandeau(t(erreur instanceof Error && erreur.message === introuvable ? introuvable : 'common.loadError'));
      router.back();
    });
    return () => {
      actif = false;
    };
    // Lu une fois pour la chose ouverte
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [source?.sorte, source?.id]);

  /** Une réponse touchée ou dite, ramenée à ce que la chose modifiée peut devenir (fiche 064 c). */
  function reponsePermise(reponse: ReponseQuand): ReponseQuand {
    if (!modification || reponsesEnModifiant(modification.sorte, etat).includes(reponse)) return reponse;
    return reponseDansSorte(reponse, modification.sorte);
  }

  /**
   * « Changer en… » depuis la page ou le menu (fiche 064 c) : le formulaire s'ouvre déjà sur la
   * nouvelle sorte. Un moment venu d'une tâche dure sa durée prévue (une heure sinon).
   */
  function ouvrirLeChangement(
    etatLu: EtatDeLaChose,
    lu: { jour: string; heure: { hour: number; minute: number }; debut: Date; sonne: boolean; duree?: number; aUnJour?: boolean }
  ) {
    if (!modification || !changerVers || changerVers === modification.sorte) return;
    const cible = quandDuChangement(changerVers, lu.aUnJour ?? true);
    if (!reponsesEnModifiant(modification.sorte, etatLu).includes(cible)) return;
    if (cible !== 'range') derniereAFaire.current = cible;
    if (cible === 'range') setFin(new Date(lu.debut.getTime() + (lu.duree ?? 60) * 60000));
    setMePrevenir((cible === 'time' || cible === 'range') && lu.sonne);
    setQuand(cible);
  }

  const famille = familleDepuisQuand(quand);
  const sorte = sorteDepuisQuand(quand, mePrevenir);
  const ringing = sonnera(quand, mePrevenir);
  const accent = couleurCarte(palette, couleur, famille);
  const place = lieu.trim();

  // ─── Changer de réponse ──────────────────────────────────────────────────────────────
  // La dernière réponse d'« À faire » : on la retrouve en revenant du Moment (fiche 064 b)
  const derniereAFaire = useRef<ReponseQuand>(ouverture.quand === 'range' ? 'day' : ouverture.quand);
  const changerQuand = (reponse: ReponseQuand) => {
    if (reponse === quand) return;
    if (reponse !== 'range') derniereAFaire.current = reponse;
    // Avec une heure, ça sonne au départ ; un jour garde ce qui était choisi
    if (mePrevenirAuDepart(reponse)) setMePrevenir(true);
    // Un moment dure une heure au départ, ou garde sa fin si elle vient après le début
    if (!source && !jourTouche.current && !heureChoisie) {
      const maintenantReel = new Date();
      const propose = jourPropose(reponse, maintenantReel);
      if (propose !== jour) {
        // Demain, c'est minuit ; en revenant à aujourd'hui, l'heure suivante
        const nouvelleHeure = propose === aujourdhui ? heureParDefaut(propose, maintenantReel) : { hour: 0, minute: 0 };
        setJour(propose);
        setHeure(nouvelleHeure);
        if (reponse === 'range') setFin(addHours(momentAlerte(propose, nouvelleHeure, maintenantReel), 1));
      } else if (reponse === 'range' && fin <= debut) setFin(addHours(debut, 1));
    } else if (reponse === 'range' && fin <= debut) setFin(addHours(debut, 1));
    setQuand(reponse);
  };

  // « À faire | Moment » en haut (fiche 064 b) : ce qui est tapé reste
  const basculer = (vers: 'todo' | 'moment') => {
    if (vers === famille) return;
    if (modification && !famillesEnModifiant(modification.sorte, etat).includes(vers)) {
      setAvisSorte(true);
      return;
    }
    changerQuand(quandApresBascule(vers, derniereAFaire.current));
  };

  const changerJour = (valeur: string) => {
    jourTouche.current = true;
    setJour(valeur);
    if (!heureChoisie) setHeure(heureParDefaut(valeur, new Date()));
    // La fin d'un moment suit son jour
    if (quand === 'range') {
      const nouveauDebut = momentAlerte(valeur, heureChoisie ? heure : heureParDefaut(valeur, new Date()), new Date());
      setFin(new Date(nouveauDebut.getTime() + Math.max(fin.getTime() - debut.getTime(), 60 * 60000)));
    }
  };

  // ─── Tout dicter : une phrase choisit aussi la réponse à « Quand ? » (fiche 063) ─────
  const appliquerPhrase = (phrase: string) => {
    // En modifiant, la phrase peut changer la sorte, sauf là où elle est gardée (fiche 064 c)
    const reponse = reponsePermise(quandDepuisPhrase(phrase));
    const jourCourt = (ymd: string) => format(new Date(`${ymd}T12:00:00`), 'EEE d MMM', { locale: dateLocale });
    if (reponse === 'range') {
      const rempli = momentDepuisPhrase(phrase, personnes, new Date(), language);
      const sorteDite = devinerSorteMoment(phrase, language);
      if (sorteDite) {
        setSorteMoment(sorteDite);
        setSorteChoisie(true);
      }
      setTitre(rempli.title);
      if (rempli.title) setErreurTitre('');
      jourTouche.current = true;
      setJour(format(rempli.debut, 'yyyy-MM-dd'));
      setHeure({ hour: rempli.debut.getHours(), minute: rempli.debut.getMinutes() });
      setHeureChoisie(true);
      setFin(rempli.fin);
      if (rempli.lieu) setLieu(rempli.lieu);
      if (rempli.notes) setNotes(rempli.notes);
      setQuand('range');
      if (!modification) setMePrevenir(true);
      const personneDite = rempli.personId;
      if (personneDite) setPersonIds(ids => (ids.includes(personneDite) ? ids : [personneDite, ...ids]));
      setCompris(
        [
          t('unique.when.range'),
          `${format(rempli.debut, 'EEE d MMM HH:mm', { locale: dateLocale })} – ${format(rempli.fin, 'HH:mm')}`,
          sorteDite && sorteDite !== 'other' ? t(ALLURES_MOMENTS[sorteDite].cleLibelle) : '',
          rempli.lieu ?? '',
          personnes.find(personne => personne.id === personneDite)?.displayName ?? '',
          rempli.notes ? t('itemForm.understoodNote') : '',
        ].filter(Boolean)
      );
      return;
    }
    const rempli = aFaireDepuisPhrase(phrase, personnes, new Date(), language);
    // « Rappelle-moi lundi à 9 h » : une heure qui sonne, c'est « À une heure » (fiche 064 b)
    const reponseAFaire = reponsePermise(reponse === 'day' && rempli.alerte ? 'time' : reponse);
    setTitre(rempli.title);
    if (rempli.title) setErreurTitre('');
    if (rempli.jour) {
      jourTouche.current = true;
      setJour(rempli.jour);
    }
    if (reponseAFaire === 'time' || rempli.alerte) {
      setHeure(rempli.horaire);
      setHeureChoisie(true);
    }
    setQuand(reponseAFaire);
    derniereAFaire.current = reponseAFaire;
    if (!modification) setMePrevenir(reponseAFaire === 'time');
    setPriorite(rempli.priority);
    setAction(rempli.actionType);
    setRepeter(Boolean(rempli.recurrence));
    if (Boolean(rempli.recurrence) !== repeter || (rempli.recurrence && rempli.recurrence !== repetition)) setRepetitionTouchee(true);
    if (rempli.recurrence) setRepetition(rempli.recurrence);
    setAConfirmer(rempli.aConfirmer);
    if (rempli.dueDate) setEcheance(rempli.dueDate);
    if (rempli.estimatedMinutes) setDuree(rempli.estimatedMinutes);
    if (rempli.notes) setNotes(rempli.notes);
    const personneDite = rempli.personId;
    if (personneDite) setPersonIds(ids => (ids.includes(personneDite) ? ids : [personneDite, ...ids]));
    const cleDe = <T,>(liste: readonly { value: T; labelKey: MessageKey }[], valeur: T | undefined) =>
      liste.find(option => option.value === valeur)?.labelKey;
    const prioriteCle = cleDe(PRIORITES, rempli.priority);
    const actionCle = cleDe(ACTIONS, rempli.actionType);
    const repetitionCle = cleDe(REPETITIONS, rempli.recurrence);
    setCompris(
      [
        t(LIBELLES_QUAND[reponseAFaire].labelKey),
        rempli.jour ? jourCourt(rempli.jour) : '',
        rempli.alerte ? horloge(rempli.horaire) : '',
        rempli.priority !== 'NORMAL' && prioriteCle ? t(prioriteCle) : '',
        rempli.actionType !== 'NONE' && actionCle ? t(actionCle) : '',
        repetitionCle ? t(repetitionCle) : '',
        rempli.aConfirmer ? t('confirmReminder.label') : '',
        rempli.dueDate ? t('itemForm.understoodDeadline', { date: jourCourt(rempli.dueDate) }) : '',
        rempli.estimatedMinutes ? dureeLibelle(rempli.estimatedMinutes) : '',
        personnes.find(personne => personne.id === personneDite)?.displayName ?? '',
        rempli.notes ? t('itemForm.understoodNote') : '',
      ].filter(Boolean)
    );
  };

  const ajouterSousTache = () => {
    const propre = sousTacheSaisie.trim();
    if (!propre) return;
    setSousTaches(avant => [...avant, propre]);
    setSousTacheSaisie('');
  };

  // ─── Enregistrer : dans sa table, comme aujourd'hui ──────────────────────────────────
  async function enregistrer() {
    if (!titre.trim()) {
      setErreurTitre(t('taskNew.titleRequired'));
      return;
    }
    if (sorte === 'event' && fin <= debut) {
      afficherBandeau(t('eventNew.endAfterStart'));
      return;
    }
    // Ce qui sonne sonne dans le futur ; une heure gardée sans sonner peut être passée. Un rappel
    // en retard se modifie sans être déplacé (fiche 022)
    if (sorte === 'reminder' && ringing && heureAlerteRefusee(enregistre.current.heure, debut, new Date())) {
      afficherBandeau(t('remNew.mustBeFuture'));
      return;
    }
    const silencieux = estSansSonnerie(quand, mePrevenir);
    const aFaire = [...sousTaches, sousTacheSaisie].map(ligne => ligne.trim()).filter(Boolean);
    setEnregistrement(true);
    try {
      if (modification && sorte !== modification.sorte) {
        await enregistrerChangement(modification, silencieux);
        return;
      }
      if (modification) {
        await enregistrerModification(modification, silencieux);
        router.back();
        return;
      }
      if (sorte === 'task') {
        await TaskUseCases.createTask({
          title: titre.trim(),
          description: notes.trim() || undefined,
          priority: priorite,
          scheduledDate: quand === 'day' ? jour : undefined,
          dueDate: echeance,
          estimatedMinutes: duree,
          color: couleur ?? undefined,
          subtasks: aFaire,
          location: place || undefined,
          personIds,
          tagIds,
        });
        afficherBandeau(t('taskNew.created'));
      } else if (sorte === 'reminder') {
        await createReminder({
          title: titre.trim(),
          checklistItems: aFaire.map((ligne, position) => ({ title: ligne, position })),
          notes: notes.trim() || undefined,
          scheduledAt: debut,
          timezone: fuseauHoraire,
          priority: priorite,
          // Ce que tu feras, répéter, à confirmer : seulement quand ça sonne
          actionType: ringing ? action : 'NONE',
          requiresConfirmation: ringing && aConfirmer,
          recurrenceRule:
            ringing && repeter && repetition
              ? { type: repetition, interval: 1, dayOfMonth: repetition === 'MONTHLY' ? debut.getDate() : undefined }
              : undefined,
          alertLevel: silencieux ? NIVEAU_SANS_SONNERIE : null,
          estimatedMinutes: duree,
          color: couleur ?? undefined,
          location: place || undefined,
          personIds,
          tagIds,
        });
        afficherBandeau(t('remNew.created'));
      } else {
        await EventUseCases.createEvent({
          title: titre.trim(),
          steps: aFaire,
          notes: notes.trim() || undefined,
          startAt: debut,
          endAt: fin,
          timezone: fuseauHoraire,
          location: place || undefined,
          type: disponibilite,
          // Partir n'a de sens qu'avec un lieu
          travelBufferMinutes: place ? trajet : 0,
          momentKind: sorteMoment,
          priority: priorite,
          alertLevel: silencieux ? NIVEAU_SANS_SONNERIE : null,
          color: couleur ?? undefined,
          personIds,
          tagIds,
        });
        afficherBandeau(t('eventNew.created'));
      }
      router.back();
    } catch (e) {
      afficherBandeau(e instanceof Error ? e.message : t(modification ? 'taskDetail.saveError' : 'taskNew.createError'));
    } finally {
      setEnregistrement(false);
    }
  }

  /** La répétition à enregistrer en modifiant : undefined garde celle qui est enregistrée. */
  const repetitionAEnregistrer = () => {
    if (!repetitionTouchee) return undefined;
    if (!repeter || !repetition) return null;
    return { type: repetition, interval: 1, dayOfMonth: repetition === 'MONTHLY' ? debut.getDate() : undefined };
  };

  /** « Changer en… » (fiche 064 c) : la même chose, dans la table de sa nouvelle sorte. */
  async function enregistrerChangement(cible: { sorte: SorteElement; id: string }, silencieux: boolean) {
    // Un moment n'a montré ni échéance ni durée : celles qui sont enregistrées sont gardées
    const depuisMoment = cible.sorte === 'event';
    await changerDeSorte({
      id: cible.id,
      depuis: cible.sorte,
      vers: sorte,
      title: titre.trim(),
      notes: notes.trim(),
      priority: priorite,
      color: couleur,
      location: place || null,
      personIds,
      tagIds,
      dueDate: depuisMoment ? undefined : echeance ?? null,
      estimatedMinutes: depuisMoment ? undefined : duree ?? null,
      tache: sorte === 'task' ? { scheduledDate: quand === 'day' ? jour : null } : undefined,
      rappel:
        sorte === 'reminder'
          ? {
              scheduledAt: debut,
              timezone: fuseauHoraire,
              actionType: ringing ? action : 'NONE',
              requiresConfirmation: ringing && aConfirmer,
              alertLevel: silencieux ? NIVEAU_SANS_SONNERIE : null,
              recurrenceRule:
                ringing && repeter && repetition
                  ? { type: repetition, interval: 1, dayOfMonth: repetition === 'MONTHLY' ? debut.getDate() : undefined }
                  : undefined,
            }
          : undefined,
      moment:
        sorte === 'event'
          ? {
              startAt: debut,
              endAt: fin,
              timezone: fuseauHoraire,
              type: disponibilite,
              travelBufferMinutes: trajet,
              momentKind: sorteMoment,
              alertLevel: silencieux ? NIVEAU_SANS_SONNERIE : null,
            }
          : undefined,
    });
    afficherBandeau(t(`unique.changed.${sorte}`));
    router.back();
    // Ouvert depuis sa page : l'ancienne page n'existe plus, celle de la nouvelle sorte la remplace
    if (depuisDetail) router.replace(routeDetail(sorte, cible.id));
  }

  /** Modifier (fiche 064) : la chose reste dans sa table, avec ses liens. */
  async function enregistrerModification(cible: { sorte: SorteElement; id: string }, silencieux: boolean) {
    if (cible.sorte === 'task') {
      const jourGarde = quand === 'day' ? jour : undefined;
      await TaskUseCases.updateTask({
        id: cible.id,
        title: titre.trim(),
        description: notes.trim(),
        priority: priorite,
        scheduledDate: jourGarde ?? null,
        dueDate: echeance ?? null,
        estimatedMinutes: duree ?? null,
        color: couleur,
        location: place || null,
        personIds,
        tagIds,
        status: enregistre.current.statut ? statutTacheApresModif(enregistre.current.statut, jourGarde) : undefined,
      });
      afficherBandeau(t('taskDetail.updated'));
    } else if (cible.sorte === 'reminder') {
      await updateReminder({
        id: cible.id,
        title: titre.trim(),
        notes: notes.trim(),
        scheduledAt: debut,
        priority: priorite,
        actionType: action,
        personIds,
        tagIds,
        requiresConfirmation: aConfirmer,
        recurrenceRule: repetitionAEnregistrer(),
        // La priorité choisit comment ça sonne (fiche 032) : un niveau d'avant est oublié,
        // sauf « Sans sonnerie » (fiche 063)
        alertLevel: silencieux ? NIVEAU_SANS_SONNERIE : null,
        estimatedMinutes: duree ?? null,
        color: couleur,
        location: place || null,
      });
      afficherBandeau(t('remEdit.updated'));
    } else {
      await EventUseCases.updateEvent({
        id: cible.id,
        title: titre.trim(),
        notes: notes.trim(),
        startAt: debut,
        endAt: fin,
        location: place,
        type: disponibilite,
        travelBufferMinutes: place ? trajet : 0,
        momentKind: sorteMoment,
        priority: priorite,
        color: couleur,
        alertLevel: silencieux ? NIVEAU_SANS_SONNERIE : null,
        personIds,
        tagIds,
      });
      afficherBandeau(t('itemForm.saved'));
    }
  }

  // ─── Les morceaux ────────────────────────────────────────────────────────────────────
  const jourChoix = [aujourdhui, demain, lundiProchain].includes(jour) ? jour : 'pick';
  const puceJours: Choice<string>[] = [
    { value: aujourdhui, label: t('common.today'), icon: 'today-outline' },
    { value: demain, label: t('reminders.section.tomorrow'), icon: 'arrow-forward-outline' },
    { value: lundiProchain, label: t('taskNew.nextMonday'), icon: 'calendar-outline' },
    {
      value: 'pick',
      label: jourChoix === 'pick' ? format(new Date(`${jour}T12:00:00`), t('form.dateFormat'), { locale: dateLocale }) : t('form.pickDate'),
      icon: 'calendar-number-outline',
    },
  ];

  const ligneChoix = (cle: 'heure' | 'debut' | 'fin', icone: IconName, libelle: string, valeur: string, testID: string) => (
    <TouchableOpacity
      onPress={() => setSelecteur(cle)}
      accessibilityRole="button"
      accessibilityLabel={`${libelle} ${valeur}`.trim()}
      testID={testID}
      style={[formStyles.selectorRow, { minHeight: 48 }]}
    >
      <View style={formStyles.selectorLeft}>
        <Ionicons name={icone} size={18} color={accent} />
        {libelle ? <Text style={formStyles.selectorLabel}>{libelle}</Text> : null}
      </View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.xs }}>
        <Text style={formStyles.selectorValue}>{valeur}</Text>
        <Ionicons name="chevron-forward" size={16} color={palette.texte.desactive} />
      </View>
    </TouchableOpacity>
  );

  const quandLibelleMoment = (valeur: Date) =>
    `${format(valeur, 'HH:mm')} · ${format(valeur, t('eventNew.shortDate'), { locale: dateLocale })}`;

  const ligneHeure = ligneChoix('heure', 'time-outline', '', t('itemForm.alertTime', { time: horloge(heure) }), 'unique-time');

  const champPlus = (champ: ChampPlusUnique) => {
    switch (champ) {
      case 'priority':
        return (
          <View key={champ}>
            <PriorityField
              value={priorite}
              onChange={setPriorite}
              accent={accent}
              // Ce qui sonne dit comment (fiche 032) ; une tâche sonne à son échéance, s'il y en a une
              rings={
                ringing
                  ? quand === 'range'
                    ? { moment: 'momentBefore', momentKind: sorteMoment }
                    : { moment: 'reminder' }
                  : sorte === 'task' && echeance
                    ? { moment: 'taskDay' }
                    : undefined
              }
              testIDPrefix="unique-priority"
            />
          </View>
        );
      // Ce que l'on règle quand un rappel sonne (fiche 064 b : sous « Plus d'options »)
      case 'action':
        return (
          <View key={champ}>
            <FieldLabel label={t('itemForm.action')} />
            <ChoiceChips
              options={ACTIONS.map(option => ({ value: option.value, label: t(option.labelKey), icon: option.icon }))}
              value={action}
              onChange={setAction}
              accent={accent}
              testIDPrefix="unique-action"
            />
          </View>
        );
      case 'repeat':
        return (
          <View key={champ} style={{ gap: Espacement.sm }}>
            <SwitchRow
              label={t('remNew.repeat')}
              hint={t('remNew.repeatHelper')}
              value={repeter}
              onChange={allume => {
                setRepeter(allume);
                setRepetitionTouchee(true);
                if (allume && repetition === null) setRepetition('DAILY');
              }}
              accent={accent}
            />
            {repeter ? (
              <>
                <ChoiceChips
                  options={REPETITIONS.map(option => ({ value: option.value as Repetition | null, label: t(option.labelKey) }))}
                  value={repetition}
                  onChange={valeur => {
                    setRepetition(valeur);
                    setRepetitionTouchee(true);
                  }}
                  accent={accent}
                />
                {repetition === null ? <Text style={formStyles.fieldLabel}>{t('itemForm.customRepeatKept')}</Text> : null}
              </>
            ) : null}
          </View>
        );
      case 'confirm':
        return (
          <SwitchRow
            key={champ}
            label={t('confirmReminder.label')}
            hint={t('confirmReminder.helper')}
            value={aConfirmer}
            onChange={valeur => {
              setAConfirmer(valeur);
              if (valeur) void offerExactAlarmsForConfirmation();
            }}
            accent={accent}
            testID="unique-confirmation"
          />
        );
      case 'deadline':
        return <DeadlineField key={champ} value={echeance} onChange={setEcheance} />;
      case 'duration':
        return (
          <View key={champ}>
            <DurationField value={duree} onChange={setDuree} accent={accent} hint={t('itemForm.durationHint')} />
          </View>
        );
      case 'location':
        return (
          <View key={champ} style={{ gap: Espacement.xs }}>
            <FieldLabel label={t('itemForm.where')} />
            <TextInput
              style={formStyles.inputBox}
              value={lieu}
              onChangeText={setLieu}
              placeholder={t('itemForm.wherePlaceholder')}
              placeholderTextColor={palette.texte.desactive}
              testID="unique-place-more"
            />
          </View>
        );
      case 'availability': {
        const options: Choice<SorteEvenement>[] = [
          { value: 'BUSY', label: t('eventNew.busy'), icon: 'lock-closed-outline' },
          { value: 'FREE', label: t('eventNew.free'), icon: 'leaf-outline' },
        ];
        return (
          <View key={champ}>
            <FieldLabel label={t('itemForm.availability')} />
            <ChoiceChips options={options} value={disponibilite} onChange={setDisponibilite} accent={accent} testIDPrefix="unique-availability" />
          </View>
        );
      }
      case 'tags':
        return <TagField key={champ} selectedIds={tagIds} onChange={setTagIds} />;
      case 'color':
        return <CardColorField key={champ} family={famille} value={couleur} onChange={setCouleur} />;
      default:
        return null;
    }
  };

  // ─── L'en-tête : ce que ça devient ───────────────────────────────────────────────────
  const jourCourtEnTete = (ymd: string) =>
    ymd === aujourdhui ? t('common.today') : format(new Date(`${ymd}T12:00:00`), 'EEE d', { locale: dateLocale });
  const sousTitre =
    quand === 'none'
      ? t('itemForm.noDay')
      : quand === 'day'
        ? jourCourtEnTete(jour)
        : quand === 'time'
          ? `${jourCourtEnTete(jour)} · ${horloge(heure)}`
          : `${jourCourtEnTete(jour)} · ${format(debut, 'HH:mm')} → ${format(fin, 'HH:mm')}`;
  // « Rappel » quand c'est un À faire à une heure (maquette 064 b)
  // « Changer en… » (fiche 064 c) : l'en-tête et le bouton le disent
  const changement = Boolean(modification && sorte !== modification.sorte);
  const titreEnTete = changement
    ? t(`unique.change.title.${sorte}`)
    : t(famille === 'moment' ? 'itemForm.moment.title' : sorte === 'reminder' ? 'unique.title.reminder' : 'itemForm.todo.title');
  const boutonLibelle = t(sorte === 'event' ? 'itemForm.moment.submit' : sorte === 'reminder' ? 'itemForm.todo.submitAlert' : 'itemForm.todo.submit');

  if (!pret) return <LoadingState />;

  return (
    <FormShell
      family={famille}
      accentColor={accent}
      // La cloche quand ça sonnera (fiche 014)
      icon={famille === 'todo' && ringing ? 'notifications' : undefined}
      title={titreEnTete}
      // En modifiant, l'en-tête le dit (fiche 022)
      subtitle={
        changement ? titre.trim() || t('itemForm.editSubtitle') : modification ? t('itemForm.editSubtitle') : copie ? `${t('unique.redoSubtitle')} · ${sousTitre}` : sousTitre
      }
      saveLabel={changement ? t('unique.change.submit') : modification ? t('itemForm.editSubmit') : boutonLibelle}
      editing={Boolean(modification)}
      topLabel={changement ? t('unique.change.submit') : undefined}
      saving={enregistrement}
      onSave={enregistrer}
      testID="unique-form"
    >
      {/* « À faire | Moment » : c'est lui qui change le formulaire (fiche 064 b) */}
      <View
        accessibilityRole="radiogroup"
        style={{ flexDirection: 'row', backgroundColor: palette.verre.controle.backgroundColor, borderRadius: Rayon.lg, padding: 3, gap: 3 }}
      >
        {(['todo', 'moment'] as const).map(valeur => {
          const choisie = famille === valeur;
          const estompee = modification ? !famillesEnModifiant(modification.sorte, etat).includes(valeur) : false;
          const couleurCase = couleurCarte(palette, null, valeur);
          return (
            <TouchableOpacity
              key={valeur}
              onPress={() => basculer(valeur)}
              accessibilityRole="radio"
              accessibilityState={{ selected: choisie, disabled: estompee }}
              testID={`unique-family-${valeur}`}
              style={[
                {
                  flex: 1,
                  minHeight: 48,
                  borderRadius: Rayon.md,
                  flexDirection: 'row',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: Espacement.xs,
                },
                choisie && { backgroundColor: palette.surface.conteneur, borderWidth: 1, borderColor: `${couleurCase}66` },
                estompee && { opacity: 0.4 },
              ]}
            >
              <Ionicons name={valeur === 'moment' ? 'calendar-outline' : 'checkbox-outline'} size={16} color={choisie ? couleurCase : palette.texte.variante} />
              <Text style={[formStyles.fieldLabel, { fontWeight: '700', color: choisie ? couleurCase : palette.texte.variante }]}>
                {t(valeur === 'moment' ? 'itemFamily.moment' : 'itemFamily.todo')}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
      {avisSorte ? (
        <Text style={[formStyles.fieldLabel, { color: accent }]} testID="unique-kind-later">
          {t(modification && raisonDuVerrou(modification.sorte, etat) === 'repeating' ? 'unique.lockedKind.repeating' : 'unique.lockedKind.done')}
        </Text>
      ) : null}
      {modification && changement ? (
        <EncadreChangement
          depuis={modification.sorte}
          vers={sorte}
          gardes={[
            t('unique.change.keep.title'),
            notes.trim() ? t('unique.change.keep.notes') : '',
            ...personnes.filter(personne => personIds.includes(personne.id)).map(personne => personne.displayName),
            tagIds.length ? t('unique.change.keep.tags', { count: tagIds.length }) : '',
            place ? t('unique.change.keep.place') : '',
            couleur ? t('unique.change.keep.color') : '',
            etapes ? t('unique.change.keep.steps', { count: etapes }) : '',
          ].filter(Boolean)}
          pertes={pertesDuChangement(modification.sorte, sorte, avait.current)}
          aChoisir={aChoisirDuChangement(modification.sorte, sorte)}
        />
      ) : null}

      <LignePhrase accent={accent} onSentence={appliquerPhrase} understood={compris} />

      <FormSection icon="create-outline" title={t('itemForm.what')} accent={accent}>
        <DictatedInput
          value={titre}
          onChangeText={texte => {
            setTitre(texte);
            if (erreurTitre) setErreurTitre('');
            // « Dentiste », « Anniversaire de Léa » : la sorte suit le titre tant qu'aucune n'est choisie
            if (!sorteChoisie) setSorteMoment(devinerSorteMoment(texte, language) ?? 'other');
          }}
          accent={accent}
          placeholder={t(famille === 'moment' ? 'itemForm.momentPlaceholder' : 'itemForm.todoPlaceholder')}
          inputStyle={formStyles.titleInput}
          // Une nouvelle chose commence par son titre ; une chose enregistrée s'ouvre sans le clavier
          autoFocus={!source}
          maxLength={120}
          testID="unique-title"
        />
        {erreurTitre ? <Text style={formStyles.errorText}>{erreurTitre}</Text> : null}
        <DictatedInput
          value={notes}
          onChangeText={setNotes}
          accent={accent}
          placeholder={t('itemForm.notesPlaceholder')}
          inputStyle={formStyles.notesInput}
          multiline
          maxLength={500}
          testID="unique-notes"
          small
        />
      </FormSection>

      {/* « Quand ? » toujours juste sous le titre, pour un À faire comme pour un Moment (fiche 064 b) */}
      <FormSection icon="calendar-outline" title={t('unique.when')} accent={accent}>
        {quand === 'range' ? (
          <>
            {ligneChoix('debut', 'play-outline', t('eventNew.start'), quandLibelleMoment(debut), 'unique-start')}
            {ligneChoix('fin', 'stop-outline', t('eventNew.end'), quandLibelleMoment(fin), 'unique-end')}
          </>
        ) : (
          <>
            <ChoiceChips
              options={REPONSES_A_FAIRE.map(reponse => ({ value: reponse, label: t(LIBELLES_QUAND[reponse].labelKey), icon: LIBELLES_QUAND[reponse].icon }))}
              value={quand}
              onChange={changerQuand}
              accent={accent}
              testIDPrefix="unique-when"
              // En modifiant, une chose faite garde sa sorte (fiche 064 c)
              inactives={modification ? REPONSES_A_FAIRE.filter(reponse => !reponsesEnModifiant(modification.sorte, etat).includes(reponse)) : []}
              onInactive={() => setAvisSorte(true)}
            />
            {quand === 'none' ? <Text style={formStyles.fieldLabel}>{t('unique.noDateHint')}</Text> : null}
            {quand === 'day' || quand === 'time' ? (
              <ChoiceChips
                options={puceJours}
                value={jourChoix}
                onChange={valeur => (valeur === 'pick' ? setSelecteur('jour') : changerJour(valeur))}
                accent={accent}
                testIDPrefix="unique-day"
              />
            ) : null}
            {quand === 'time' ? ligneHeure : null}
          </>
        )}
        {/* Me prévenir, sous l'heure : seulement avec une heure (fiche 064 b, question A) */}
        {mePrevenirVisible(quand, modification?.sorte) ? (
          <SwitchRow
            label={t('unique.warnMe')}
            hint={t(mePrevenir ? 'unique.warnMeHint' : 'unique.silentHint')}
            value={mePrevenir}
            onChange={setMePrevenir}
            accent={accent}
            testID="unique-warn"
          />
        ) : null}
      </FormSection>

      {/* Les étapes dès la création, pour les trois sortes (fiche 066 a) : une ligne tant qu'on n'en veut pas */}
      {!modification ? (
        <FormSection icon="checkbox-outline" title={t(sorte === 'event' ? 'etapes.aPreparer' : 'etapes.titre')} accent={accent}>
          <View style={{ gap: Espacement.xs }}>
            {sousTaches.map((sousTache, index) => (
              <View key={index} style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 44 }}>
                <Ionicons name="ellipse-outline" size={16} color={accent} />
                <Text style={[formStyles.fieldLabel, { flex: 1 }]}>{sousTache}</Text>
                <TouchableOpacity
                  onPress={() => setSousTaches(avant => avant.filter((_, i) => i !== index))}
                  accessibilityRole="button"
                  accessibilityLabel={t('a11y.removeSubtask', { title: sousTache })}
                  style={{ minHeight: 48, justifyContent: 'center', padding: Espacement.sm }}
                >
                  <Ionicons name="close-circle" size={18} color={palette.erreur.defaut} />
                </TouchableOpacity>
              </View>
            ))}
            {saisieOuverte ? (
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.sm }}>
                <TextInput
                  style={[formStyles.inputBox, { flex: 1 }]}
                  value={sousTacheSaisie}
                  onChangeText={setSousTacheSaisie}
                  placeholder={t('taskNew.subtaskPlaceholder')}
                  placeholderTextColor={palette.texte.desactive}
                  onSubmitEditing={ajouterSousTache}
                  submitBehavior="submit"
                  returnKeyType="done"
                  autoFocus
                  testID="unique-steps-field"
                />
                <TouchableOpacity
                  onPress={ajouterSousTache}
                  accessibilityRole="button"
                  accessibilityLabel={t('a11y.addSubtask')}
                  style={{ width: 48, height: 48, borderRadius: Rayon.md, backgroundColor: accent, alignItems: 'center', justifyContent: 'center' }}
                >
                  <Ionicons name="add" size={20} color={palette.mode === 'light' ? '#FFFFFF' : '#141317'} />
                </TouchableOpacity>
              </View>
            ) : (
              <TouchableOpacity
                onPress={() => setSaisieOuverte(true)}
                accessibilityRole="button"
                style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 48 }}
                testID="unique-steps-add"
              >
                <Ionicons name="add" size={18} color={accent} />
                <Text style={formStyles.fieldLabel}>{t(sorte === 'event' ? 'etapes.ajouterAPreparer' : 'etapes.ajouter')}</Text>
              </TouchableOpacity>
            )}
          </View>
        </FormSection>
      ) : null}

      {quand === 'range' ? (
        <FormSection icon="pricetag-outline" title={t('itemForm.kind')} accent={accent}>
          <ChoiceChips
            options={SORTES_MOMENTS.map(valeur => ({ value: valeur, label: t(ALLURES_MOMENTS[valeur].cleLibelle), icon: ALLURES_MOMENTS[valeur].icone }))}
            value={sorteMoment}
            onChange={valeur => {
              setSorteMoment(valeur);
              setSorteChoisie(true);
            }}
            accent={accent}
            testIDPrefix="unique-kind"
          />
        </FormSection>
      ) : null}

      {quand === 'range' ? (
        <FormSection icon="location-outline" title={t('itemForm.where')} accent={accent}>
          <TextInput
            style={formStyles.inputBox}
            value={lieu}
            onChangeText={setLieu}
            placeholder={t('itemForm.wherePlaceholder')}
            placeholderTextColor={palette.texte.desactive}
            testID="unique-place"
          />
          {place ? (
            <>
              <FieldLabel label={t('itemForm.leave')} hint={t('itemForm.leaveHint')} />
              <ChoiceChips
                options={OPTIONS_DEPART.map(minutes => ({
                  value: minutes,
                  label: minutes === 0 ? t('form.none') : minutes === 60 ? t('taskNew.hours1') : `${minutes} min`,
                }))}
                value={trajet}
                onChange={setTrajet}
                accent={accent}
                testIDPrefix="unique-leave"
              />
            </>
          ) : null}
        </FormSection>
      ) : null}

      <PersonField selectedIds={personIds} onChange={setPersonIds} multiple />

      <MoreOptions accent={accent}>
        <View style={{ gap: Espacement.sm }}>{champsPlusUnique(quand, mePrevenir).map(champPlus)}</View>
      </MoreOptions>

      <DateTimePickerModal
        isVisible={selecteur !== null}
        mode={selecteur === 'jour' ? 'date' : selecteur === 'heure' ? 'time' : 'datetime'}
        date={selecteur === 'fin' ? fin : selecteur === 'jour' ? new Date(`${jour}T12:00:00`) : debut}
        onConfirm={choisi => {
          if (selecteur === 'jour') changerJour(format(choisi, 'yyyy-MM-dd'));
          else if (selecteur === 'heure') {
            setHeure({ hour: choisi.getHours(), minute: choisi.getMinutes() });
            setHeureChoisie(true);
          } else if (selecteur === 'debut') {
            const duree = fin.getTime() - debut.getTime();
            jourTouche.current = true;
            setJour(format(choisi, 'yyyy-MM-dd'));
            setHeure({ hour: choisi.getHours(), minute: choisi.getMinutes() });
            setHeureChoisie(true);
            // La fin suit le début, en gardant la durée
            setFin(new Date(choisi.getTime() + Math.max(duree, 60 * 60000)));
          } else if (selecteur === 'fin') {
            setFin(choisi);
          }
          setSelecteur(null);
        }}
        onCancel={() => setSelecteur(null)}
        confirmTextIOS={t('personNew.confirm')}
        cancelTextIOS={t('form.cancel')}
        locale={language === 'fr' ? 'fr-FR' : 'en-US'}
      />
    </FormShell>
  );
}

const LIBELLES_PERTES: Readonly<Record<Perte, MessageKey>> = {
  time: 'unique.change.lose.time',
  times: 'unique.change.lose.times',
  end: 'unique.change.lose.end',
  ringing: 'unique.change.lose.ringing',
  repeat: 'unique.change.lose.repeat',
  action: 'unique.change.lose.action',
  confirm: 'unique.change.lose.confirm',
  momentKind: 'unique.change.lose.momentKind',
  availability: 'unique.change.lose.availability',
  travel: 'unique.change.lose.travel',
};

/** L'encadré de « Changer en… » (fiche 064 c) : gardé, perdu, à choisir, avant d'enregistrer. */
function EncadreChangement({
  depuis,
  vers,
  gardes,
  pertes,
  aChoisir,
}: {
  depuis: SorteElement;
  vers: SorteElement;
  gardes: string[];
  pertes: Perte[];
  aChoisir: 'time' | 'times' | null;
}) {
  const t = useT();
  const { palette } = useTheme();
  const formStyles = useStylesDuTheme(makeFormStyles);
  const ligne = (icone: IconName, couleur: string, texte: string, testID: string) => (
    <View style={{ flexDirection: 'row', gap: Espacement.xs, alignItems: 'flex-start' }} testID={testID}>
      <Ionicons name={icone} size={16} color={couleur} style={{ marginTop: 1 }} />
      <Text style={[formStyles.fieldLabel, { flex: 1, color: couleur }]}>{texte}</Text>
    </View>
  );
  return (
    <View
      style={{
        borderWidth: 1,
        borderColor: palette.principal.defaut,
        borderRadius: Rayon.lg,
        padding: Espacement.md,
        gap: Espacement.xs,
        backgroundColor: palette.surface.conteneur,
      }}
      testID="unique-change-box"
      accessibilityLiveRegion="polite"
    >
      <Text style={[formStyles.fieldLabel, { fontWeight: '700', color: palette.principal.defaut }]}>
        {t('unique.change.head', { from: t(`unique.change.from.${depuis}`), to: t(`unique.change.to.${vers}`) })}
      </Text>
      {ligne('checkmark', palette.succes.defaut, `${t('unique.change.kept')} ${gardes.join(', ')}`, 'unique-change-kept')}
      {pertes.length
        ? ligne('close', palette.erreur.defaut, `${t('unique.change.lost')} ${pertes.map(perte => t(LIBELLES_PERTES[perte])).join(', ')}`, 'unique-change-lost')
        : null}
      {aChoisir ? ligne('add', palette.texte.principal, t(`unique.change.pick.${aChoisir}`), 'unique-change-pick') : null}
    </View>
  );
}
