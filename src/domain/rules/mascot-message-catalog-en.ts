/**
 * English catalogue of the Pulse mascot messages.
 * Same ids and same parameters as the French catalogue. English has a single way to address
 * someone, so a message has four variants here instead of eight: warm or sober tone, with or
 * without the first name. Sentences are never assembled from fragments.
 *
 * Template syntax (rendered in mascot-message-rules):
 *   {name} {title} ...        plain parameter
 *   {count|to-do|to-dos}        singular below 2, plural otherwise
 */

import type { MascotMessageId, MessageVariants } from './mascot-message-catalog';

type Form = readonly [plain: string, named: string];

function entry(warm: Form, sober: Form): MessageVariants {
  return {
    warm: { plain: warm[0], named: warm[1] },
    sober: { plain: sober[0], named: sober[1] },
  };
}

export const MASCOT_MESSAGES_EN: Record<MascotMessageId, MessageVariants> = {
  // ─── Onboarding ───────────────────────────────────────────────────────────
  WELCOME: entry(
    ["Welcome, I'm Pulse! I help you remember, plan and live.", "Welcome {name}, I'm Pulse! I help you remember, plan and live."],
    ["Welcome. I'm Pulse, your assistant to remember, plan and organize your days.", "Welcome, {name}. I'm Pulse, your assistant to remember, plan and organize your days."],
  ),
  DISCOVER_INTRO: entry(
    ["Here are the five things I keep for you.", "{name}, here are the five things I keep for you."],
    ["Here are the five items I follow for you.", "{name}, here are the five items I follow for you."],
  ),
  DISCOVER_VOICE: entry(
    ["Tell me one sentence, I fill in all the rest.", "{name}, tell me one sentence, I fill in all the rest."],
    ["One sentence is enough: I fill in the rest.", "{name}, one sentence is enough: I fill in the rest."],
  ),
  DISCOVER_ALARM: entry(
    ["When it matters, I ring even on a locked phone.", "{name}, when it matters, I ring even on a locked phone."],
    ["Alarms ring even on a locked screen.", "{name}, alarms ring even on a locked screen."],
  ),
  DISCOVER_WEEK: entry(
    ["Your week fits on one screen: drag a card to move it.", "{name}, your week fits on one screen: drag a card to move it."],
    ["The week at a glance; a card moves by dragging it.", "{name}, the week at a glance; a card moves by dragging it."],
  ),
  DISCOVER_PEOPLE: entry(
    ["And I tell you when to check in on your loved ones.", "And {name}, I tell you when to check in on your loved ones."],
    ["I point out the people to check in on.", "{name}, I point out the people to check in on."],
  ),
  DISCOVER_TASK: entry(
    ["A to-do is ticked once it's done.", "{name}, a to-do is ticked once it's done."],
    ["A to-do is ticked when done.", "{name}, a to-do is ticked when done."],
  ),
  DISCOVER_REMINDER: entry(
    ["A reminder rings at the time you choose.", "{name}, a reminder rings at the time you choose."],
    ["A reminder rings at the chosen time.", "{name}, a reminder rings at the chosen time."],
  ),
  // The id stays DISCOVER_EVENT; the user now reads "moment"
  DISCOVER_EVENT: entry(
    ["A moment takes its place in your schedule.", "{name}, a moment takes its place in your schedule."],
    ["A moment takes a slot in the schedule.", "{name}, a moment takes a slot in the schedule."],
  ),
  DISCOVER_HABIT: entry(
    ["A habit comes back: you tick it each time.", "{name}, a habit comes back: you tick it each time."],
    ["A habit is ticked each time.", "{name}, a habit is ticked each time."],
  ),
  DISCOVER_GOAL: entry(
    ["A goal moves forward with your to-dos and habits.", "{name}, a goal moves forward with your to-dos and habits."],
    ["A goal moves with its to-dos and habits.", "{name}, a goal moves with its to-dos and habits."],
  ),
  PERSONALIZE_NAME: entry(
    ["What should I call you?", "{name}, is that your first name?"],
    ["Which first name should I use?", "{name}, is that the first name to use?"],
  ),
  PERSONALIZE_TIMEZONE: entry(
    ["I'm checking that your reminders ring at the right time.", "{name}, I'm checking that your reminders ring at the right time."],
    ["I'm checking the time zone of your reminders.", "{name}, I'm checking the time zone of your reminders."],
  ),
  TRY_INTRO: entry(
    ["Nice to meet you! Try it: write or say something not to forget.", "Nice to meet you, {name}! Try it: write or say something not to forget."],
    ["Try it: write or say something not to forget.", "{name}, try it: write or say something not to forget."],
  ),
  PERMISSION_ASK: entry(
    ["I need to be able to alert you at the right time.", "{name}, I need to be able to alert you at the right time."],
    ["Notifications let me alert you on time.", "{name}, notifications let me alert you on time."],
  ),
  PERMISSION_GRANTED: entry(
    ["Perfect, I'll take care of the rest.", "Perfect {name}, I'll take care of the rest."],
    ["Noted, I'll take care of the rest.", "Noted {name}, I'll take care of the rest."],
  ),
  PERMISSION_DENIED: entry(
    ["No worries, I'll show you your reminders in the app.", "No worries {name}, I'll show you your reminders in the app."],
    ["Understood. Your reminders will stay visible in the app.", "Understood {name}. Your reminders will stay visible in the app."],
  ),

  // ─── Home tour (four stops) and first visit tips ───────────────────────────
  // ─── Secrets, told now and then after a few days (sheet 046) ──────────────
  SECRET_DICTATE_ALL: entry(
    ["Did you know? In a form, dictate your whole sentence: I fill in the fields for you.", "{name}, did you know? In a form, dictate your whole sentence: I fill in the fields for you."],
    ["Tip: in a form, one dictated sentence fills every field.", "{name}, tip: in a form, one dictated sentence fills every field."],
  ),
  SECRET_FOCUS: entry(
    ["Did you know? Swipe a to-do left, then Focus: I time it and tell you when to take a break.", "{name}, did you know? Swipe a to-do left, then Focus: I time it and tell you when to take a break."],
    ["Tip: Focus, in a to-do's swipe, times it and suggests breaks.", "{name}, tip: Focus, in a to-do's swipe, times it and suggests breaks."],
  ),
  SECRET_THEMES: entry(
    ["Did you know? In Settings, Theme, I change colours: try Forest or Ocean.", "{name}, did you know? In Settings, Theme, I change colours: try Forest or Ocean."],
    ["Tip: Settings, Theme, to change the app's colours.", "{name}, tip: Settings, Theme, to change the app's colours."],
  ),
  SECRET_CARD_COLOR: entry(
    ["Did you know? A card can have its own colour: More options, Card colour.", "{name}, did you know? A card can have its own colour: More options, Card colour."],
    ["Tip: More options, Card colour, to colour an item.", "{name}, tip: More options, Card colour, to colour an item."],
  ),
  SECRET_SANCTUM: entry(
    ["Did you know? The padlock at the top opens the Sanctuary: notes kept under your fingerprint.", "{name}, did you know? The padlock at the top opens the Sanctuary: notes kept under your fingerprint."],
    ["Tip: the padlock opens the Sanctuary, notes protected by fingerprint.", "{name}, tip: the padlock opens the Sanctuary, notes protected by fingerprint."],
  ),
  SECRET_WIDGET: entry(
    ["Did you know? Put my widget on your phone's home screen: your day at a glance.", "{name}, did you know? Put my widget on your phone's home screen: your day at a glance."],
    ["Tip: the Junix Pulse widget shows the day on the phone's home screen.", "{name}, tip: the Junix Pulse widget shows the day on the phone's home screen."],
  ),
  // ─── Tours of the other tabs (sheet 045) ─────────────────────────────────
  TOUR_TODO_FILTER: entry(
    ["At the top, pick: everything, what rings, or what doesn't.", "{name}, at the top, pick: everything, what rings, or what doesn't."],
    ["The filter at the top sets apart what rings.", "{name}, the filter at the top sets apart what rings."],
  ),
  TOUR_TODO_SWIPE: entry(
    ["Swipe a card right: it's done. Left: later, edit or delete.", "{name}, swipe a card right: it's done. Left: later, edit or delete."],
    ["Right: done. Left: later, edit, delete.", "{name}, right: done. Left: later, edit, delete."],
  ),
  TOUR_TODO_MORE: entry(
    ["A card's ⋯ button gives the same choices, without swiping.", "{name}, a card's ⋯ button gives the same choices, without swiping."],
    ["The ⋯ button gives the same choices.", "{name}, the ⋯ button gives the same choices."],
  ),
  TOUR_PLAN_VIEWS: entry(
    ["Your day, your week or your month: pick your view here.", "{name}, your day, your week or your month: pick your view here."],
    ["Day, week or month: the view is picked here.", "{name}, day, week or month: the view is picked here."],
  ),
  TOUR_PLAN_MOVE: entry(
    ["Tap a card to open it. In Day, Week or Month, hold it to move it.", "{name}, tap a card to open it. In Day, Week or Month, hold it to move it."],
    ["A card opens with a tap; in Day, Week or Month, a long press moves it.", "{name}, a card opens with a tap; in Day, Week or Month, a long press moves it."],
  ),
  TOUR_PEOPLE_CARD: entry(
    ["Tap someone to note a catch-up or see what you have planned.", "{name}, tap someone to note a catch-up or see what you have planned."],
    ["A person opens with a tap: catch-ups and planned moments.", "{name}, a person opens with a tap: catch-ups and planned moments."],
  ),
  TOUR_PEOPLE_ADD: entry(
    ["Here, you add someone, or import them from your contacts.", "{name}, here, you add someone, or import them from your contacts."],
    ["Here, add someone or import them from contacts.", "{name}, here, add someone or import them from contacts."],
  ),
  TOUR_PILLARS: entry(
    ["This is your home: what's left to do, your schedule and loved ones at a glance.", "{name}, this is your home: what's left to do, your schedule and loved ones at a glance."],
    ["Your home brings together your to-dos, schedule and loved ones.", "{name}, your home brings together your to-dos, schedule and loved ones."],
  ),
  TOUR_QUICK_ADD: entry(
    ["Here you add a to-do, a reminder or a moment. One spoken sentence is enough.", "{name}, here you add a to-do, a reminder or a moment. One spoken sentence is enough."],
    ["Add a to-do, a reminder or a moment here, by typing or by voice.", "{name}, add a to-do, a reminder or a moment here, by typing or by voice."],
  ),
  TOUR_TIMELINE: entry(
    ["Your daily timeline puts everything that matters today in order.", "{name}, your daily timeline puts everything that matters today in order."],
    ["The daily timeline sorts your items in order.", "{name}, the daily timeline sorts your items in order."],
  ),
  TOUR_MASCOT: entry(
    ["Tap me to open Pulse: I keep my suggestions there.", "{name}, tap me to open Pulse: I keep my suggestions there."],
    ["Tapping the mascot opens Pulse and its suggestions.", "{name}, tapping the mascot opens Pulse and its suggestions."],
  ),
  TIP_REMINDERS: entry(
    ["Here are your reminders. Swipe one to complete or postpone it.", "{name}, here are your reminders. Swipe one to complete or postpone it."],
    ["Swipe a reminder to complete or postpone it.", "{name}, swipe a reminder to complete or postpone it."],
  ),
  TIP_TASKS: entry(
    ["Here is what you have to do, with or without a time. The filter on top splits them; swipe a card for more actions.", "{name}, here is what you have to do, with or without a time. The filter on top splits them; swipe a card for more actions."],
    ["Filter on top, and swipe a card for more actions.", "{name}, filter on top, and swipe a card for more actions."],
  ),
  TIP_CALENDAR: entry(
    ["Here is your schedule. Pick a day to see what awaits.", "{name}, here is your schedule. Pick a day to see what awaits."],
    ["Pick a day to see its content.", "{name}, pick a day to see its content."],
  ),
  TIP_PEOPLE: entry(
    ["Here are your loved ones. I'll point out the ones you haven't seen in a while.", "{name}, here are your loved ones. I'll point out the ones you haven't seen in a while."],
    ["Loved ones you haven't heard from in a long time are flagged.", "{name}, loved ones you haven't heard from in a long time are flagged."],
  ),
  TIP_PULSE: entry(
    ["Here I keep my suggestions. You always decide: I only offer an idea.", "{name}, here I keep my suggestions. You always decide: I only offer an idea."],
    ["The suggestions are here. You always decide what happens next.", "{name}, the suggestions are here. You always decide what happens next."],
  ),
  TIP_SWIPE: entry(
    ["Tip: swipe a card to edit or delete it. The ⋯ button does the same.", "{name}, tip: swipe a card to edit or delete it. The ⋯ button does the same."],
    ["Swipe a card, or tap ⋯, to edit or delete it.", "{name}, swipe a card, or tap ⋯, to edit or delete it."],
  ),
  TIP_MONTH_DRAG: entry(
    ["Tip: touch a day, then drag one of its things onto another day. At the edge of the grid, the month turns.", "{name}, tip: touch a day, then drag one of its things onto another day. At the edge of the grid, the month turns."],
    ["Drag a thing of the day onto another day of the month.", "{name}, drag a thing of the day onto another day of the month."],
  ),
  TIP_INVITE: entry(
    ["You can send them the invitation: tap “Send”.", "{name}, you can send them the invitation: tap “Send”."],
    ["“Send” passes the invitation on.", "{name}, “Send” passes the invitation on."],
  ),
  TIP_PLAN_DRAG: entry(
    ["Tip: keep your finger on a card, then drag it to change its time or its day.", "{name}, tip: keep your finger on a card, then drag it to change its time or its day."],
    ["Long press a card and you can move it.", "{name}, long press a card and you can move it."],
  ),

  // ─── Proposals P1 to P12 ──────────────────────────────────────────────────
  FORGOTTEN_CONTACT: entry(
    ["It's been {days} days since you checked in on {person}. Shall we write to them?", "{name}, it's been {days} days since you checked in on {person}. Shall we write to them?"],
    ["No news from {person} in {days} days. Would you like to write to them?", "{name}, no news from {person} in {days} days. Would you like to write to them?"],
  ),
  MISSED_REMINDER: entry(
    ["“{title}” wasn't done at {time}. Shall I move it to tomorrow, same time?", "{name}, “{title}” wasn't done at {time}. Shall I move it to tomorrow, same time?"],
    ["“{title}” was not done at {time}. Move it to tomorrow, same time?", "{name}, “{title}” was not done at {time}. Move it to tomorrow, same time?"],
  ),
  STREAK_AT_RISK: entry(
    ["Your {streak}-day streak on “{title}” is at stake. Will you check it off tonight?", "{name}, your {streak}-day streak on “{title}” is at stake. Will you check it off tonight?"],
    ["Your {streak}-day streak on “{title}” is not validated yet today.", "{name}, your {streak}-day streak on “{title}” is not validated yet today."],
  ),
  BIRTHDAY_SOON: entry(
    ["{person}'s birthday is in {days} {days|day|days}. Shall I set a reminder?", "{name}, {person}'s birthday is in {days} {days|day|days}. Shall I set a reminder?"],
    ["{person}'s birthday is in {days} {days|day|days}. Create a reminder?", "{name}, {person}'s birthday is in {days} {days|day|days}. Create a reminder?"],
  ),
  BIRTHDAY_TODAY: entry(
    ["It's {person}'s birthday today. A little message?", "{name}, it's {person}'s birthday today. A little message?"],
    ["Today is {person}'s birthday. Write to them?", "{name}, today is {person}'s birthday. Write to them?"],
  ),
  TASKS_TO_POSTPONE: entry(
    ["{count} {count|to-do|to-dos} from today {count|is|are} left. Shall we move {count|it|them} to tomorrow?", "{name}, {count} {count|to-do|to-dos} from today {count|is|are} left. Shall we move {count|it|them} to tomorrow?"],
    ["{count} {count|thing|things} from today {count|remains|remain} to do. Move to tomorrow?", "{name}, {count} {count|thing|things} from today {count|remains|remain} to do. Move to tomorrow?"],
  ),
  OVERLOADED_DAY: entry(
    ["Tomorrow is very busy: {count} things planned. Shall we move one?", "{name}, tomorrow is very busy: {count} things planned. Shall we move one?"],
    ["Tomorrow has {count} items planned. Move one?", "{name}, tomorrow has {count} items planned. Move one?"],
  ),
  PLANNING_CONFLICT: entry(
    ["Two events overlap tomorrow at {time}. Shall we take a look?", "{name}, two events overlap tomorrow at {time}. Shall we take a look?"],
    ["Two events overlap tomorrow at {time}.", "{name}, two events overlap tomorrow at {time}."],
  ),
  MORNING_BRIEFING: entry(
    ["Good morning! Today: {reminders} {reminders|reminder|reminders} and {count} {count|to-do|to-dos}.", "Good morning {name}! Today: {reminders} {reminders|reminder|reminders} and {count} {count|to-do|to-dos}."],
    ["Today: {reminders} {reminders|reminder|reminders} and {count} {count|to-do|to-dos}.", "{name}, today: {reminders} {reminders|reminder|reminders} and {count} {count|to-do|to-dos}."],
  ),
  EVENING_REVIEW: entry(
    ["Review of the day: {done} of {total} {total|to-do|to-dos} completed. Have a good evening!", "{name}, review of the day: {done} of {total} {total|to-do|to-dos} completed. Have a good evening!"],
    ["Review of the day: {done} of {total} {total|to-do|to-dos} completed.", "{name}, review of the day: {done} of {total} {total|to-do|to-dos} completed."],
  ),
  GOAL_APPROACHING: entry(
    ["Your goal “{goal}” is due in {days} {days|day|days}: {percent}% done.", "{name}, your goal “{goal}” is due in {days} {days|day|days}: {percent}% done."],
    ["Goal “{goal}”: {percent}% done, due in {days} {days|day|days}.", "{name}, goal “{goal}”: {percent}% done, due in {days} {days|day|days}."],
  ),
  LINGERING_TASK: entry(
    ["“{title}” has been lingering for {days} days. Shall we deal with it?", "{name}, “{title}” has been lingering for {days} days. Shall we deal with it?"],
    ["“{title}” has been pending for {days} days. Schedule it?", "{name}, “{title}” has been pending for {days} days. Schedule it?"],
  ),
  MAKE_HABIT: entry(
    ["You often do “{title}”. Shall we make it a habit?", "{name}, you often do “{title}”. Shall we make it a habit?"],
    ["“{title}” comes back often. Make it a habit?", "{name}, “{title}” comes back often. Make it a habit?"],
  ),
  WELCOME_BACK: entry(
    ["Good to see you again! {count} {count|reminder is|reminders are} waiting for you.", "Good to see you again, {name}! {count} {count|reminder is|reminders are} waiting for you."],
    ["Welcome back. {count} {count|reminder is|reminders are} waiting for you.", "Welcome back, {name}. {count} {count|reminder is|reminders are} waiting for you."],
  ),

  // ─── Time-driven ──────────────────────────────────────────────────────────
  EVENT_IN_60: entry(
    ["Next event: {title} at {time}.", "{name}, next event: {title} at {time}."],
    ["Next event: {title}, {time}.", "{name}, next event: {title}, {time}."],
  ),
  EVENT_IN_15: entry(
    ["{title} in 15 minutes!", "{name}, {title} in 15 minutes!"],
    ["{title} in 15 minutes.", "{name}, {title} in 15 minutes."],
  ),
  EVENT_DEPARTURE: entry(
    ["Time to leave for {place}.", "{name}, time to leave for {place}."],
    ["Departure time for {place}.", "{name}, departure time for {place}."],
  ),
  EVENT_START: entry(
    ["It's time: {title}.", "{name}, it's time: {title}."],
    ["{title} starts now.", "{name}, {title} starts now."],
  ),
  BLOCK_FOCUS: entry(
    ["It's time for your {block} block. A 25-min Focus?", "{name}, it's time for your {block} block. A 25-min Focus?"],
    ["Your {block} block is starting. Start a 25-min Focus?", "{name}, your {block} block is starting. Start a 25-min Focus?"],
  ),
  BLOCK_SPORT: entry(
    ["It's time for your workout!", "{name}, it's time for your workout!"],
    ["Workout session.", "{name}, workout session."],
  ),

  // ─── Reactions (said by the companion after a medium or large reaction) ───────────────────
  REACT_DONE: entry(
    ["Done, well played!", "Well played, {name}!"],
    ["Done.", "{name}, done."],
  ),
  REACT_DAY_CLEARED: entry(
    ["Day cleared. You can breathe.", "{name}, day cleared. You can breathe."],
    ["Day finished: everything is done.", "{name}, day finished: everything is done."],
  ),
  REACT_GOAL: entry(
    ["Goal reached, congratulations!", "Goal reached, congratulations {name}!"],
    ["Goal reached.", "{name}, goal reached."],
  ),
  REACT_CONTACT: entry(
    ["You got back in touch. That counts.", "{name}, you got back in touch. That counts."],
    ["Contact resumed.", "{name}, contact resumed."],
  ),
  DEADLINE_SOON: entry(
    ["“{title}” is due in {days} {days|day|days}. Shall we start?", "{name}, “{title}” is due in {days} {days|day|days}. Shall we start?"],
    ["“{title}”: due in {days} {days|day|days}.", "{name}, “{title}”: due in {days} {days|day|days}."],
  ),
  REACT_DONE_2: entry(
    ["One less!", "One less, {name}!"],
    ["One down.", "{name}, one down."],
  ),
  REACT_DONE_3: entry(
    ["Nice progress! Keep it up.", "Nice progress, {name}! Keep it up."],
    ["Progress noted.", "{name}, progress noted."],
  ),
  REACT_DAY_CLEARED_2: entry(
    ["All wrapped up for today. Enjoy!", "{name}, all wrapped up for today. Enjoy!"],
    ["Nothing left for today.", "{name}, nothing left for today."],
  ),
  REACT_GOAL_2: entry(
    ["You did it: goal reached!", "{name}, you did it: goal reached!"],
    ["Goal accomplished.", "{name}, goal accomplished."],
  ),
  REACT_CONTACT_2: entry(
    ["A bond kept alive is precious.", "{name}, a bond kept alive is precious."],
    ["Exchange noted.", "{name}, exchange noted."],
  ),
};
