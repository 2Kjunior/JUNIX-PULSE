// Les zones à toucher dont le style annonce moins de 48 (fiche 079, lot B).
// Lit le code avec le compilateur TypeScript ; utilisé par src/__tests__/zones-079.test.ts.
const ts = require('typescript');
const fs = require('fs');
const path = require('path');

const MINIMUM = 48;
const ESPACEMENTS = { xxs: 2, xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32 };
const BALISES = /^(TouchableOpacity|Pressable|TouchableHighlight|TouchableWithoutFeedback|AnimatedPressable)$/;
// Les grilles denses, où 48 ne tient pas : la même chose se touche en grand ailleurs
const EXCEPTIONS = ['WeeklyTimetableGrid.tsx:allDayTaskPill', 'WeeklyTimetableGrid.tsx:backgroundBlockCard', 'MonthView.tsx:cell'];

function nombre(texte) {
  if (texte == null) return null;
  if (/^\d+(\.\d+)?$/.test(texte)) return Number(texte);
  const m = texte.match(/^Espacement\.(\w+)(\s*([+-])\s*(\d+))?$/);
  if (!m) return null;
  return ESPACEMENTS[m[1]] + (m[3] ? (m[3] === '+' ? 1 : -1) * Number(m[4]) : 0);
}

function zonesTropPetites(racine) {
  const fichiers = [];
  (function lire(dossier) {
    for (const e of fs.readdirSync(dossier, { withFileTypes: true })) {
      const chemin = path.join(dossier, e.name);
      if (e.isDirectory()) { if (e.name !== '__tests__') lire(chemin); }
      else if (/\.tsx?$/.test(chemin)) fichiers.push(chemin.replace(/\\/g, '/'));
    }
  })(racine);
  const arbres = new Map(fichiers.map((f) => [f, ts.createSourceFile(f, fs.readFileSync(f, 'utf8'),
    ts.ScriptTarget.Latest, true, f.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS)]));

  const styles = {};
  for (const [f, arbre] of arbres) {
    (function visiter(n) {
      if (ts.isPropertyAssignment(n) && ts.isObjectLiteralExpression(n.initializer)) {
        const props = {};
        for (const p of n.initializer.properties) if (ts.isPropertyAssignment(p)) props[p.name.getText()] = p.initializer.getText();
        if (['width', 'height', 'minHeight', 'minWidth', 'padding', 'paddingVertical', 'borderRadius', 'flexDirection'].some((k) => k in props)) {
          (styles[n.name.getText()] ||= []).push({ f, props, noeud: n.initializer });
        }
      }
      ts.forEachChild(n, visiter);
    })(arbre);
  }

  const zones = [];
  for (const [f, arbre] of arbres) {
    (function visiter(n) {
      const o = ts.isJsxElement(n) ? n.openingElement : ts.isJsxSelfClosingElement(n) ? n : null;
      if (o && BALISES.test(o.tagName.getText())) {
        const attributs = Object.fromEntries(o.attributes.properties.filter(ts.isJsxAttribute)
          .map((a) => [a.name.getText(), a.initializer ? a.initializer.getText() : 'true']));
        const noms = [...(attributs.style || '').matchAll(/[sS]tyles\.(\w+)/g)].map((m) => m[1]);
        const props = {};
        const definitions = [];
        for (const nom of noms) {
          const candidats = styles[nom] || [];
          const d = candidats.find((c) => c.f === f) || candidats.find((c) => c.f.includes('/styles/')) || candidats[0];
          if (d) { Object.assign(props, d.props); definitions.push({ nom, ...d }); }
        }
        // Les styles écrits directement dans la balise comptent aussi
        const attribut = o.attributes.properties.find((a) => ts.isJsxAttribute(a) && a.name.getText() === 'style');
        if (attribut?.initializer) {
          (function lireObjets(x) {
            if (ts.isObjectLiteralExpression(x)) {
              for (const p of x.properties) if (ts.isPropertyAssignment(p)) props[p.name.getText()] = p.initializer.getText();
            }
            ts.forEachChild(x, lireObjets);
          })(attribut.initializer);
        }
        const h = nombre(props.height) ?? nombre(props.minHeight);
        const l = nombre(props.width) ?? nombre(props.minWidth);
        const marge = nombre(props.paddingVertical) ?? nombre(props.padding);
        const autour = nombre((attributs.hitSlop || '').replace(/[{}]/g, '')) ?? (attributs.hitSlop ? 8 : 0);
        const estimee = h ?? (marge != null ? marge * 2 + 20 : null);
        const petite = (estimee != null && estimee < MINIMUM) || (l != null && l < MINIMUM);
        const exception = noms.some((nom) => EXCEPTIONS.includes(`${path.basename(f)}:${nom}`));
        if (petite && !exception && Math.min(estimee ?? MINIMUM, l || MINIMUM) + 2 * autour < MINIMUM) {
          zones.push({ fichier: f, ligne: arbre.getLineAndCharacterOfPosition(o.getStart()).line + 1, noms, hauteur: estimee, largeur: l, definitions });
        }
      }
      ts.forEachChild(n, visiter);
    })(arbre);
  }
  return zones;
}

module.exports = { zonesTropPetites, MINIMUM };
