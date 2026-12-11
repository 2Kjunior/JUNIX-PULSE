/**
 * Le formulaire unique (étude 002, sections 8 et 9 ; fiches 063 et 064). On écrit ce qu'il y a à
 * faire, on répond à « Quand ? », et l'appli range la chose toute seule : une tâche, un rappel ou
 * un moment (règles dans domain/rules/regles-formulaire-unique). L'en-tête et la couleur suivent
 * la réponse ; ce qui a été tapé reste quand on change de réponse.
 * Le même formulaire modifie une chose enregistrée (`modification`, fiche 064) : il s'ouvre rempli,
 * et seules les réponses qui gardent sa sorte sont actives (changer de sorte : fiche 069).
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
  joursRapides,
  mePrevenirAuDepart,
  mePrevenirVisible,
  famillePermise,
  jourDeLaCopie,
  ouvertureFormulaire,
  quandApresBascule,
  quandDeLaSorte,
  reponseDansSorte,
  reponsesPermises,
  REPONSES_A_FAIRE,
  sonnera,
  sorteDepuisQuand,
  type ChampPlusUnique,
  type ReponseQuand,
} from '@/domain/rules/regles-formulaire-unique';
import { heureAlerteRefusee, statutTacheApresModif } from '@/domain/rules/regles-modification';
import { sansSonnerie } from '@/domain/rules/regles-niveau-notif';
import { devinerSorteMoment, SORTES_MOMENTS } from '@/domain/rules/regles-sortes-moments';
import { loadMomentForEdit, loadTodoForEdit } from '@/features/create/edit-loaders';
import { offerExactAlarmsForConfirmation } from '@/features/reminders/offer-exact-alarms';
import { useTheme } from '@/hooks/use-theme';
import { useStylesDuTheme } from '@/hooks/use-styles-du-theme';
import { useDateLocale, useLanguage, useT, type MessageKey } from '@/i18n';
import { PersonRepository } from '@/repositories/person-repository';
import { useEtatAppli } from '@/store/etat-appli';
import { makeFormStyles } from '@/styles/common/form-styles';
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
}

export function FormulaireUnique({
  jourParDefaut,
  heureParDefautParam,
  personId,
  alerte,
  quandInitial,
  modification,
  copie,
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
  const [jour, setJour] = useState(jourParam ?? aujourdhui);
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
      }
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
    if (reponse === 'range' && fin <= debut) setFin(addHours(debut, 1));
    setQuand(reponse);
  };

  // « À faire | Moment » en haut (fiche 064 b) : ce qui est tapé reste
  const basculer = (vers: 'todo' | 'moment') => {
    if (vers === famille) return;
    const permise = famillePermise(modification?.sorte);
    if (permise && permise !== vers) {
      setAvisSorte(true);
      return;
    }
    changerQuand(quandApresBascule(vers, derniereAFaire.current));
  };

  const changerJour = (valeur: string) => {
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
    // En modifiant, la phrase remplit mais ne change pas la sorte (fiche 064)
    const reponse = reponseDansSorte(quandDepuisPhrase(phrase), modification?.sorte);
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
    const reponseAFaire = reponseDansSorte(reponse === 'day' && rempli.alerte ? 'time' : reponse, modification?.sorte);
    setTitre(rempli.title);
    if (rempli.title) setErreurTitre('');
    if (rempli.jour) setJour(rempli.jour);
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
    setEnregistrement(true);
    try {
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
          subtasks: sousTaches,
          location: place || undefined,
          personIds,
          tagIds,
        });
        afficherBandeau(t('taskNew.created'));
      } else if (sorte === 'reminder') {
        await createReminder({
          title: titre.trim(),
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
      style={[formStyles.selectorRow, { minHeight: 44 }]}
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
      case 'subtasks':
        return (
          <View key={champ} style={{ gap: Espacement.xs }}>
            <FieldLabel label={t('taskNew.subtasksHeader', { count: sousTaches.length })} />
            {sousTaches.map((sousTache, index) => (
              <View key={index} style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.sm, minHeight: 44 }}>
                <Ionicons name="ellipse-outline" size={16} color={accent} />
                <Text style={[formStyles.fieldLabel, { flex: 1 }]}>{sousTache}</Text>
                <TouchableOpacity
                  onPress={() => setSousTaches(avant => avant.filter((_, i) => i !== index))}
                  accessibilityRole="button"
                  accessibilityLabel={t('a11y.removeSubtask', { title: sousTache })}
                  style={{ padding: Espacement.sm }}
                >
                  <Ionicons name="close-circle" size={18} color={palette.erreur.defaut} />
                </TouchableOpacity>
              </View>
            ))}
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: Espacement.sm }}>
              <TextInput
                style={[formStyles.inputBox, { flex: 1 }]}
                value={sousTacheSaisie}
                onChangeText={setSousTacheSaisie}
                placeholder={t('taskNew.subtaskPlaceholder')}
                placeholderTextColor={palette.texte.desactive}
                onSubmitEditing={ajouterSousTache}
                returnKeyType="done"
              />
              <TouchableOpacity
                onPress={ajouterSousTache}
                accessibilityRole="button"
                accessibilityLabel={t('a11y.addSubtask')}
                style={{ width: 44, height: 44, borderRadius: Rayon.md, backgroundColor: accent, alignItems: 'center', justifyContent: 'center' }}
              >
                <Ionicons name="add" size={20} color={palette.mode === 'light' ? '#FFFFFF' : '#141317'} />
              </TouchableOpacity>
            </View>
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
  const titreEnTete = t(famille === 'moment' ? 'itemForm.moment.title' : sorte === 'reminder' ? 'unique.title.reminder' : 'itemForm.todo.title');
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
      subtitle={modification ? t('itemForm.editSubtitle') : copie ? `${t('unique.redoSubtitle')} · ${sousTitre}` : sousTitre}
      saveLabel={modification ? t('itemForm.editSubmit') : boutonLibelle}
      editing={Boolean(modification)}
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
          const estompee = famillePermise(modification?.sorte) !== null && famillePermise(modification?.sorte) !== valeur;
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
                  minHeight: 44,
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
          {t(`unique.lockedKind.${modification?.sorte ?? 'task'}`)}
        </Text>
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
              // En modifiant, les réponses qui changeraient la sorte attendent « Changer en… » (fiche 069)
              inactives={REPONSES_A_FAIRE.filter(reponse => !reponsesPermises(modification?.sorte).includes(reponse))}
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
        <View style={{ gap: Espacement.sm }}>{champsPlusUnique(quand, mePrevenir, Boolean(modification)).map(champPlus)}</View>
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
