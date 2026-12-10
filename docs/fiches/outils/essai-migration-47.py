# Fiche 060 : applique les migrations 1 a 46 a une base pleine en memoire, puis la 47, et controle
# que les etapes sont recopiees a l identique sans rien toucher d autre.
# Usage : python -I essai-migration-47.py migrations.json
import json, sqlite3, sys
migs = json.load(open(sys.argv[1], encoding='utf-8'))
db = sqlite3.connect(':memory:'); db.execute('PRAGMA foreign_keys = ON')
for m in migs:
    if m['version'] < 47: db.executescript(m['sql'])
N='2026-12-10T10:00:00.000Z'
# Une base pleine : 200 taches avec 3 sous-taches, 100 rappels avec une liste de 2, 50 moments
for i in range(200):
    db.execute("INSERT INTO tasks (id,title,status,priority,created_at,updated_at,focus_minutes) VALUES (?,?, 'INBOX','NORMAL',?,?,?)", (f't{i}', f'Tache {i}', N, N, i))
    for j in range(3):
        db.execute("INSERT INTO subtasks (id,task_id,title,is_completed,position,created_at,completed_at) VALUES (?,?,?,?,?,?,?)", (f's{i}-{j}', f't{i}', f'Etape {j} de l\'élément {i}', j%2, j, N, N if j%2 else None))
for i in range(100):
    db.execute("INSERT INTO reminders (id,title,scheduled_at,created_at,updated_at,estimated_minutes) VALUES (?,?,?,?,?,30)", (f'r{i}', f'Rappel {i}', N, f'2026-01-{(i%28)+1:02d}T08:00:00.000Z', N))
    for j in range(2):
        db.execute("INSERT INTO reminder_checklist_items (id,reminder_id,title,is_completed,position) VALUES (?,?,?,?,?)", (f'c{i}-{j}', f'r{i}', f'Liste {j}', j, j))
for i in range(50):
    db.execute("INSERT INTO events (id,title,start_at,end_at,created_at,updated_at,location) VALUES (?,?,?,?,?,?, 'Chez Léa')", (f'e{i}', f'Moment {i}', N, N, N, N))
db.commit()
avant = {t: db.execute(f'SELECT * FROM {t} ORDER BY id').fetchall() for t in ['tasks','reminders','events','subtasks','reminder_checklist_items']}
m47 = [m for m in migs if m['version'] == 47][0]
db.executescript(m47['sql'])
ok = True
def check(nom, cond):
    global ok; ok = ok and cond; print(('OK   ' if cond else 'ECHEC'), nom)
check('etapes : 600 + 200 lignes', db.execute('SELECT COUNT(*) FROM etapes').fetchone()[0] == 800)
check('etapes des taches identiques aux sous-taches', db.execute("""SELECT COUNT(*) FROM subtasks s JOIN etapes e ON e.id = s.id
  WHERE e.owner_kind='task' AND e.owner_id=s.task_id AND e.title=s.title AND e.is_completed=s.is_completed AND e.position=s.position
  AND e.created_at=s.created_at AND e.completed_at IS s.completed_at AND e.parent_step_id IS NULL""").fetchone()[0] == 600)
check('etapes des rappels identiques aux listes, date du rappel', db.execute("""SELECT COUNT(*) FROM reminder_checklist_items c JOIN etapes e ON e.id = c.id
  JOIN reminders r ON r.id = c.reminder_id WHERE e.owner_kind='reminder' AND e.owner_id=c.reminder_id AND e.title=c.title
  AND e.is_completed=c.is_completed AND e.position=c.position AND e.created_at=r.created_at""").fetchone()[0] == 200)
for t in ['subtasks','reminder_checklist_items']:
    check(f'{t} inchangee', db.execute(f'SELECT * FROM {t} ORDER BY id').fetchall() == avant[t])
for t in ['tasks','reminders','events']:
    apres = db.execute(f'SELECT * FROM {t} ORDER BY id').fetchall()
    n = len(avant[t][0])
    check(f'{t} : anciennes colonnes intactes, nouvelles vides', all(a == b[:n] and all(v is None for v in b[n:]) for a, b in zip(avant[t], apres)) and len(apres) == len(avant[t]))
# Rejouer la recopie ne duplique rien (restauration)
copie = m47['sql'][m47['sql'].index('INSERT OR IGNORE INTO etapes'):]
db.executescript(copie)
check('recopie rejouee : toujours 800', db.execute('SELECT COUNT(*) FROM etapes').fetchone()[0] == 800)
check('integrite', db.execute('PRAGMA integrity_check').fetchone()[0] == 'ok')
check('liens', db.execute('PRAGMA foreign_key_check').fetchall() == [])
print('SQLite', sqlite3.sqlite_version, '->', 'TOUT BON' if ok else 'PROBLEME')
