// Applique une fiche de traduction du code (fiches 053 et suivantes).
//
// Une fiche de traduction contient trois sortes de changements, lus dans cet ordre :
//   1. des textes (commentaires, libellés de tests) : « <!-- texte: chemin --> », un bloc « avant »,
//      « Remplacer par : », un bloc « après ». Chaque « avant » doit se trouver une seule fois.
//   2. des noms : « <!-- noms: chemin --> » puis un tableau « | ancien | nouveau | ». Chaque
//      déclaration de ce nom dans ce fichier (fonction, variable, type, propriété, paramètre…) est
//      renommée par le compilateur TypeScript, avec toutes ses utilisations dans tout le projet,
//      comme « Renommer le symbole » de VS Code. Les simples rechercher-remplacer ne sont jamais
//      utilisés : un mot identique ailleurs n'est pas touché.
//   3. des fichiers : « <!-- fichiers --> » puis un tableau « | ancien chemin | nouveau chemin | ».
//      Les imports, les require et les jest.mock qui les visent suivent.
// Rien n'est écrit si un seul changement échoue.
//
// Utilisation, depuis le dossier du projet : node docs/fiches/outils/renommer.js . docs/fiches/FICHE-NNN-….md
const fs = require('fs');
const path = require('path');
const ts = require(require.resolve('typescript', { paths: [path.resolve(process.argv[2] || '.')] }));

const root = path.resolve(process.argv[2] || '.');
const sheetPath = path.resolve(root, process.argv[3]);
const sheet = fs.readFileSync(sheetPath, 'utf8').replace(/\r\n/g, '\n');
const abs = rel => path.join(root, rel).replace(/\\/g, '/');
const relOf = file => path.relative(root, file).replace(/\\/g, '/');

// ---- 0. Les fichiers du projet, en mémoire --------------------------------------------------
const config = ts.parseJsonConfigFileContent(
  ts.readConfigFile(path.join(root, 'tsconfig.json'), ts.sys.readFile).config,
  ts.sys,
  root
);
const projectFiles = config.fileNames
  .map(f => f.replace(/\\/g, '/'))
  .filter(f => !f.includes('/node_modules/') && (!f.endsWith('.d.ts') || f.endsWith('expo-env.d.ts')));
const texts = new Map(); // chemin absolu -> { text, crlf, version }
function load(file) {
  if (!texts.has(file)) {
    const raw = fs.readFileSync(file, 'utf8');
    texts.set(file, { text: raw.replace(/\r\n/g, '\n'), crlf: raw.includes('\r\n'), version: 0, original: raw });
  }
  return texts.get(file);
}
for (const f of projectFiles) if (fs.existsSync(f)) load(f);
const setText = (file, text) => {
  const entry = load(file);
  if (entry.text !== text) {
    entry.text = text;
    entry.version += 1;
  }
};
const problems = [];

// ---- 1. Les textes ---------------------------------------------------------------------------
const textRe = /<!-- texte: (.+?) -->\n+```[a-z]*\n([\s\S]*?)\n```\n+Remplacer par :\n+```[a-z]*\n([\s\S]*?)\n```/g;
for (const m of sheet.matchAll(textRe)) {
  const file = abs(m[1].trim());
  if (!fs.existsSync(file)) {
    problems.push(`${m[1]} : fichier absent`);
    continue;
  }
  const entry = load(file);
  const count = entry.text.split(m[2]).length - 1;
  if (count !== 1) {
    problems.push(`${m[1]} : texte trouvé ${count} fois : ${m[2].split('\n')[0].slice(0, 70)}`);
    continue;
  }
  setText(file, entry.text.replace(m[2], () => m[3]));
}
if (problems.length) fail();

// ---- 2. Les noms -----------------------------------------------------------------------------
const rowsAfter = marker => {
  const rows = [];
  for (const m of sheet.matchAll(new RegExp(`<!-- ${marker}(?:: (.+?))? -->\\n+((?:\\|.*\\|\\n?)+)`, 'g'))) {
    for (const line of m[2].trim().split('\n')) {
      const cells = line.split('|').slice(1, -1).map(c => c.trim().replace(/^`|`$/g, ''));
      if (cells.length < 2 || /^-+$/.test(cells[0]) || cells[0] === 'ancien' || cells[0] === 'ancien chemin') continue;
      rows.push({ file: m[1] && m[1].trim(), from: cells[0], to: cells[1] });
    }
  }
  return rows;
};
const nameRows = rowsAfter('noms');
const fileRows = rowsAfter('fichiers');

