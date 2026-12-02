// Applies sheet 050 (sheets 050 to 052) from its own code blocks (each block follows a "<!-- bloc: name -->" marker).
// Every replacement is checked first (found exactly once); nothing is written if one fails.
// Usage, from the project folder, after sheet 049: node docs/fiches/outils/appliquer-fiche-050.js .
const fs = require('fs');
const path = require('path');
const root = path.resolve(process.argv[2] || '.');
const sheet = fs
  .readFileSync(path.join(root, 'docs/fiches/FICHE-050-mes-couleurs-et-mes-themes.md'), 'utf8')
  .replace(/\r\n/g, '\n');
const blocks = {};
for (const m of sheet.matchAll(/<!-- bloc: ([\w-]+) -->\n+```[a-z]*\n([\s\S]*?)\n```/g)) blocks[m[1]] = m[2];

// Files written whole: the new ones, and the colour picker of the settings, rewritten
const whole = {
  "src/__tests__/custom-colors.test.ts": "new-custom-colors-test",
  "src/components/settings/BottomSheet.tsx": "new-bottomsheet",
  "src/components/settings/ColorPickerPanel.tsx": "new-colorpickerpanel",
  "src/components/settings/ThemeEditorPanel.tsx": "new-themeeditorpanel",
  "src/domain/rules/color-picker-rules.ts": "new-color-picker-rules",
  "src/components/settings/ColorThemePicker.tsx": "all-colorthemepicker"
};
const edits = {
  "src/app/(tabs)/index.tsx": [
    "index-1"
  ],
  "src/app/_layout.tsx": [
    "-layout-1"
  ],
  "src/app/settings/index.tsx": [
    "indexx-1",
    "indexx-2",
    "indexx-3",
    "indexx-4"
  ],
  "src/components/create/form/CardColorField.tsx": [
    "cardcolorfield-1",
    "cardcolorfield-2",
    "cardcolorfield-3",
    "cardcolorfield-4"
  ],
  "src/components/ui/GlowCard.tsx": [
    "glowcard-1",
    "glowcard-2"
  ],
  "src/constants/color-themes.ts": [
    "color-themes-1",
    "color-themes-2",
    "color-themes-3",
    "color-themes-4",
    "color-themes-5",
    "color-themes-6"
  ],
  "src/constants/item-kinds.ts": [
    "item-kinds-1",
    "item-kinds-2"
  ],
  "src/constants/palettes.ts": [
    "palettes-1",
    "palettes-2"
  ],
  "src/database/migrations.ts": [
    "migrations-1"
  ],
  "src/domain/entities/index.ts": [
    "indexxx-1",
    "indexxx-2",
    "indexxx-3",
    "indexxx-4",
    "indexxx-5"
  ],
  "src/domain/rules/item-notification-rules.ts": [
    "item-notification-rules-1",
    "item-notification-rules-2"
  ],
  "src/domain/rules/reminder-notification-rules.ts": [
    "reminder-notification-rules-1",
    "reminder-notification-rules-2"
  ],
  "src/domain/rules/todo-list-rules.ts": [
    "todo-list-rules-1",
    "todo-list-rules-2"
  ],
  "src/features/create/MomentForm.tsx": [
    "momentform-1",
    "momentform-2"
  ],
  "src/features/create/TodoForm.tsx": [
    "todoform-1",
    "todoform-2"
  ],
  "src/features/create/edit-loaders.ts": [
    "edit-loaders-1",
    "edit-loaders-2",
    "edit-loaders-3"
  ],
  "src/features/mascot/mascot-visuals.ts": [
    "mascot-visuals-1",
    "mascot-visuals-2"
  ],
  "src/i18n/messages-rest-en.ts": [
    "messages-rest-en-1"
  ],
  "src/i18n/messages-rest-fr.ts": [
    "messages-rest-fr-1"
  ],
  "src/repositories/reminder-repository.ts": [
    "reminder-repository-1",
    "reminder-repository-2",
    "reminder-repository-3"
  ],
  "src/repositories/settings-repository.ts": [
    "settings-repository-1",
    "settings-repository-2",
    "settings-repository-3"
  ],
  "src/services/backup-service.ts": [
    "backup-service-1"
  ],
  "src/services/notification-service.ts": [
    "notification-service-1",
    "notification-service-2",
    "notification-service-3",
    "notification-service-4"
  ],
  "src/store/app-store.ts": [
    "app-store-1",
    "app-store-2",
    "app-store-3"
  ],
  "src/use-cases/event-use-cases.ts": [
    "event-use-cases-1",
    "event-use-cases-2",
    "event-use-cases-3"
  ],
  "src/use-cases/reminder-use-cases.ts": [
    "reminder-use-cases-1",
    "reminder-use-cases-2",
    "reminder-use-cases-3"
  ],
  "src/use-cases/task-use-cases.ts": [
    "task-use-cases-1",
    "task-use-cases-2",
    "task-use-cases-3"
  ],
  "src/widget/TodayWidget.tsx": [
    "todaywidget-1",
    "todaywidget-2",
    "todaywidget-3"
  ]
};
for (const name of Object.values(whole)) if (!(name in blocks)) throw new Error('missing block ' + name);

const edited = {};
const problems = [];
for (const [file, names] of Object.entries(edits)) {
  const raw = fs.readFileSync(path.join(root, file), 'utf8');
  const crlf = raw.includes('\r\n');
  let text = raw.replace(/\r\n/g, '\n');
  for (const name of names) {
    const before = blocks[`${name}-avant`];
    const after = blocks[`${name}-apres`];
    if (before === undefined || after === undefined) {
      problems.push(`${file}: missing block ${name}`);
      continue;
    }
    const count = text.split(before).length - 1;
    if (count !== 1) {
      problems.push(`${file}: block ${name} found ${count} times`);
      continue;
    }
    text = text.replace(before, () => after);
  }
  edited[file] = crlf ? text.replace(/\n/g, '\r\n') : text;
}
if (problems.length) {
  console.error('Nothing written:\n' + problems.join('\n'));
  process.exit(1);
}
for (const [file, name] of Object.entries(whole)) {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), blocks[name] + '\n');
}
for (const [file, text] of Object.entries(edited)) fs.writeFileSync(path.join(root, file), text);
console.log('Sheet 050 applied: ' + Object.keys(whole).length + ' files written whole, ' + Object.keys(edited).length + ' files edited.');
