// Fiche 060 : écrit les migrations de src/database/migrations.ts dans un fichier JSON, pour les
// rejouer hors de l'appli (essai-migration-47.py). Usage : node extraire-migrations.js <projet> <sortie.json>
const path = require('path');
const fs = require('fs');
const racine = path.resolve(process.argv[2]);
const ts = require(path.join(racine, 'node_modules', 'typescript'));
const source = fs.readFileSync(path.join(racine, 'src', 'database', 'migrations.ts'), 'utf8');
const js = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 } }).outputText;
const module_ = { exports: {} };
new Function('module', 'exports', js)(module_, module_.exports);
fs.writeFileSync(process.argv[3], JSON.stringify(module_.exports.MIGRATIONS));
console.log(module_.exports.MIGRATIONS.length + ' migrations');
