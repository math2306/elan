// Logique du programme sportif : séance du jour, rotation, progression automatique.
import { EXERCISES, MUSCU, SWIM, DEFAULT_SCHEDULE, swimDistance } from './training.js';
import { S } from './store.js';
import { addDays, dayKey, daysBetween, today } from './ui.js';

export const schedule = () => S.profile?.schedule || DEFAULT_SCHEDULE;
export const muscuLevel = () => S.profile?.muscuLevel || 'debutant';
export const swimLevel = () => S.profile?.swimLevel || 'debutant';

export function exerciseFor(id) {
  const ex = EXERCISES[id];
  if (S.profile?.equipment === 'maison' && ex.home && ex.home !== id) return { id: ex.home, ...EXERCISES[ex.home] };
  return { id, ...ex };
}

const done = kind => S.workouts.filter(w => w.kind === kind);

// Prochaine séance d'un type, en sautant `offset` séances (pour le planning futur).
export function nextMuscu(offset = 0) {
  const list = MUSCU[muscuLevel()];
  const last = done('muscu').filter(w => w.data?.level === muscuLevel()).at(-1);
  const lastIdx = last ? list.findIndex(s => s.id === last.data.sessionId) : -1;
  return list[(lastIdx + 1 + offset) % list.length];
}
export function nextSwim(offset = 0) {
  const list = SWIM[swimLevel()];
  const last = done('natation').filter(w => w.data?.level === swimLevel()).at(-1);
  const lastIdx = last ? list.findIndex(s => s.id === last.data.sessionId) : -1;
  return list[(lastIdx + 1 + offset) % list.length];
}

export function workoutsOn(day) { return S.workouts.filter(w => w.day === day); }

// Plan pour une date : type de journée + séance prévue.
export function planFor(day) {
  const type = schedule()[dayKey(day)] || 'repos';
  const t = today();
  const doneToday = workoutsOn(day);
  let offset = 0;
  if (day > t) {
    for (let d = t; d < day; d = addDays(d, 1)) {
      const ty = schedule()[dayKey(d)];
      const alreadyDone = d === t && workoutsOn(t).some(w => w.kind === ty);
      if (ty === type && !alreadyDone) offset++;
    }
  }
  let session = null;
  const doneW = doneToday.find(w => w.kind === type);
  if (doneW) {
    const lib = type === 'muscu' ? MUSCU : SWIM;
    session = lib[doneW.data?.level]?.find(s => s.id === doneW.data?.sessionId) || null;
  }
  if (!session && type === 'muscu') session = nextMuscu(offset);
  if (!session && type === 'natation') session = nextSwim(offset);
  return { day, type, session, done: !!doneW };
}

export function upcoming(n = 4) {
  const out = [];
  for (let d = addDays(today(), 1); out.length < n && d <= addDays(today(), 14); d = addDays(d, 1)) {
    const p = planFor(d);
    if (p.type === 'muscu' || p.type === 'natation') out.push(p);
  }
  return out;
}

// Les 2 premières semaines : phase d'adaptation (moins de séries).
export function adaptation() {
  const start = S.profile?.startDate || today();
  return muscuLevel() === 'debutant' && daysBetween(start, today()) < 14;
}
export function setsFor(item) { return adaptation() ? Math.max(1, item.sets - 1) : item.sets; }

// Dernière performance enregistrée pour un exercice.
export function lastPerf(exId) {
  for (let i = S.workouts.length - 1; i >= 0; i--) {
    const w = S.workouts[i];
    if (w.kind !== 'muscu') continue;
    const e = w.data?.exercises?.find(x => x.id === exId);
    if (e && e.sets?.some(s => s.done)) return { day: w.day, sets: e.sets.filter(s => s.done) };
  }
  return null;
}

// Suggestion de progression (double progression : reps puis charge).
export function suggestion(item, ex) {
  const last = lastPerf(ex.id);
  const unit = ex.type === 'temps' ? 's' : ex.type === 'cardio' ? 'min' : 'rép.';
  if (!last) {
    const first = ex.type === 'charge' ? 'Choisis une charge qui te laisse 2 à 3 répétitions en réserve.'
      : ex.type === 'cardio' ? 'Intensité douce, tu dois pouvoir parler.' : 'Commence tranquillement, la technique d’abord.';
    return { w: '', r: item.min, msg: first };
  }
  const reps = last.sets.map(s => +s.r || 0);
  const w = Math.max(...last.sets.map(s => +s.w || 0));
  const allTop = reps.length >= setsFor(item) && reps.every(r => r >= item.max);
  if (ex.type === 'charge') {
    if (allTop) return { w: +(w + (ex.inc || 2.5)).toFixed(1), r: item.min, up: true, msg: `Bravo ! Toutes les séries au maximum la dernière fois : +${ex.inc || 2.5} kg aujourd’hui.` };
    const best = Math.min(item.max, Math.max(...reps) + 1);
    return { w: w || '', r: best, msg: `Même charge (${w || '—'} kg), vise ${best} ${unit} par série.` };
  }
  if (allTop) {
    if (ex.type === 'temps') return { w: '', r: item.max + 5, up: true, msg: `Objectif dépassé : tente ${item.max + 5} s.` };
    if (ex.type === 'cardio') return { w: '', r: item.max + 2, up: true, msg: `Ajoute 2 minutes ou un peu d’inclinaison.` };
    return { w: '', r: item.max, up: true, msg: 'Maximum atteint : passe à une variante plus difficile ou ralentis la descente (3 s).' };
  }
  const best = Math.min(item.max, Math.max(...reps) + (ex.type === 'temps' ? 5 : 1));
  return { w: '', r: best, msg: `Vise ${best} ${unit} aujourd’hui.` };
}

// Propositions de passage au niveau supérieur.
export function levelAdvice() {
  const out = [];
  const m = done('muscu').filter(w => w.data?.level === muscuLevel()).length;
  if (muscuLevel() === 'debutant' && m >= 24) out.push({ kind: 'muscu', to: 'intermediaire', text: `${m} séances de musculation au niveau débutant : tu peux passer au niveau intermédiaire si les séances te semblent faciles.` });
  if (muscuLevel() === 'intermediaire' && m >= 36) out.push({ kind: 'muscu', to: 'avance', text: `${m} séances au niveau intermédiaire : le niveau avancé est disponible.` });
  const n = done('natation').filter(w => w.data?.level === swimLevel()).length;
  if (swimLevel() === 'debutant' && n >= 12) out.push({ kind: 'natation', to: 'intermediaire', text: `${n} séances de natation : prêt·e pour des séances plus longues ?` });
  if (swimLevel() === 'intermediaire' && n >= 16) out.push({ kind: 'natation', to: 'avance', text: `${n} séances de natation intermédiaires : le niveau avancé est disponible.` });
  return out;
}

export { swimDistance };
