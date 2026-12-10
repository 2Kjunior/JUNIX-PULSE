# FICHE OPÉRATOIRE N° 059 — La bande « Cette semaine » en petites pastilles

Projet : **Junix Pulse** · Date : 10 décembre 2026 · Suite de : [FICHE 058](FICHE-058-code-en-francais-regles-3.md) · Décidé dans : [ÉTUDE 002](../etudes/ETUDE-002-modele-de-l-appli.md), section 21 (19.10, ordre A)

---

## 1. Objectif

| Ta demande | Ce que fait cette fiche |
|---|---|
| la carte « Rencontre avec le responsable » en haut de la vue Semaine est trop grande, la semaine ne se voit plus | la bande « Cette semaine » reprend sa **hauteur de pastille** (44 points), la grille regagne la place |
| regarder aussi les autres sortes de cartes | chaque pastille montre une **icône de sa sorte** : 📅 calendrier pour un moment, 🔔 cloche pour un rappel (avant : un simple point de couleur) |

| Avant | Après |
|---|---|
| ![Avant](images/fiche-059-bande-avant.jpg) | ![Après](images/fiche-059-bande-apres.png) |
| *Figure 59-1 — la bande mesure 260 points, sa pastille est étirée* | *Figure 59-2 — la bande mesure 48 points, la grille commence juste dessous* |

*Captures réelles (web, 375 px).*

## 2. État de départ

| À vérifier | Comment | Résultat attendu |
|---|---|---|
| La fiche 058 est commitée | `git log --oneline -1` | `e2346ec refactor(fr): the code in French (6): the rules, part 3` |
| Tout passe | `npx jest` | `Tests: 2422 passed` |

## 3. Matériel

Rien de nouveau. L'icône vient d'`@expo/vector-icons` (Ionicons), déjà importé dans le fichier.

## 4. Hypothèses

- **La cause** : la bande est un `ScrollView` horizontal placé dans une colonne qui remplit l'écran. Sans `flexGrow: 0`, un `ScrollView` grandit pour prendre la place libre, et ses enfants s'étirent en hauteur (`alignItems: 'stretch'` par défaut). La pastille, qui n'a qu'une hauteur **minimale** (44), devenait aussi haute que la bande.
- **Le remède** : la bande ne grandit plus (`flexGrow: 0`, `flexShrink: 0`), et son contenu n'étire plus ses enfants (`alignItems: 'flex-start'`).
- La bande montre toujours les **moments et les rappels** seulement (une tâche n'a pas d'heure où sauter dans la grille).
- La couleur de l'icône reste celle de la carte (son allure, ou la couleur choisie).
- `elementsBandeSemaine` devient **générique** : elle rend les éléments tels qu'on les lui donne, avec leurs champs en plus (ici `rappel`). Son tri et son filtre ne changent pas.

## 5. Carte de l'intervention

| Fichier | Action |
|---|---|
| `components/schedule/WeeklyTimetableGrid.tsx` | la bande ne grandit plus ; l'icône de sorte remplace le point ; l'indentation du `map` remise d'aplomb |
| `domain/rules/regles-vue-semaine.ts` | `elementsBandeSemaine<T>` garde les champs en plus |
| `__tests__/week-view.test.ts` | un test : la sorte passe à travers le tri |

## 6. Sauvegarde

`git status` : seuls ces 3 fichiers et cette fiche (hors `docs/motion/`, `docs/etudes/`, FICHE-M01). Aucune migration, aucune donnée touchée.

## 7. Pas à pas

### 7.1 La règle garde ce qu'on lui donne

Dans `src/domain/rules/regles-vue-semaine.ts`, la signature de `elementsBandeSemaine` :

```ts
// Avant
export function elementsBandeSemaine(
  elements: readonly ElementBandeSemaine[],
  { indexAujourdhui, minutesMaintenant, limite = 12 }: { indexAujourdhui: number | null; minutesMaintenant: number; limite?: number }
): ElementBandeSemaine[] {

// Après
export function elementsBandeSemaine<T extends ElementBandeSemaine>(
  elements: readonly T[],
  { indexAujourdhui, minutesMaintenant, limite = 12 }: { indexAujourdhui: number | null; minutesMaintenant: number; limite?: number }
): T[] {
```