const host = {
  getScriptFileNames: () => [...texts.keys()].filter(f => /\.(ts|tsx|js|jsx)$/.test(f)),
  getScriptVersion: f => String(texts.get(f.replace(/\\/g, '/'))?.version ?? 0),
  getScriptSnapshot: f => {
    const key = f.replace(/\\/g, '/');
    if (texts.has(key)) return ts.ScriptSnapshot.fromString(texts.get(key).text);
    return fs.existsSync(f) ? ts.ScriptSnapshot.fromString(fs.readFileSync(f, 'utf8')) : undefined;
  },
  getCurrentDirectory: () => root,
  getCompilationSettings: () => config.options,
  getDefaultLibFileName: o => ts.getDefaultLibFilePath(o),
  fileExists: f => texts.has(f.replace(/\\/g, '/')) || ts.sys.fileExists(f),
  readFile: f => texts.get(f.replace(/\\/g, '/'))?.text ?? ts.sys.readFile(f),
  readDirectory: ts.sys.readDirectory,
  directoryExists: ts.sys.directoryExists,
  getDirectories: ts.sys.getDirectories,
};
const service = ts.createLanguageService(host, ts.createDocumentRegistry());

const DECLARATIONS = new Set([
  ts.SyntaxKind.VariableDeclaration, ts.SyntaxKind.FunctionDeclaration, ts.SyntaxKind.Parameter,
  ts.SyntaxKind.InterfaceDeclaration, ts.SyntaxKind.TypeAliasDeclaration, ts.SyntaxKind.ClassDeclaration,
  ts.SyntaxKind.EnumDeclaration, ts.SyntaxKind.EnumMember, ts.SyntaxKind.PropertySignature,
  ts.SyntaxKind.PropertyDeclaration, ts.SyntaxKind.MethodDeclaration, ts.SyntaxKind.MethodSignature,
  ts.SyntaxKind.PropertyAssignment, ts.SyntaxKind.ShorthandPropertyAssignment, ts.SyntaxKind.BindingElement,
  ts.SyntaxKind.TypeParameter, ts.SyntaxKind.GetAccessor, ts.SyntaxKind.SetAccessor, ts.SyntaxKind.ModuleDeclaration,
]);

