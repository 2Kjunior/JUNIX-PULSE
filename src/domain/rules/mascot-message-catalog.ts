/**
 * Single catalogue of Pulse mascot messages (French, user-facing).
 * Every message exists in all eight variants: tu or vous, warm or sober tone, with or without
 * the first name. Sentences are never assembled from fragments. Pulse speaks in the feminine.
 *
 * Template syntax (rendered in mascot-message-rules):
 *   {name} {title} ...        plain parameter
 *   {count|tâche|tâches}      singular below 2, plural otherwise
 *   {de:person}               "de" or "d'" depending on the first letter
 */

export interface MessageForms {
  plain: string;
  named: string; // Contains {name}
}

export interface MessageVariants {
  warm: MessageForms;
  sober: MessageForms;
}

export interface MessageEntry {
  tu: MessageVariants;
  vous: MessageVariants;
}

type Form = readonly [plain: string, named: string];

function entry(tuWarm: Form, tuSober: Form, vousWarm: Form, vousSober: Form): MessageEntry {
  const forms = ([plain, named]: Form): MessageForms => ({ plain, named });
  return {
    tu: { warm: forms(tuWarm), sober: forms(tuSober) },
    vous: { warm: forms(vousWarm), sober: forms(vousSober) },
  };
}

export const MASCOT_MESSAGES = {
  // ─── Onboarding ───────────────────────────────────────────────────────────
  WELCOME: entry(
    ["Bienvenue, je suis Pulse ! Je t'aide à te souvenir, à planifier et à vivre.", "Bienvenue {name}, je suis Pulse ! Je t'aide à te souvenir, à planifier et à vivre."],
    ["Bienvenue. Je suis Pulse, ton assistante pour te souvenir, planifier et organiser tes journées.", "Bienvenue, {name}. Je suis Pulse, ton assistante pour te souvenir, planifier et organiser tes journées."],
    ["Bienvenue, je suis Pulse ! Je vous aide à vous souvenir, à planifier et à vivre.", "Bienvenue {name}, je suis Pulse ! Je vous aide à vous souvenir, à planifier et à vivre."],
    ["Bienvenue. Je suis Pulse, votre assistante pour vous souvenir, planifier et organiser vos journées.", "Bienvenue, {name}. Je suis Pulse, votre assistante pour vous souvenir, planifier et organiser vos journées."],
  ),
  DISCOVER_INTRO: entry(
    ["Voici les cinq choses que je garde pour toi.", "{name}, voici les cinq choses que je garde pour toi."],
    ["Voici les cinq éléments que je suis pour toi.", "{name}, voici les cinq éléments que je suis pour toi."],
    ["Voici les cinq choses que je garde pour vous.", "{name}, voici les cinq choses que je garde pour vous."],
    ["Voici les cinq éléments que je suis pour vous.", "{name}, voici les cinq éléments que je suis pour vous."],
  ),
  DISCOVER_VOICE: entry(
    ["Dis-moi une phrase, je remplis tout le reste.", "{name}, dis-moi une phrase, je remplis tout le reste."],
    ["Une phrase suffit : je remplis le reste.", "{name}, une phrase suffit : je remplis le reste."],
    ["Dites-moi une phrase, je remplis tout le reste.", "{name}, dites-moi une phrase, je remplis tout le reste."],
    ["Une phrase suffit : je remplis le reste.", "{name}, une phrase suffit : je remplis le reste."],
  ),
  DISCOVER_ALARM: entry(
    ["Quand c'est important, je sonne même téléphone verrouillé.", "{name}, quand c'est important, je sonne même téléphone verrouillé."],
    ["Les alarmes sonnent même écran verrouillé.", "{name}, les alarmes sonnent même écran verrouillé."],
    ["Quand c'est important, je sonne même téléphone verrouillé.", "{name}, quand c'est important, je sonne même téléphone verrouillé."],
    ["Les alarmes sonnent même écran verrouillé.", "{name}, les alarmes sonnent même écran verrouillé."],
  ),
  DISCOVER_WEEK: entry(
    ["Ta semaine tient sur un écran : glisse une carte pour la déplacer.", "{name}, ta semaine tient sur un écran : glisse une carte pour la déplacer."],
    ["La semaine se voit d'un coup d'œil ; une carte se déplace en la glissant.", "{name}, la semaine se voit d'un coup d'œil ; une carte se déplace en la glissant."],
    ["Votre semaine tient sur un écran : glissez une carte pour la déplacer.", "{name}, votre semaine tient sur un écran : glissez une carte pour la déplacer."],
    ["La semaine se voit d'un coup d'œil ; une carte se déplace en la glissant.", "{name}, la semaine se voit d'un coup d'œil ; une carte se déplace en la glissant."],
  ),
  DISCOVER_PEOPLE: entry(
    ["Et je te dis quand prendre des nouvelles de tes proches.", "Et {name}, je te dis quand prendre des nouvelles de tes proches."],
    ["Je signale les proches à qui donner des nouvelles.", "{name}, je signale les proches à qui donner des nouvelles."],
    ["Et je vous dis quand prendre des nouvelles de vos proches.", "Et {name}, je vous dis quand prendre des nouvelles de vos proches."],
    ["Je signale les proches à qui donner des nouvelles.", "{name}, je signale les proches à qui donner des nouvelles."],
  ),
  DISCOVER_TASK: entry(
    ["Une chose à faire se coche quand c'est fait.", "{name}, une chose à faire se coche quand c'est fait."],
    ["Une chose à faire se coche une fois faite.", "{name}, une chose à faire se coche une fois faite."],
    ["Une chose à faire se coche quand c'est fait.", "{name}, une chose à faire se coche quand c'est fait."],
    ["Une chose à faire se coche une fois faite.", "{name}, une chose à faire se coche une fois faite."],
  ),
  DISCOVER_REMINDER: entry(
    ["Un rappel sonne à l'heure que tu choisis.", "{name}, un rappel sonne à l'heure que tu choisis."],
    ["Un rappel sonne à l'heure choisie.", "{name}, un rappel sonne à l'heure choisie."],
    ["Un rappel sonne à l'heure que vous choisissez.", "{name}, un rappel sonne à l'heure que vous choisissez."],
    ["Un rappel sonne à l'heure choisie.", "{name}, un rappel sonne à l'heure choisie."],
  ),
  // The id stays DISCOVER_EVENT so nothing that names it breaks; the user now reads "moment"
  DISCOVER_EVENT: entry(
    ["Un moment prend sa place dans ton planning.", "{name}, un moment prend sa place dans ton planning."],
    ["Un moment occupe un créneau du planning.", "{name}, un moment occupe un créneau du planning."],
    ["Un moment prend sa place dans votre planning.", "{name}, un moment prend sa place dans votre planning."],
    ["Un moment occupe un créneau du planning.", "{name}, un moment occupe un créneau du planning."],
  ),
  DISCOVER_HABIT: entry(
    ["Une habitude revient : tu la coches à chaque fois.", "{name}, une habitude revient : tu la coches à chaque fois."],
    ["Une habitude se coche à chaque fois.", "{name}, une habitude se coche à chaque fois."],
    ["Une habitude revient : vous la cochez à chaque fois.", "{name}, une habitude revient : vous la cochez à chaque fois."],
    ["Une habitude se coche à chaque fois.", "{name}, une habitude se coche à chaque fois."],
  ),
  DISCOVER_GOAL: entry(
    ["Un objectif avance avec tes choses à faire et tes habitudes.", "{name}, un objectif avance avec tes choses à faire et tes habitudes."],
    ["Un objectif avance avec ses choses à faire et habitudes.", "{name}, un objectif avance avec ses choses à faire et habitudes."],
    ["Un objectif avance avec vos choses à faire et vos habitudes.", "{name}, un objectif avance avec vos choses à faire et vos habitudes."],
    ["Un objectif avance avec ses choses à faire et habitudes.", "{name}, un objectif avance avec ses choses à faire et habitudes."],
  ),
  PERSONALIZE_NAME: entry(
    ["Comment dois-je t'appeler ?", "{name}, c'est bien ton prénom ?"],
    ["Quel prénom dois-je utiliser ?", "{name}, c'est le prénom à utiliser ?"],
    ["Comment dois-je vous appeler ?", "{name}, c'est bien votre prénom ?"],
    ["Quel prénom dois-je utiliser ?", "{name}, c'est le prénom à utiliser ?"],
  ),
  PERSONALIZE_TIMEZONE: entry(
    ["Je vérifie que tes rappels sonnent à la bonne heure.", "{name}, je vérifie que tes rappels sonnent à la bonne heure."],
    ["Je contrôle le fuseau horaire de tes rappels.", "{name}, je contrôle le fuseau horaire de tes rappels."],
    ["Je vérifie que vos rappels sonnent à la bonne heure.", "{name}, je vérifie que vos rappels sonnent à la bonne heure."],
    ["Je contrôle le fuseau horaire de vos rappels.", "{name}, je contrôle le fuseau horaire de vos rappels."],
  ),
  // The 4th onboarding screen (sheet 044): a first reminder from a sentence
  TRY_INTRO: entry(
    ["Enchantée ! Essaie : écris ou dis une chose à ne pas oublier.", "Enchantée, {name} ! Essaie : écris ou dis une chose à ne pas oublier."],
    ["Essaie : écris ou dis une chose à ne pas oublier.", "{name}, essaie : écris ou dis une chose à ne pas oublier."],
    ["Enchantée ! Essayez : écrivez ou dites une chose à ne pas oublier.", "Enchantée, {name} ! Essayez : écrivez ou dites une chose à ne pas oublier."],
    ["Essayez : écrivez ou dites une chose à ne pas oublier.", "{name}, essayez : écrivez ou dites une chose à ne pas oublier."],
  ),
  PERMISSION_ASK: entry(
    ["J'ai besoin de pouvoir te prévenir au bon moment.", "{name}, j'ai besoin de pouvoir te prévenir au bon moment."],
    ["Les notifications me permettent de te prévenir à l'heure.", "{name}, les notifications me permettent de te prévenir à l'heure."],
    ["J'ai besoin de pouvoir vous prévenir au bon moment.", "{name}, j'ai besoin de pouvoir vous prévenir au bon moment."],
    ["Les notifications me permettent de vous prévenir à l'heure.", "{name}, les notifications me permettent de vous prévenir à l'heure."],
  ),
  PERMISSION_GRANTED: entry(
    ["Parfait, je m'occupe du reste.", "Parfait {name}, je m'occupe du reste."],
    ["Bien noté, je m'occupe du reste.", "Bien noté {name}, je m'occupe du reste."],
    ["Parfait, je m'occupe du reste.", "Parfait {name}, je m'occupe du reste."],
    ["Bien noté, je m'occupe du reste.", "Bien noté {name}, je m'occupe du reste."],
  ),
  PERMISSION_DENIED: entry(
    ["Pas de souci, je te montrerai tes rappels dans l'app.", "Pas de souci {name}, je te montrerai tes rappels dans l'app."],
    ["Compris. Tes rappels resteront visibles dans l'app.", "Compris {name}. Tes rappels resteront visibles dans l'app."],
    ["Pas de souci, je vous montrerai vos rappels dans l'app.", "Pas de souci {name}, je vous montrerai vos rappels dans l'app."],
    ["Compris. Vos rappels resteront visibles dans l'app.", "Compris {name}. Vos rappels resteront visibles dans l'app."],
  ),

  // ─── Secrets, told now and then after a few days (sheet 046) ──────────────
  SECRET_DICTATE_ALL: entry(
    ["Tu savais ? Dans un formulaire, dicte toute ta phrase : je remplis les champs pour toi.", "{name}, tu savais ? Dans un formulaire, dicte toute ta phrase : je remplis les champs pour toi."],
    ["Astuce : dans un formulaire, une phrase dictée remplit tous les champs.", "{name}, astuce : dans un formulaire, une phrase dictée remplit tous les champs."],
    ["Vous saviez ? Dans un formulaire, dictez toute votre phrase : je remplis les champs pour vous.", "{name}, vous saviez ? Dans un formulaire, dictez toute votre phrase : je remplis les champs pour vous."],
    ["Astuce : dans un formulaire, une phrase dictée remplit tous les champs.", "{name}, astuce : dans un formulaire, une phrase dictée remplit tous les champs."],
  ),
  SECRET_FOCUS: entry(
    ["Tu savais ? Glisse une chose à faire vers la gauche, puis Focus : je chronomètre et je te dis quand faire une pause.", "{name}, tu savais ? Glisse une chose à faire vers la gauche, puis Focus : je chronomètre et je te dis quand faire une pause."],
    ["Astuce : Focus, dans le glissement d'une chose à faire, chronomètre et propose des pauses.", "{name}, astuce : Focus, dans le glissement d'une chose à faire, chronomètre et propose des pauses."],
    ["Vous saviez ? Glissez une chose à faire vers la gauche, puis Focus : je chronomètre et je vous dis quand faire une pause.", "{name}, vous saviez ? Glissez une chose à faire vers la gauche, puis Focus : je chronomètre et je vous dis quand faire une pause."],
    ["Astuce : Focus, dans le glissement d'une chose à faire, chronomètre et propose des pauses.", "{name}, astuce : Focus, dans le glissement d'une chose à faire, chronomètre et propose des pauses."],
  ),
  SECRET_THEMES: entry(
    ["Tu savais ? Dans Paramètres, Thème, je change de couleurs : essaie Forêt ou Océan.", "{name}, tu savais ? Dans Paramètres, Thème, je change de couleurs : essaie Forêt ou Océan."],
    ["Astuce : Paramètres, Thème, pour changer les couleurs de l'appli.", "{name}, astuce : Paramètres, Thème, pour changer les couleurs de l'appli."],
    ["Vous saviez ? Dans Paramètres, Thème, je change de couleurs : essayez Forêt ou Océan.", "{name}, vous saviez ? Dans Paramètres, Thème, je change de couleurs : essayez Forêt ou Océan."],
    ["Astuce : Paramètres, Thème, pour changer les couleurs de l'appli.", "{name}, astuce : Paramètres, Thème, pour changer les couleurs de l'appli."],
  ),
  SECRET_CARD_COLOR: entry(
    ["Tu savais ? Une carte peut avoir sa propre couleur : Plus d'options, Couleur de la carte.", "{name}, tu savais ? Une carte peut avoir sa propre couleur : Plus d'options, Couleur de la carte."],
    ["Astuce : Plus d'options, Couleur de la carte, pour colorer un élément.", "{name}, astuce : Plus d'options, Couleur de la carte, pour colorer un élément."],
    ["Vous saviez ? Une carte peut avoir sa propre couleur : Plus d'options, Couleur de la carte.", "{name}, vous saviez ? Une carte peut avoir sa propre couleur : Plus d'options, Couleur de la carte."],
    ["Astuce : Plus d'options, Couleur de la carte, pour colorer un élément.", "{name}, astuce : Plus d'options, Couleur de la carte, pour colorer un élément."],
  ),
  SECRET_SANCTUM: entry(
    ["Tu savais ? Le cadenas en haut ouvre le Sanctuaire : des notes gardées sous ton empreinte.", "{name}, tu savais ? Le cadenas en haut ouvre le Sanctuaire : des notes gardées sous ton empreinte."],
    ["Astuce : le cadenas ouvre le Sanctuaire, des notes protégées par l'empreinte.", "{name}, astuce : le cadenas ouvre le Sanctuaire, des notes protégées par l'empreinte."],
    ["Vous saviez ? Le cadenas en haut ouvre le Sanctuaire : des notes gardées sous votre empreinte.", "{name}, vous saviez ? Le cadenas en haut ouvre le Sanctuaire : des notes gardées sous votre empreinte."],
    ["Astuce : le cadenas ouvre le Sanctuaire, des notes protégées par l'empreinte.", "{name}, astuce : le cadenas ouvre le Sanctuaire, des notes protégées par l'empreinte."],
  ),
  SECRET_WIDGET: entry(
    ["Tu savais ? Pose mon widget sur l'écran d'accueil du téléphone : ta journée d'un coup d'œil.", "{name}, tu savais ? Pose mon widget sur l'écran d'accueil du téléphone : ta journée d'un coup d'œil."],
    ["Astuce : le widget Junix Pulse montre la journée sur l'écran d'accueil du téléphone.", "{name}, astuce : le widget Junix Pulse montre la journée sur l'écran d'accueil du téléphone."],
    ["Vous saviez ? Posez mon widget sur l'écran d'accueil du téléphone : votre journée d'un coup d'œil.", "{name}, vous saviez ? Posez mon widget sur l'écran d'accueil du téléphone : votre journée d'un coup d'œil."],
    ["Astuce : le widget Junix Pulse montre la journée sur l'écran d'accueil du téléphone.", "{name}, astuce : le widget Junix Pulse montre la journée sur l'écran d'accueil du téléphone."],
  ),
  // ─── Tours of the other tabs (sheet 045) ─────────────────────────────────
  TOUR_TODO_FILTER: entry(
    ["En haut, choisis : tout, ce qui sonne, ou ce qui ne sonne pas.", "{name}, en haut, choisis : tout, ce qui sonne, ou ce qui ne sonne pas."],
    ["Le filtre en haut sépare ce qui sonne du reste.", "{name}, le filtre en haut sépare ce qui sonne du reste."],
    ["En haut, choisissez : tout, ce qui sonne, ou ce qui ne sonne pas.", "{name}, en haut, choisissez : tout, ce qui sonne, ou ce qui ne sonne pas."],
    ["Le filtre en haut sépare ce qui sonne du reste.", "{name}, le filtre en haut sépare ce qui sonne du reste."],
  ),
  TOUR_TODO_SWIPE: entry(
    ["Glisse une carte vers la droite : c'est fait. Vers la gauche : plus tard, modifier ou supprimer.", "{name}, glisse une carte vers la droite : c'est fait. Vers la gauche : plus tard, modifier ou supprimer."],
    ["Vers la droite : fait. Vers la gauche : plus tard, modifier, supprimer.", "{name}, vers la droite : fait. Vers la gauche : plus tard, modifier, supprimer."],
    ["Glissez une carte vers la droite : c'est fait. Vers la gauche : plus tard, modifier ou supprimer.", "{name}, glissez une carte vers la droite : c'est fait. Vers la gauche : plus tard, modifier ou supprimer."],
    ["Vers la droite : fait. Vers la gauche : plus tard, modifier, supprimer.", "{name}, vers la droite : fait. Vers la gauche : plus tard, modifier, supprimer."],
  ),
  TOUR_TODO_MORE: entry(
    ["Le bouton ⋯ d'une carte donne les mêmes choix, sans glisser.", "{name}, le bouton ⋯ d'une carte donne les mêmes choix, sans glisser."],
    ["Le bouton ⋯ donne les mêmes choix.", "{name}, le bouton ⋯ donne les mêmes choix."],
    ["Le bouton ⋯ d'une carte donne les mêmes choix, sans glisser.", "{name}, le bouton ⋯ d'une carte donne les mêmes choix, sans glisser."],
    ["Le bouton ⋯ donne les mêmes choix.", "{name}, le bouton ⋯ donne les mêmes choix."],
  ),
  TOUR_PLAN_VIEWS: entry(
    ["Ta journée, ta semaine ou ton mois : choisis ta vue ici.", "{name}, ta journée, ta semaine ou ton mois : choisis ta vue ici."],
    ["Jour, semaine ou mois : la vue se choisit ici.", "{name}, jour, semaine ou mois : la vue se choisit ici."],
    ["Votre journée, votre semaine ou votre mois : choisissez votre vue ici.", "{name}, votre journée, votre semaine ou votre mois : choisissez votre vue ici."],
    ["Jour, semaine ou mois : la vue se choisit ici.", "{name}, jour, semaine ou mois : la vue se choisit ici."],
  ),
  TOUR_PLAN_MOVE: entry(
    ["Touche une carte pour l'ouvrir. En Jour, Semaine ou Mois, garde le doigt dessus pour la déplacer.", "{name}, touche une carte pour l'ouvrir. En Jour, Semaine ou Mois, garde le doigt dessus pour la déplacer."],
    ["Une carte s'ouvre d'un toucher ; en Jour, Semaine ou Mois, un appui long la déplace.", "{name}, une carte s'ouvre d'un toucher ; en Jour, Semaine ou Mois, un appui long la déplace."],
    ["Touchez une carte pour l'ouvrir. En Jour, Semaine ou Mois, gardez le doigt dessus pour la déplacer.", "{name}, touchez une carte pour l'ouvrir. En Jour, Semaine ou Mois, gardez le doigt dessus pour la déplacer."],
    ["Une carte s'ouvre d'un toucher ; en Jour, Semaine ou Mois, un appui long la déplace.", "{name}, une carte s'ouvre d'un toucher ; en Jour, Semaine ou Mois, un appui long la déplace."],
  ),
  TOUR_PEOPLE_CARD: entry(
    ["Touche une personne pour noter un échange ou voir ce qui est prévu avec elle.", "{name}, touche une personne pour noter un échange ou voir ce qui est prévu avec elle."],
    ["Une personne s'ouvre d'un toucher : échanges et moments prévus.", "{name}, une personne s'ouvre d'un toucher : échanges et moments prévus."],
    ["Touchez une personne pour noter un échange ou voir ce qui est prévu avec elle.", "{name}, touchez une personne pour noter un échange ou voir ce qui est prévu avec elle."],
    ["Une personne s'ouvre d'un toucher : échanges et moments prévus.", "{name}, une personne s'ouvre d'un toucher : échanges et moments prévus."],
  ),
  TOUR_PEOPLE_ADD: entry(
    ["Ici, tu ajoutes une personne, ou tu l'importes de tes contacts.", "{name}, ici, tu ajoutes une personne, ou tu l'importes de tes contacts."],
    ["Ici, on ajoute une personne ou on l'importe des contacts.", "{name}, ici, on ajoute une personne ou on l'importe des contacts."],
    ["Ici, vous ajoutez une personne, ou vous l'importez de vos contacts.", "{name}, ici, vous ajoutez une personne, ou vous l'importez de vos contacts."],
    ["Ici, on ajoute une personne ou on l'importe des contacts.", "{name}, ici, on ajoute une personne ou on l'importe des contacts."],
  ),
  // ─── Home tour (four stops) and first visit tips ───────────────────────────
  TOUR_PILLARS: entry(
    ["Voici ton accueil : ce qui reste à faire, ton planning et tes proches d'un coup d'œil.", "{name}, voici ton accueil : ce qui reste à faire, ton planning et tes proches d'un coup d'œil."],
    ["Ton accueil réunit ce que tu as à faire, ton planning et tes proches.", "{name}, ton accueil réunit ce que tu as à faire, ton planning et tes proches."],
    ["Voici votre accueil : ce qui reste à faire, votre planning et vos proches d'un coup d'œil.", "{name}, voici votre accueil : ce qui reste à faire, votre planning et vos proches d'un coup d'œil."],
    ["Votre accueil réunit ce que vous avez à faire, votre planning et vos proches.", "{name}, votre accueil réunit ce que vous avez à faire, votre planning et vos proches."],
  ),
  TOUR_QUICK_ADD: entry(
    ["Ici, tu ajoutes une chose à faire, un rappel ou un moment. Une phrase dictée suffit.", "{name}, ici, tu ajoutes une chose à faire, un rappel ou un moment. Une phrase dictée suffit."],
    ["Ajoute ici une chose à faire, un rappel ou un moment, au clavier ou à la voix.", "{name}, ajoute ici une chose à faire, un rappel ou un moment, au clavier ou à la voix."],
    ["Ici, vous ajoutez une chose à faire, un rappel ou un moment. Une phrase dictée suffit.", "{name}, ici, vous ajoutez une chose à faire, un rappel ou un moment. Une phrase dictée suffit."],
    ["Ajoutez ici une chose à faire, un rappel ou un moment, au clavier ou à la voix.", "{name}, ajoutez ici une chose à faire, un rappel ou un moment, au clavier ou à la voix."],
  ),
  TOUR_TIMELINE: entry(
    ["Ton fil du jour met tout ce qui compte aujourd'hui dans l'ordre.", "{name}, ton fil du jour met tout ce qui compte aujourd'hui dans l'ordre."],
    ["Le fil du jour classe tes éléments dans l'ordre.", "{name}, le fil du jour classe tes éléments dans l'ordre."],
    ["Votre fil du jour met tout ce qui compte aujourd'hui dans l'ordre.", "{name}, votre fil du jour met tout ce qui compte aujourd'hui dans l'ordre."],
    ["Le fil du jour classe vos éléments dans l'ordre.", "{name}, le fil du jour classe vos éléments dans l'ordre."],
  ),
  TOUR_MASCOT: entry(
    ["Touche-moi pour ouvrir Pulse : j'y garde mes propositions.", "{name}, touche-moi pour ouvrir Pulse : j'y garde mes propositions."],
    ["Un appui sur la mascotte ouvre Pulse et ses propositions.", "{name}, un appui sur la mascotte ouvre Pulse et ses propositions."],
    ["Touchez-moi pour ouvrir Pulse : j'y garde mes propositions.", "{name}, touchez-moi pour ouvrir Pulse : j'y garde mes propositions."],
    ["Un appui sur la mascotte ouvre Pulse et ses propositions.", "{name}, un appui sur la mascotte ouvre Pulse et ses propositions."],
  ),
  TIP_REMINDERS: entry(
    ["Ici, tes rappels. Glisse-en un pour le terminer ou le reporter.", "{name}, ici, tes rappels. Glisse-en un pour le terminer ou le reporter."],
    ["Glisse un rappel pour le terminer ou le reporter.", "{name}, glisse un rappel pour le terminer ou le reporter."],
    ["Ici, vos rappels. Faites-en glisser un pour le terminer ou le reporter.", "{name}, ici, vos rappels. Faites-en glisser un pour le terminer ou le reporter."],
    ["Faites glisser un rappel pour le terminer ou le reporter.", "{name}, faites glisser un rappel pour le terminer ou le reporter."],
  ),
  TIP_TASKS: entry(
    ["Ici, ce que tu as à faire, avec ou sans heure. Le filtre en haut les sépare ; glisse une carte pour plus d'actions.", "{name}, ici, ce que tu as à faire, avec ou sans heure. Le filtre en haut les sépare ; glisse une carte pour plus d'actions."],
    ["Filtre en haut, et glisse une carte pour plus d'actions.", "{name}, filtre en haut, et glisse une carte pour plus d'actions."],
    ["Ici, ce que vous avez à faire, avec ou sans heure. Le filtre en haut les sépare ; faites glisser une carte pour plus d'actions.", "{name}, ici, ce que vous avez à faire, avec ou sans heure. Le filtre en haut les sépare ; faites glisser une carte pour plus d'actions."],
    ["Filtrez en haut, et faites glisser une carte pour plus d'actions.", "{name}, filtrez en haut, et faites glisser une carte pour plus d'actions."],
  ),
  TIP_CALENDAR: entry(
    ["Ici, ton planning. Choisis un jour pour voir ce qui l'attend.", "{name}, ici, ton planning. Choisis un jour pour voir ce qui l'attend."],
    ["Choisis un jour pour voir son contenu.", "{name}, choisis un jour pour voir son contenu."],
    ["Ici, votre planning. Choisissez un jour pour voir ce qui l'attend.", "{name}, ici, votre planning. Choisissez un jour pour voir ce qui l'attend."],
    ["Choisissez un jour pour voir son contenu.", "{name}, choisissez un jour pour voir son contenu."],
  ),
  TIP_PEOPLE: entry(
    ["Ici, tes proches. Je te signale ceux que tu n'as pas vus depuis longtemps.", "{name}, ici, tes proches. Je te signale ceux que tu n'as pas vus depuis longtemps."],
    ["Les proches sans nouvelles depuis longtemps sont signalés.", "{name}, les proches sans nouvelles depuis longtemps sont signalés."],
    ["Ici, vos proches. Je vous signale ceux que vous n'avez pas vus depuis longtemps.", "{name}, ici, vos proches. Je vous signale ceux que vous n'avez pas vus depuis longtemps."],
    ["Les proches sans nouvelles depuis longtemps sont signalés.", "{name}, les proches sans nouvelles depuis longtemps sont signalés."],
  ),
  TIP_PULSE: entry(
    ["Ici, je garde mes propositions. Tu décides toujours : je donne seulement une idée.", "{name}, ici, je garde mes propositions. Tu décides toujours : je donne seulement une idée."],
    ["Les propositions sont ici. Tu décides toujours de la suite.", "{name}, les propositions sont ici. Tu décides toujours de la suite."],
    ["Ici, je garde mes propositions. Vous décidez toujours : je donne seulement une idée.", "{name}, ici, je garde mes propositions. Vous décidez toujours : je donne seulement une idée."],
    ["Les propositions sont ici. Vous décidez toujours de la suite.", "{name}, les propositions sont ici. Vous décidez toujours de la suite."],
  ),
  // The gesture tip of the lists (sheet 024), once, when a list has two cards or more
  TIP_SWIPE: entry(
    ["Astuce : glisse une carte pour la modifier ou la supprimer. Le bouton ⋯ fait pareil.", "{name}, astuce : glisse une carte pour la modifier ou la supprimer. Le bouton ⋯ fait pareil."],
    ["Glisse une carte, ou touche ⋯, pour la modifier ou la supprimer.", "{name}, glisse une carte, ou touche ⋯, pour la modifier ou la supprimer."],
    ["Astuce : faites glisser une carte pour la modifier ou la supprimer. Le bouton ⋯ fait pareil.", "{name}, astuce : faites glisser une carte pour la modifier ou la supprimer. Le bouton ⋯ fait pareil."],
    ["Faites glisser une carte, ou touchez ⋯, pour la modifier ou la supprimer.", "{name}, faites glisser une carte, ou touchez ⋯, pour la modifier ou la supprimer."],
  ),
  // The tips of the Month view and of the invitation (sheet 028), once each
  TIP_MONTH_DRAG: entry(
    ["Astuce : touche un jour, puis fais glisser une de ses choses sur un autre jour. Au bord de la grille, le mois tourne.", "{name}, astuce : touche un jour, puis fais glisser une de ses choses sur un autre jour. Au bord de la grille, le mois tourne."],
    ["Fais glisser une chose du jour sur un autre jour du mois.", "{name}, fais glisser une chose du jour sur un autre jour du mois."],
    ["Astuce : touchez un jour, puis faites glisser une de ses choses sur un autre jour. Au bord de la grille, le mois tourne.", "{name}, astuce : touchez un jour, puis faites glisser une de ses choses sur un autre jour. Au bord de la grille, le mois tourne."],
    ["Faites glisser une chose du jour sur un autre jour du mois.", "{name}, faites glisser une chose du jour sur un autre jour du mois."],
  ),
  TIP_INVITE: entry(
    ["Tu peux lui envoyer l'invitation : touche « Envoyer ».", "{name}, tu peux lui envoyer l'invitation : touche « Envoyer »."],
    ["« Envoyer » lui transmet l'invitation.", "{name}, « Envoyer » lui transmet l'invitation."],
    ["Vous pouvez lui envoyer l'invitation : touchez « Envoyer ».", "{name}, vous pouvez lui envoyer l'invitation : touchez « Envoyer »."],
    ["« Envoyer » lui transmet l'invitation.", "{name}, « Envoyer » lui transmet l'invitation."],
  ),
  // The tip of the Planning (sheet 026), once, when a card can move
  TIP_PLAN_DRAG: entry(
    ["Astuce : garde le doigt sur une carte, puis glisse-la pour changer son heure ou son jour.", "{name}, astuce : garde le doigt sur une carte, puis glisse-la pour changer son heure ou son jour."],
    ["Un appui long sur une carte, et tu peux la déplacer.", "{name}, un appui long sur une carte, et tu peux la déplacer."],
    ["Astuce : gardez le doigt sur une carte, puis faites-la glisser pour changer son heure ou son jour.", "{name}, astuce : gardez le doigt sur une carte, puis faites-la glisser pour changer son heure ou son jour."],
    ["Un appui long sur une carte, et vous pouvez la déplacer.", "{name}, un appui long sur une carte, et vous pouvez la déplacer."],
  ),

  // ─── Proposals P1 to P12 ──────────────────────────────────────────────────
  FORGOTTEN_CONTACT: entry(
    ["Ça fait {days} jours que tu n'as pas pris de nouvelles {de:person}. On lui écrit ?", "{name}, ça fait {days} jours que tu n'as pas pris de nouvelles {de:person}. On lui écrit ?"],
    ["Aucune nouvelle {de:person} depuis {days} jours. Veux-tu lui écrire ?", "{name}, aucune nouvelle {de:person} depuis {days} jours. Veux-tu lui écrire ?"],
    ["Cela fait {days} jours que vous n'avez pas pris de nouvelles {de:person}. Souhaitez-vous lui écrire ?", "{name}, cela fait {days} jours que vous n'avez pas pris de nouvelles {de:person}. Souhaitez-vous lui écrire ?"],
    ["Aucune nouvelle {de:person} depuis {days} jours. Souhaitez-vous lui écrire ?", "{name}, aucune nouvelle {de:person} depuis {days} jours. Souhaitez-vous lui écrire ?"],
  ),
  MISSED_REMINDER: entry(
    ["« {title} » n'a pas été fait à {time}. Je le reporte à demain, même heure ?", "{name}, « {title} » n'a pas été fait à {time}. Je le reporte à demain, même heure ?"],
    ["« {title} » n'a pas été fait à {time}. Reporter à demain, même heure ?", "{name}, « {title} » n'a pas été fait à {time}. Reporter à demain, même heure ?"],
    ["« {title} » n'a pas été fait à {time}. Je le reporte à demain, même heure ?", "{name}, « {title} » n'a pas été fait à {time}. Je le reporte à demain, même heure ?"],
    ["« {title} » n'a pas été fait à {time}. Reporter à demain, même heure ?", "{name}, « {title} » n'a pas été fait à {time}. Reporter à demain, même heure ?"],
  ),
  STREAK_AT_RISK: entry(
    ["Ta série de {streak} {streak|jour|jours} sur « {title} » est en jeu. Tu la valides ce soir ?", "{name}, ta série de {streak} {streak|jour|jours} sur « {title} » est en jeu. Tu la valides ce soir ?"],
    ["Ta série de {streak} {streak|jour|jours} sur « {title} » n'est pas encore validée aujourd'hui.", "{name}, ta série de {streak} {streak|jour|jours} sur « {title} » n'est pas encore validée aujourd'hui."],
    ["Votre série de {streak} {streak|jour|jours} sur « {title} » est en jeu. Vous la validez ce soir ?", "{name}, votre série de {streak} {streak|jour|jours} sur « {title} » est en jeu. Vous la validez ce soir ?"],
    ["Votre série de {streak} {streak|jour|jours} sur « {title} » n'est pas encore validée aujourd'hui.", "{name}, votre série de {streak} {streak|jour|jours} sur « {title} » n'est pas encore validée aujourd'hui."],
  ),
  BIRTHDAY_SOON: entry(
    ["L'anniversaire {de:person}, c'est dans {days} {days|jour|jours}. Je te mets un rappel ?", "{name}, l'anniversaire {de:person}, c'est dans {days} {days|jour|jours}. Je te mets un rappel ?"],
    ["L'anniversaire {de:person} a lieu dans {days} {days|jour|jours}. Créer un rappel ?", "{name}, l'anniversaire {de:person} a lieu dans {days} {days|jour|jours}. Créer un rappel ?"],
    ["L'anniversaire {de:person}, c'est dans {days} {days|jour|jours}. Je vous mets un rappel ?", "{name}, l'anniversaire {de:person}, c'est dans {days} {days|jour|jours}. Je vous mets un rappel ?"],
    ["L'anniversaire {de:person} a lieu dans {days} {days|jour|jours}. Créer un rappel ?", "{name}, l'anniversaire {de:person} a lieu dans {days} {days|jour|jours}. Créer un rappel ?"],
  ),
  BIRTHDAY_TODAY: entry(
    ["C'est l'anniversaire {de:person} aujourd'hui. Un petit message ?", "{name}, c'est l'anniversaire {de:person} aujourd'hui. Un petit message ?"],
    ["Aujourd'hui, c'est l'anniversaire {de:person}. Lui écrire ?", "{name}, aujourd'hui, c'est l'anniversaire {de:person}. Lui écrire ?"],
    ["C'est l'anniversaire {de:person} aujourd'hui. Un petit message ?", "{name}, c'est l'anniversaire {de:person} aujourd'hui. Un petit message ?"],
    ["Aujourd'hui, c'est l'anniversaire {de:person}. Lui écrire ?", "{name}, aujourd'hui, c'est l'anniversaire {de:person}. Lui écrire ?"],
  ),
  TASKS_TO_POSTPONE: entry(
    ["Il reste {count} {count|chose|choses} à faire aujourd'hui. On {count|la|les} décale à demain ?", "{name}, il reste {count} {count|chose|choses} à faire aujourd'hui. On {count|la|les} décale à demain ?"],
    ["{count} {count|chose|choses} d'aujourd'hui {count|reste|restent} à faire. Décaler à demain ?", "{name}, {count} {count|chose|choses} d'aujourd'hui {count|reste|restent} à faire. Décaler à demain ?"],
    ["Il reste {count} {count|chose|choses} à faire aujourd'hui. On {count|la|les} décale à demain ?", "{name}, il reste {count} {count|chose|choses} à faire aujourd'hui. On {count|la|les} décale à demain ?"],
    ["{count} {count|chose|choses} d'aujourd'hui {count|reste|restent} à faire. Décaler à demain ?", "{name}, {count} {count|chose|choses} d'aujourd'hui {count|reste|restent} à faire. Décaler à demain ?"],
  ),
  OVERLOADED_DAY: entry(
    ["Demain est très chargé : {count} choses prévues. On en décale une ?", "{name}, demain est très chargé : {count} choses prévues. On en décale une ?"],
    ["Demain compte {count} éléments prévus. En décaler un ?", "{name}, demain compte {count} éléments prévus. En décaler un ?"],
    ["Demain est très chargé : {count} choses prévues. On en décale une ?", "{name}, demain est très chargé : {count} choses prévues. On en décale une ?"],
    ["Demain compte {count} éléments prévus. En décaler un ?", "{name}, demain compte {count} éléments prévus. En décaler un ?"],
  ),
  PLANNING_CONFLICT: entry(
    ["Deux événements se chevauchent demain à {time}. On regarde ?", "{name}, deux événements se chevauchent demain à {time}. On regarde ?"],
    ["Deux événements se chevauchent demain à {time}.", "{name}, deux événements se chevauchent demain à {time}."],
    ["Deux événements se chevauchent demain à {time}. On regarde ?", "{name}, deux événements se chevauchent demain à {time}. On regarde ?"],
    ["Deux événements se chevauchent demain à {time}.", "{name}, deux événements se chevauchent demain à {time}."],
  ),
  MORNING_BRIEFING: entry(
    ["Bonjour ! Aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire.", "Bonjour {name} ! Aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire."],
    ["Aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire.", "{name}, aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire."],
    ["Bonjour ! Aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire.", "Bonjour {name} ! Aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire."],
    ["Aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire.", "{name}, aujourd'hui : {reminders} {reminders|rappel|rappels} et {count} {count|chose|choses} à faire."],
  ),
  EVENING_REVIEW: entry(
    ["Bilan du jour : {done} sur {total} {total|chose faite|choses faites}. Bonne soirée !", "{name}, bilan du jour : {done} sur {total} {total|chose faite|choses faites}. Bonne soirée !"],
    ["Bilan du jour : {done} sur {total} {total|chose faite|choses faites}.", "{name}, bilan du jour : {done} sur {total} {total|chose faite|choses faites}."],
    ["Bilan du jour : {done} sur {total} {total|chose faite|choses faites}. Bonne soirée !", "{name}, bilan du jour : {done} sur {total} {total|chose faite|choses faites}. Bonne soirée !"],
    ["Bilan du jour : {done} sur {total} {total|chose faite|choses faites}.", "{name}, bilan du jour : {done} sur {total} {total|chose faite|choses faites}."],
  ),
  GOAL_APPROACHING: entry(
    ["Ton objectif « {goal} » est dans {days} {days|jour|jours} : {percent} % fait.", "{name}, ton objectif « {goal} » est dans {days} {days|jour|jours} : {percent} % fait."],
    ["Objectif « {goal} » : {percent} % fait, échéance dans {days} {days|jour|jours}.", "{name}, objectif « {goal} » : {percent} % fait, échéance dans {days} {days|jour|jours}."],
    ["Votre objectif « {goal} » est dans {days} {days|jour|jours} : {percent} % fait.", "{name}, votre objectif « {goal} » est dans {days} {days|jour|jours} : {percent} % fait."],
    ["Objectif « {goal} » : {percent} % fait, échéance dans {days} {days|jour|jours}.", "{name}, objectif « {goal} » : {percent} % fait, échéance dans {days} {days|jour|jours}."],
  ),
  LINGERING_TASK: entry(
    ["« {title} » traîne depuis {days} jours. On s'en occupe ?", "{name}, « {title} » traîne depuis {days} jours. On s'en occupe ?"],
    ["« {title} » est en attente depuis {days} jours. La planifier ?", "{name}, « {title} » est en attente depuis {days} jours. La planifier ?"],
    ["« {title} » traîne depuis {days} jours. On s'en occupe ?", "{name}, « {title} » traîne depuis {days} jours. On s'en occupe ?"],
    ["« {title} » est en attente depuis {days} jours. La planifier ?", "{name}, « {title} » est en attente depuis {days} jours. La planifier ?"],
  ),
  MAKE_HABIT: entry(
    ["Tu fais souvent « {title} ». On en fait une habitude ?", "{name}, tu fais souvent « {title} ». On en fait une habitude ?"],
    ["« {title} » revient souvent. En faire une habitude ?", "{name}, « {title} » revient souvent. En faire une habitude ?"],
    ["Vous faites souvent « {title} ». On en fait une habitude ?", "{name}, vous faites souvent « {title} ». On en fait une habitude ?"],
    ["« {title} » revient souvent. En faire une habitude ?", "{name}, « {title} » revient souvent. En faire une habitude ?"],
  ),
  WELCOME_BACK: entry(
    ["Contente de te revoir ! {count} {count|rappel t'attend|rappels t'attendent}.", "Contente de te revoir, {name} ! {count} {count|rappel t'attend|rappels t'attendent}."],
    ["Bon retour. {count} {count|rappel t'attend|rappels t'attendent}.", "Bon retour, {name}. {count} {count|rappel t'attend|rappels t'attendent}."],
    ["Contente de vous revoir ! {count} {count|rappel vous attend|rappels vous attendent}.", "Contente de vous revoir, {name} ! {count} {count|rappel vous attend|rappels vous attendent}."],
    ["Bon retour. {count} {count|rappel vous attend|rappels vous attendent}.", "Bon retour, {name}. {count} {count|rappel vous attend|rappels vous attendent}."],
  ),

  // ─── Time-driven ──────────────────────────────────────────────────────────
  EVENT_IN_60: entry(
    ["Prochain événement : {title} à {time}.", "{name}, prochain événement : {title} à {time}."],
    ["Prochain événement : {title}, {time}.", "{name}, prochain événement : {title}, {time}."],
    ["Prochain événement : {title} à {time}.", "{name}, prochain événement : {title} à {time}."],
    ["Prochain événement : {title}, {time}.", "{name}, prochain événement : {title}, {time}."],
  ),
  EVENT_IN_15: entry(
    ["{title} dans 15 minutes !", "{name}, {title} dans 15 minutes !"],
    ["{title} dans 15 minutes.", "{name}, {title} dans 15 minutes."],
    ["{title} dans 15 minutes !", "{name}, {title} dans 15 minutes !"],
    ["{title} dans 15 minutes.", "{name}, {title} dans 15 minutes."],
  ),
  EVENT_DEPARTURE: entry(
    ["Il est temps de partir pour {place}.", "{name}, il est temps de partir pour {place}."],
    ["Heure de départ pour {place}.", "{name}, heure de départ pour {place}."],
    ["Il est temps de partir pour {place}.", "{name}, il est temps de partir pour {place}."],
    ["Heure de départ pour {place}.", "{name}, heure de départ pour {place}."],
  ),
  EVENT_START: entry(
    ["C'est l'heure : {title}.", "{name}, c'est l'heure : {title}."],
    ["{title} commence maintenant.", "{name}, {title} commence maintenant."],
    ["C'est l'heure : {title}.", "{name}, c'est l'heure : {title}."],
    ["{title} commence maintenant.", "{name}, {title} commence maintenant."],
  ),
  BLOCK_FOCUS: entry(
    ["C'est l'heure de ton bloc {block}. Un Focus de 25 min ?", "{name}, c'est l'heure de ton bloc {block}. Un Focus de 25 min ?"],
    ["Ton bloc {block} commence. Lancer un Focus de 25 min ?", "{name}, ton bloc {block} commence. Lancer un Focus de 25 min ?"],
    ["C'est l'heure de votre bloc {block}. Un Focus de 25 min ?", "{name}, c'est l'heure de votre bloc {block}. Un Focus de 25 min ?"],
    ["Votre bloc {block} commence. Lancer un Focus de 25 min ?", "{name}, votre bloc {block} commence. Lancer un Focus de 25 min ?"],
  ),
  BLOCK_SPORT: entry(
    ["C'est l'heure de ta séance de sport !", "{name}, c'est l'heure de ta séance de sport !"],
    ["Séance de sport.", "{name}, séance de sport."],
    ["C'est l'heure de votre séance de sport !", "{name}, c'est l'heure de votre séance de sport !"],
    ["Séance de sport.", "{name}, séance de sport."],
  ),

  // ─── Reactions (said by the companion after a medium or large reaction) ───────────────────
  REACT_DONE: entry(
    ["C'est fait, bien joué !", "Bien joué, {name} !"],
    ["C'est fait.", "{name}, c'est fait."],
    ["C'est fait, bravo !", "Bravo, {name} !"],
    ["C'est fait.", "{name}, c'est fait."],
  ),
  REACT_DAY_CLEARED: entry(
    ["Journée dégagée. Tu peux souffler.", "{name}, journée dégagée. Tu peux souffler."],
    ["Journée terminée : tout est fait.", "{name}, journée terminée : tout est fait."],
    ["Journée dégagée. Vous pouvez souffler.", "{name}, journée dégagée. Vous pouvez souffler."],
    ["Journée terminée : tout est fait.", "{name}, journée terminée : tout est fait."],
  ),
  REACT_GOAL: entry(
    ["Objectif atteint, bravo !", "Objectif atteint, bravo {name} !"],
    ["Objectif atteint.", "{name}, objectif atteint."],
    ["Objectif atteint, bravo !", "Objectif atteint, bravo {name} !"],
    ["Objectif atteint.", "{name}, objectif atteint."],
  ),
  REACT_CONTACT: entry(
    ["Tu as repris contact. Ça compte.", "{name}, tu as repris contact. Ça compte."],
    ["Contact repris.", "{name}, contact repris."],
    ["Vous avez repris contact. Ça compte.", "{name}, vous avez repris contact. Ça compte."],
    ["Contact repris.", "{name}, contact repris."],
  ),
  // ─── Deadlines (said on the home screen, 2 days and 1 day before) ─────────────────────────
  DEADLINE_SOON: entry(
    ["« {title} » est à rendre dans {days} {days|jour|jours}. On s'y met ?", "{name}, « {title} » est à rendre dans {days} {days|jour|jours}. On s'y met ?"],
    ["« {title} » : échéance dans {days} {days|jour|jours}.", "{name}, « {title} » : échéance dans {days} {days|jour|jours}."],
    ["« {title} » est à rendre dans {days} {days|jour|jours}. On s'y met ?", "{name}, « {title} » est à rendre dans {days} {days|jour|jours}. On s'y met ?"],
    ["« {title} » : échéance dans {days} {days|jour|jours}.", "{name}, « {title} » : échéance dans {days} {days|jour|jours}."],
  ),
  // Other wordings of the same reactions, said in turn so that Pulse does not repeat itself
  REACT_DONE_2: entry(
    ["Et une de moins !", "Et une de moins, {name} !"],
    ["Une de moins.", "{name}, une de moins."],
    ["Et une de moins !", "Et une de moins, {name} !"],
    ["Une de moins.", "{name}, une de moins."],
  ),
  REACT_DONE_3: entry(
    ["Bien avancé ! Continue comme ça.", "Bien avancé, {name} ! Continue comme ça."],
    ["Avancée notée.", "{name}, avancée notée."],
    ["Bien avancé ! Continuez comme ça.", "Bien avancé, {name} ! Continuez comme ça."],
    ["Avancée notée.", "{name}, avancée notée."],
  ),
  REACT_DAY_CLEARED_2: entry(
    ["Tout est bouclé pour aujourd'hui. Profite !", "{name}, tout est bouclé pour aujourd'hui. Profite !"],
    ["Plus rien pour aujourd'hui.", "{name}, plus rien pour aujourd'hui."],
    ["Tout est bouclé pour aujourd'hui. Profitez !", "{name}, tout est bouclé pour aujourd'hui. Profitez !"],
    ["Plus rien pour aujourd'hui.", "{name}, plus rien pour aujourd'hui."],
  ),
  REACT_GOAL_2: entry(
    ["Tu l'as fait : objectif atteint !", "{name}, tu l'as fait : objectif atteint !"],
    ["Objectif accompli.", "{name}, objectif accompli."],
    ["Vous l'avez fait : objectif atteint !", "{name}, vous l'avez fait : objectif atteint !"],
    ["Objectif accompli.", "{name}, objectif accompli."],
  ),
  REACT_CONTACT_2: entry(
    ["Un lien entretenu, c'est précieux.", "{name}, un lien entretenu, c'est précieux."],
    ["Échange noté.", "{name}, échange noté."],
    ["Un lien entretenu, c'est précieux.", "{name}, un lien entretenu, c'est précieux."],
    ["Échange noté.", "{name}, échange noté."],
  ),
} as const satisfies Record<string, MessageEntry>;

export type MascotMessageId = keyof typeof MASCOT_MESSAGES;
