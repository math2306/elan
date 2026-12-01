// Calculs de synthèse pour l'accueil et la progression.
import { S, getLog } from './store.js';
import { schedule } from './program.js';
import { addDays, mondayOf, today } from './ui.js';
import { slotsFor } from './nutrition.js';

export function workoutVolume(w) {
  let sets = 0, reps = 0, tonnage = 0;
  for (const e of w.data?.exercises || []) for (const s of e.sets || []) {
    if (!s.done) continue;
    sets++;
    if (e.type !== 'temps' && e.type !== 'cardio') { reps += +s.r || 0; tonnage += (+s.w || 0) * (+s.r || 0); }
  }
  return { sets, reps, tonnage };
}

export function weekStats(monday = mondayOf(today())) {
  const end = addDays(monday, 6);
  const ws = S.workouts.filter(w => w.day >= monday && w.day <= end);
  const sch = Object.values(schedule());
  const p = S.profile || {};
  let waterDays = 0, sleepNights = 0, mealsDone = 0, mealsPlanned = 0, activity = 0, energy = [], loggedDays = 0;
  const slots = slotsFor(p).length;
  for (let d = monday; d <= end && d <= today(); d = addDays(d, 1)) {
    const l = getLog(d);
    if (Object.keys(l).length) loggedDays++;
    if ((l.water || 0) >= (p.waterGoal || 2000)) waterDays++;
    if ((l.sleep || 0) >= 7) sleepNights++;
    mealsDone += Object.values(l.meals || {}).filter(Boolean).length;
    mealsPlanned += slots;
    activity += +l.activity || 0;
    if (l.energy) energy.push(l.energy);
  }
  const vol = ws.filter(w => w.kind === 'muscu').reduce((a, w) => { const v = workoutVolume(w); a.sets += v.sets; a.reps += v.reps; a.tonnage += v.tonnage; return a; }, { sets: 0, reps: 0, tonnage: 0 });
  return {
    muscu: ws.filter(w => w.kind === 'muscu').length, targetMuscu: sch.filter(t => t === 'muscu').length,
    natation: ws.filter(w => w.kind === 'natation').length, targetSwim: sch.filter(t => t === 'natation').length,
    swimDist: ws.filter(w => w.kind === 'natation').reduce((a, w) => a + (+w.data?.distance || 0), 0),
    activityMin: activity + ws.filter(w => w.kind === 'activite').reduce((a, w) => a + (+w.data?.minutes || 0), 0),
    waterDays, sleepNights, mealsDone, mealsPlanned, loggedDays,
    energy: energy.length ? energy.reduce((a, b) => a + b, 0) / energy.length : null,
    ...vol,
  };
}

// Série de semaines consécutives où au moins 1 séance a été faite.
export function streakWeeks() {
  let n = 0;
  for (let m = mondayOf(today()); ; m = addDays(m, -7)) {
    const has = S.workouts.some(w => w.day >= m && w.day <= addDays(m, 6));
    if (!has) { if (m === mondayOf(today())) continue; break; }
    n++;
    if (n > 200) break;
  }
  return n;
}

// Score de régularité de la semaine (séances + habitudes), sur 100.
export function regularity(st) {
  const parts = [
    st.targetMuscu + st.targetSwim ? Math.min(1, (st.muscu + st.natation) / (st.targetMuscu + st.targetSwim)) : 1,
    Math.min(1, st.waterDays / 5),
    Math.min(1, st.sleepNights / 5),
    st.mealsPlanned ? Math.min(1, st.mealsDone / (st.mealsPlanned * 0.8)) : 0,
  ];
  return Math.round(parts.reduce((a, b) => a + b, 0) / parts.length * 100);
}