/** Whether the name at `position` is a `{ a }` of a destructuring (the local and the property at once). */
function isShorthandBinding(file, position) {
  const source = service.getProgram().getSourceFile(file);
  let result = false;
  const visit = node => {
    if (result || position < node.getFullStart() || position >= node.getEnd()) return;
    if (ts.isBindingElement(node) && !node.propertyName && ts.isIdentifier(node.name) && node.name.getStart(source) === position) {
      result = true;
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return result;
}

// Calls whose object keys are data, not code (fiche 058): the holes of a translated text
// (`translate(language, 'invite.whenAt', { day, time })` fills « {day} »), and what JSON.stringify
// writes. Such a key keeps its name; a shorthand `{ day }` still sees its local renamed.
const DATA_CALLS = new Set(['translate', 't', 'JSON.stringify']);
function isDataKey(property) {
  if (!ts.isPropertyAssignment(property) && !ts.isShorthandPropertyAssignment(property)) return false;
  // A key of a library's type keeps its name too: `{ start, end }` of date-fns, the options of
  // Intl.DateTimeFormat (`{ year: 'numeric' }`)
  const checker = service.getProgram().getTypeChecker();
  const context = checker.getContextualType(property.parent);
  if (context && ts.isIdentifier(property.name)) {
    const types = context.isUnion() ? context.types : [context];
    for (const type of types) {
      const symbol = checker.getPropertyOfType(checker.getApparentType(type), property.name.text);
      if (symbol?.declarations?.some(d => d.getSourceFile().fileName.replace(/\\/g, '/').includes('/node_modules/'))) return true;
    }
  }
  let node = property.parent;
  while (node && (ts.isObjectLiteralExpression(node) || ts.isPropertyAssignment(node) || ts.isArrayLiteralExpression(node) ||
    ts.isSpreadAssignment(node) || ts.isParenthesizedExpression(node) || ts.isConditionalExpression(node) || ts.isAsExpression(node))) {
    if (node.parent && ts.isCallExpression(node.parent) && node.parent.arguments.includes(node)) {
      return DATA_CALLS.has(node.parent.expression.getText());
    }
    node = node.parent;
  }
  return false;
}

/** Every declaration called `name` in `file`. */
function findDeclarations(file, name) {
  const source = service.getProgram().getSourceFile(file);
  const found = [];
  const visit = node => {
    if (ts.isIdentifier(node) && node.text === name) {
      const parent = node.parent;
      // `{ a }` in a destructuring: the local `a`; `{ a: b }`: only `b` is a declaration here
      if (parent && DECLARATIONS.has(parent.kind) && parent.name === node && !(ts.isBindingElement(parent) && parent.propertyName) && !isDataKey(parent)) {
        found.push(node.getStart(source));
      }
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

// The edits of all the names, by place. A shorthand `{ ton }` may be reached twice: once as the
// property (`nouveau: ancien`), once as the local (`ancien: nouveau`): both make `propriete: local`.
const pending = new Map(); // "file#start" -> { start, length, newText, oldProp, newProp, oldLocal, newLocal }
function addEdit(file, start, length, prefix, name, suffix) {
  const key = `${file}#${start}`;
  if (protectedSpans.has(key) && prefix !== `${protectedSpans.get(key)}: `) {
    problems.push(`${relOf(file)} : « ${protectedSpans.get(key)} » est protégé (rangé en JSON), le renommage « ${name} » le toucherait`);
    return;
  }
  const edit = { start, length, newText: prefix + name + suffix };
  if (suffix.startsWith(': ')) Object.assign(edit, { newProp: name, oldLocal: suffix.slice(2) }); // the property was renamed
  else if (prefix.endsWith(': ')) Object.assign(edit, { oldProp: prefix.slice(0, -2), newLocal: name }); // the local was renamed
  const was = pending.get(key);
  if (!was) {
    pending.set(key, edit);
    return;
  }
  if (was.newText === edit.newText) return;
  const merged = { ...was, ...Object.fromEntries(Object.entries(edit).filter(([, v]) => v !== undefined)) };
  if ((merged.newProp ?? merged.oldProp) && (merged.newLocal ?? merged.oldLocal) && (was.newProp ?? edit.newProp) && (was.newLocal ?? edit.newLocal)) {
    merged.newText = `${merged.newProp}: ${merged.newLocal}`;
    pending.set(key, merged);
    return;
  }
  problems.push(`${relOf(file)} : deux renommages au même endroit (${was.newText} / ${edit.newText})`);
}

function applyEdits(byFile) {
  for (const [file, edits] of byFile) {
    let text = load(file).text;
    edits.sort((a, b) => b.start - a.start);
    for (const e of edits) text = text.slice(0, e.start) + e.newText + text.slice(e.start + e.length);
    setText(file, text);
  }
}

// Protected names: « <!-- proteges: chemin --> » then « | Type.propriete | pourquoi | ». The
// properties of a shape saved as JSON (settings, backups) keep their name, or the saved data
// would no longer be read. Every place that is one of them is refused, except a shorthand
// `{ primary }` whose local is renamed (it becomes `{ primary: principale }`: the key stays).
const protectedSpans = new Map(); // "file#start" -> the protected name
for (const m of sheet.matchAll(/<!-- proteges: (.+?) -->\n+((?:\|.*\|\n?)+)/g)) {
  const file = abs(m[1].trim());
  const source = service.getProgram().getSourceFile(file);
  for (const line of m[2].trim().split('\n')) {
    const cell = line.split('|')[1]?.trim().replace(/^`|`$/g, '');
    if (!cell || !cell.includes('.') || /^-+$/.test(cell)) continue;
    const [owner, prop] = cell.split('.');
    let position = null;
    const visit = node => {
      if (position !== null) return;
      if ((ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name.text === owner) {
        const inner = n => {
          if (position === null && ts.isPropertySignature(n) && ts.isIdentifier(n.name) && n.name.text === prop) position = n.name.getStart(source);
          ts.forEachChild(n, inner);
        };
        inner(node);
        return;
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    if (position === null) {
      problems.push(`${m[1]} : protégé introuvable « ${cell} »`);
      continue;
    }
    for (const loc of service.findRenameLocations(file, position, false, false, { providePrefixAndSuffixTextForRename: false }) || []) {
      protectedSpans.set(`${loc.fileName.replace(/\\/g, '/')}#${loc.textSpan.start}`, prop);
    }
  }
}
if (problems.length) fail();

// Renames inside jest.mock factories, which the compiler does not tie to the mocked module
const mockRenames = []; // { module: absolute path without extension, from, to }

for (const row of nameRows) {
  const file = abs(row.file);
  if (!texts.has(file)) {
    problems.push(`${row.file} : fichier absent (noms)`);
    continue;
  }
  // Every declaration of this name in this file, all found on the same, unchanged program: the
  // edits are gathered and written at the end in one go (one build of the project, not one per name)
  // A protected property bearing the same name as a local is left alone; the local is renamed
  const positions = findDeclarations(file, row.from).filter(p => !protectedSpans.has(`${file}#${p}`));
  if (!positions.length) problems.push(`${row.file} : aucune déclaration « ${row.from} » (hors noms protégés)`);
  for (const position of positions) {
    const info = service.getRenameInfo(file, position, { allowRenameOfImportPath: false });
    if (!info.canRename) {
      problems.push(`${row.file} : ${row.from} ne peut pas être renommé (${info.localizedErrorMessage})`);
      continue;
    }
    const locations = service.findRenameLocations(file, position, false, false, { providePrefixAndSuffixTextForRename: true }) || [];
    const library = locations.find(loc => loc.fileName.replace(/\\/g, '/').includes('/node_modules/'));
    if (library) {
      problems.push(`${row.file} : ${row.from} est aussi un nom d'une bibliothèque (${relOf(library.fileName)}) : à garder`);
      continue;
    }
    for (const loc of locations) {
      const f = loc.fileName.replace(/\\/g, '/');
      addEdit(f, loc.textSpan.start, loc.textSpan.length, loc.prefixText || '', row.to, loc.suffixText || '');
      // `const { showSnackbar } = useAppStore()`: the local bore the property's name, it follows it
      if ((loc.suffixText || '') === `: ${row.from}` && isShorthandBinding(f, loc.textSpan.start)) {
        const local = service.findRenameLocations(f, loc.textSpan.start, false, false, { providePrefixAndSuffixTextForRename: true }) || [];
        for (const l of local) addEdit(l.fileName.replace(/\\/g, '/'), l.textSpan.start, l.textSpan.length, l.prefixText || '', row.to, l.suffixText || '');
      }
    }
  }
  mockRenames.push({ module: file.replace(/\.(web\.)?(ts|tsx|js)$/, ''), from: row.from, to: row.to });
}
if (problems.length) fail();
{
  const byFile = new Map();
  for (const [key, edit] of pending) {
    const file = key.slice(0, key.lastIndexOf('#'));
    if (!byFile.has(file)) byFile.set(file, []);
    byFile.get(file).push(edit);
  }
  applyEdits(byFile);
}

// jest.mock('<module>', () => ({ Old: …, old: … })): rename the keys of the mocked module's names
const resolveSpecifier = (fromFile, spec) => {
  let target = null;
  if (spec.startsWith('@/assets/')) target = path.join(root, 'assets', spec.slice(9));
  else if (spec.startsWith('@/')) target = path.join(root, 'src', spec.slice(2));
  else if (spec.startsWith('.')) target = path.join(path.dirname(fromFile), spec);
  return target && target.replace(/\\/g, '/').replace(/\.(web\.)?(ts|tsx|js)$/, '');
};
if (mockRenames.length) {
  for (const [file, entry] of texts) {
    if (!entry.text.includes('jest.mock(')) continue;
    let text = entry.text;
    const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    const edits = [];
    const visit = node => {
      if (ts.isCallExpression(node) && node.expression.getText(source) === 'jest.mock' && node.arguments.length >= 2 && ts.isStringLiteral(node.arguments[0])) {
        const target = resolveSpecifier(file, node.arguments[0].text);
        const wanted = new Map(mockRenames.filter(r => r.module === target || r.module === `${target}/index`).map(r => [r.from, r.to]));
        if (wanted.size) {
          const inner = n => {
            if ((ts.isPropertyAssignment(n) || ts.isMethodDeclaration(n) || ts.isShorthandPropertyAssignment(n)) && ts.isIdentifier(n.name) && wanted.has(n.name.text)) {
              const prefix = ts.isShorthandPropertyAssignment(n) ? `${wanted.get(n.name.text)}: ` : '';
              edits.push({ start: n.name.getStart(source), length: n.name.text.length, newText: prefix ? `${prefix}${n.name.text}` : wanted.get(n.name.text) });
            }
            ts.forEachChild(n, inner);
          };
          inner(node.arguments[1]);
        }
      }
      ts.forEachChild(node, visit);
    };
    visit(source);
    if (edits.length) applyEdits(new Map([[file, edits]]));
  }
}

// ---- 3. Les fichiers -------------------------------------------------------------------------
const moves = [];
for (const row of fileRows) {
  const from = abs(row.from);
  const to = abs(row.to);
  if (!texts.has(from) && !fs.existsSync(from)) problems.push(`${row.from} : fichier absent (déplacement)`);
  else if (fs.existsSync(to)) problems.push(`${row.to} : existe déjà`);
  else moves.push({ from, to });
}
if (problems.length) fail();
// All the moves are asked of the same program (one build). An import from one moved file to
// another may get two answers: the one from the move of the imported file wins.
{
  const chosen = new Map(); // "file#start" -> { start, length, newText, byTarget }
  for (const move of moves) {
    for (const change of service.getEditsForFileRename(move.from, move.to, {}, {})) {
      const f = change.fileName.replace(/\\/g, '/');
      for (const e of change.textChanges) {
        const key = `${f}#${e.span.start}`;
        const edit = { start: e.span.start, length: e.span.length, newText: e.newText, byTarget: f !== move.from };
        const was = chosen.get(key);
        if (!was || (!was.byTarget && edit.byTarget)) chosen.set(key, edit);
      }
    }
  }
  const byFile = new Map();
  for (const [key, edit] of chosen) {
    const f = key.slice(0, key.lastIndexOf('#'));
    if (!byFile.has(f)) byFile.set(f, []);
    byFile.get(f).push(edit);
  }
  applyEdits(byFile);
}
for (const move of moves) {
  // jest.mock / require / jest.requireActual strings the compiler leaves alone
  const oldModule = move.from.replace(/\.(web\.)?(ts|tsx|js)$/, '');
  const newBase = path.basename(move.to).replace(/\.(web\.)?(ts|tsx|js)$/, '');
  const oldBase = path.basename(oldModule);
  for (const [file, entry] of texts) {
    const text = entry.text.replace(/((?:jest\.(?:mock|requireActual|doMock|unmock)|require)\(\s*['"])([^'"]+)(['"])/g, (all, a, spec, c) => {
      if (resolveSpecifier(file, spec) !== oldModule) return all;
      return `${a}${spec.replace(new RegExp(`${oldBase.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`), newBase)}${c}`;
    });
    setText(file, text);
  }
  const entry = load(move.from);
  texts.delete(move.from);
  texts.set(move.to, { ...entry, version: entry.version + 1, moved: move.from });
}

// ---- Nettoyage : `{ ton: ton }` redevient `{ ton }` ---------------------------------------------
// The compiler keeps the old name on the other side of a shorthand (`{ joursRestants: daysLeft }`);
// once both sides bear the new name, the shorthand comes back.
for (const [file, entry] of texts) {
  if (entry.version === 0 || !/\.(ts|tsx)$/.test(file)) continue;
  const source = ts.createSourceFile(file, entry.text, ts.ScriptTarget.Latest, true, file.endsWith('.tsx') ? ts.ScriptKind.TSX : ts.ScriptKind.TS);
  const edits = [];
  const visit = node => {
    if (ts.isPropertyAssignment(node) && ts.isIdentifier(node.name) && ts.isIdentifier(node.initializer) && node.name.text === node.initializer.text) {
      edits.push({ start: node.name.getStart(source), length: node.initializer.getEnd() - node.name.getStart(source), newText: node.name.text });
    } else if (ts.isBindingElement(node) && node.propertyName && ts.isIdentifier(node.propertyName) && ts.isIdentifier(node.name) && node.propertyName.text === node.name.text) {
      edits.push({ start: node.propertyName.getStart(source), length: node.name.getEnd() - node.propertyName.getStart(source), newText: node.name.text });
    } else if (ts.isImportSpecifier(node) && node.propertyName && ts.isIdentifier(node.propertyName) && node.propertyName.text === node.name.text) {
      edits.push({ start: node.propertyName.getStart(source), length: node.name.getEnd() - node.propertyName.getStart(source), newText: node.name.text });
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  if (edits.length) applyEdits(new Map([[file, edits]]));
}

// ---- Écriture --------------------------------------------------------------------------------
let written = 0;
for (const [file, entry] of texts) {
  const out = entry.crlf ? entry.text.replace(/\n/g, '\r\n') : entry.text;
  if (entry.moved) {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    fs.writeFileSync(file, out);
    fs.rmSync(entry.moved);
    written += 1;
  } else if (out !== entry.original) {
    fs.writeFileSync(file, out);
    written += 1;
  }
}
console.log(`Fiche appliquée : ${nameRows.length} noms, ${moves.length} fichiers déplacés, ${written} fichiers écrits.`);

function fail() {
  console.error('Rien n’est écrit :\n' + problems.join('\n'));
  process.exit(1);
}