`<T extends ElementBandeSemaine>` veut dire : « n'importe quel objet qui a **au moins** les champs d'un élément de bande ». Le corps (`filter`, `slice`, `sort`) ne change pas : il ne fait que trier et couper, donc il rend des `T`.

### 7.2 Chaque élément dit s'il sonne

Dans `src/components/schedule/WeeklyTimetableGrid.tsx`, le `map` qui prépare la bande (vers la ligne 541) gagne une ligne :

```tsx
          .map(b => ({
            id: b.id,
            label: b.label,
            // Sa sorte donne l'icône de sa pastille : un calendrier pour un moment, une cloche pour un rappel
            rappel: b.scheduleId === 'reminder',
            indexJour: displayedDays.findIndex(d => d.num === b.dayOfWeek),
            minutes: timeToMinutes(b.startTime),
            startTime: b.startTime,
          }))
          .filter(item => item.indexJour >= 0),
```

(Les trois lignes `indexJour`, `minutes`, `startTime` étaient trop indentées (reste d'un renommage) : elles sont remises à 12 espaces.)

### 7.3 La bande ne grandit plus

Le `ScrollView` de la bande (vers la ligne 619) :

```tsx
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          // Sans flexGrow: 0, la bande prend toute la place libre et étire ses pastilles (fiche 059)
          style={styles.bandScroll}
          contentContainerStyle={styles.band}
          accessibilityLabel={t('weekGrid.thisWeek')}
        >
```

Et dans les styles, en bas du fichier :

```ts
    bandScroll: {
      flexGrow: 0,
      flexShrink: 0,
    },
    band: {
      gap: Espacement.xs,
      paddingBottom: Espacement.xs,
      alignItems: 'flex-start',
    },
```

### 7.4 L'icône remplace le point

Dans la pastille :

```tsx
                <View style={styles.bandChipTop}>
                  <Ionicons name={item.rappel ? 'notifications-outline' : 'calendar-outline'} size={11} color={color} />
                  <Text style={styles.bandWhen}>{`${day.label} ${item.startTime}`}</Text>
                </View>
```

Le style `bandDot` ne sert plus : il est retiré.

### 7.5 Le test

À la fin de `src/__tests__/week-view.test.ts`, dans le bloc de la bande :

```ts
  it("garde ce qu'on donne en plus à un élément, comme sa sorte (fiche 059)", () => {
    const items = [
      { id: 'cloche', label: 'Appeler Zoé', indexJour: 1, minutes: 18 * 60, startTime: '18:00', rappel: true },
      { id: 'moment', label: 'Réunion', indexJour: 0, minutes: 9 * 60, startTime: '09:00', rappel: false },
    ];
    expect(elementsBandeSemaine(items, { indexAujourdhui: null, minutesMaintenant: 0 }).map(i => [i.id, i.rappel])).toEqual([
      ['moment', false],
      ['cloche', true],
    ]);
  });
```

Le titre est entre guillemets doubles à cause de l'apostrophe de « qu'on ».

## 8. Vérification

| Contrôle | Commande | Résultat |
|---|---|---|
| Le test de la vue Semaine | `npx jest src/__tests__/week-view.test.ts` | `Tests: 5 passed` |
| Tous les tests | `npx jest` | `Test Suites: 116 passed`, `Tests: 2423 passed` |
| Les types | `npx tsc --noEmit` | aucune erreur |
| Le style du code | `npx eslint` sur les 3 fichiers | aucune erreur |
| Sur le web (375 px) | Planning › Semaine, un moment demain 04:00 | bande **260 → 48 points**, pastille **256 → 44 points** (mesurés dans la page) ; l'icône calendrier est visible |

## 9. Retour arrière

```powershell
git checkout -- src/components/schedule/WeeklyTimetableGrid.tsx src/domain/rules/regles-vue-semaine.ts src/__tests__/week-view.test.ts
```

## 10. Bilan

- Fait : la bande reprend sa taille, chaque pastille montre sa sorte. 2423 tests passent (un de plus).
- Vu sur le web : la taille (mesurée) et l'icône calendrier d'un moment. **L'icône cloche d'un rappel n'a pas été vue à l'écran** : elle est couverte par le test 7.5 et par le type, à regarder au prochain essai sur téléphone.
- Pas d'APK.
