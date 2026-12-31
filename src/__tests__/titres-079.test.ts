/**
 * Fiche 079, lot A : les titres d'écran et de section sont annoncés « titre » par TalkBack.
 * Le test lit le code : devant chaque repère, la balise <Text> doit porter le rôle « header ».
 */
// Le projet ne donne pas les types de Node aux tests : on les déclare, comme app-icons.test.ts
declare const __dirname: string;
const fs = require('fs');
const path = require('path');

const TITRES: Record<string, string[]> = {
  'app/(onboarding)/index.tsx': ["t('onb.hello.title')"],
  'app/(onboarding)/permissions.tsx': ['{title}<'],
  'app/(tabs)/calendar.tsx': [
    "t('tab.calendar')", "t('calendar.events'", "t('etapes.aPreparer')",
    "t('deviceCalendar.section'", "t('calendar.reminders'", "t('calendar.tasks'",
  ],
  'app/(tabs)/index.tsx': ['style={styles.greeting}', "t('home.timeline.title'", "t('home.habits.title'"],
  'app/(tabs)/people.tsx': ["t('people.title')"],
  'app/(tabs)/pulse.tsx': ['style={styles.title}', "t('pulse.suggestions')", "t('pulse.modules')"],
  'app/+not-found.tsx': ["t('notFound.title')"],
  'app/capture.tsx': ["t('capture.title')"],
  'app/events/[id].tsx': ['style={styles.headerTitle}', "t('eventDetail.notes')", 'style={styles.sectionTitle}', "t('tagField.header')"],
  'app/focus.tsx': ["t('pulse.focusTitle')"],
  'app/goals/index.tsx': ["t('goals.title')", "t('goals.inProgress'", 'marginTop: Espacement.xl'],
  'app/goals/new.tsx': ["t('goalNew.title')", "t('goalNew.deadlineHeader')"],
  'app/goals/[id].tsx': ['style={styles.headerTitle}', "t('goalDetail.progress')", 'style={styles.sectionTitle}'],
  'app/habits/index.tsx': ["t('habits.title')", 'style={styles.sectionTitle}', 'marginTop: Espacement.xl'],
  'app/habits/new.tsx': ["t('habitNew.title')", "t('habitNew.rhythmHeader')", "t('habitNew.colorHeader')"],
  'app/habits/[id].tsx': ['style={styles.headerTitle}', "t('habitDetail.history')", "t('habitDetail.manage')"],
  'app/people/new.tsx': ["'personEdit.title'"],
  'app/people/[id].tsx': ['style={styles.headerTitle}', "t('person.notes')", "t('person.history'"],
  'app/reminders/index.tsx': ["t('tab.reminders')", '{section.title}'],
  'app/reminders/[id].tsx': ["t('remDetail.title')", "t('remDetail.notes')"],
  'app/sanctum.tsx': ["t('sanctum.changePin')", "t('sanctum.pinTitle')", "{t('sanctum.title')}</Text>", 'formStyles.toolbarTitle'],
  'app/search.tsx': ["t('search.recent')"],
  'app/settings/index.tsx': [
    "t('settingsScreen.appearance')", "t('settingsScreen.briefings')", "t('settingsHub.sanctumGroup')",
    "t('tab.calendar')", "t('autoBackup.manualLabel')", "t('settingsHub.dangerZone')",
  ],
  'app/tasks/[id].tsx': ["t('taskDetail.title')"],
  'components/create/BlocChangerEn.tsx': ["t('changeTo.title')"],
  'components/create/form/DurationField.tsx': ["t('taskNew.durationHeader')}</Text>"],
  'components/create/form/FormBricks.tsx': ['formStyles.toolbarTitle', 'formStyles.sectionHeaderTitle'],
  'components/etapes/SectionEtapes.tsx': ['titreRacine}<'],
  'components/feedback/ErrorScreen.tsx': ['{title}<'],
  'components/feedback/GlassAlert.tsx': ['{shown.title}'],
  'components/feedback/States.tsx': ['style={styles.emptyTitle}', 'style={styles.errorTitle}'],
  'components/people/PersonField.tsx': ['reminderStyles.sectionHeaderTitle', 'formStyles.sectionHeaderTitle'],
  'components/reminders/ReminderSnoozeSheet.tsx': ["t('snooze.title')"],
  'components/settings/AlertDefaultsSetting.tsx': ['t(FAMILIES[picking].labelKey)}<'],
  'components/settings/SoundSetting.tsx': ['t(PICKER_TITLES[picking])'],
  'components/tags/TagField.tsx': ['reminderStyles.sectionHeaderTitle', 'formStyles.sectionHeaderTitle'],
  'components/ui/BackupPasswordModal.tsx': ['{title}<'],
  'features/goals/GoalHabitsSection.tsx': ["t('goalHabits.title')"],
  'features/mascot/MascotSettingsSection.tsx': ["t('mascotSettings.title')", "t('mascotSettings.help')"],
  'features/onboarding/OnboardingFrame.tsx': ['{title}<'],
  'features/progress/ProgressCard.tsx': ["t('progressCard.title')}</Text>"],
  'features/todo/TodoTabScreen.tsx': ['Typographie.enteteMoyen', 't(SECTION_LOOK[section.id].labelKey)}</Text>'],
};

/** La balise <Text> qui porte le repère : la dernière ouverte avant la fin du repère. */
function balise(code: string, repere: string): string {
  const position = code.indexOf(repere);
  if (position < 0) return `repère absent : ${repere}`;
  const debut = code.lastIndexOf('<Text', position + repere.length - '</Text>'.length);
  return code.slice(debut, Math.max(position + repere.length, code.indexOf('\n', debut)));
}

describe('les titres sont annoncés comme des titres', () => {
  test.each(Object.entries(TITRES))('%s', (fichier, reperes) => {
    const code = fs.readFileSync(path.join(__dirname, '..', fichier), 'utf8');
    const sansRole = reperes.filter((repere) => !balise(code, repere).includes('accessibilityRole="header"'));
    expect(sansRole).toEqual([]);
  });
});
