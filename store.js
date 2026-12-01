// État en mémoire + synchronisation avec la base.
import { db } from './db.js';
import { addDays, today } from './ui.js';

export const S = { user: null, profile: null, logs: {}, workouts: [], kv: {} };

export async function loadAll() {
  const [profile, logs, workouts] = await Promise.all([
    db.getProfile(),
    db.getLogs(addDays(today(), -200)),
    db.getWorkouts(addDays(today(), -400)),
  ]);
  S.profile = profile;
  S.logs = Object.fromEntries((logs || []).map(l => [l.day, l.data || {}]));
  S.workouts = workouts || [];
  S.kv = {};
}

export async function saveProfile(patch) {
  S.profile = { ...(S.profile || {}), ...patch };
  await db.saveProfile(S.profile);
}

export const getLog = day => S.logs[day] || {};

const pending = {};
export function updateLog(day, patch) {
  S.logs[day] = { ...getLog(day), ...patch };
  clearTimeout(pending[day]);
  pending[day] = setTimeout(() => db.saveLog(day, S.logs[day]).catch(err), 500);
  return S.logs[day];
}

export async function addWorkout(w) {
  const row = await db.addWorkout(w);
  S.workouts.push(row);
  S.workouts.sort((a, b) => a.day.localeCompare(b.day) || (a.created_at || '').localeCompare(b.created_at || ''));
  return row;
}
export async function deleteWorkout(id) {
  await db.deleteWorkout(id);
  S.workouts = S.workouts.filter(w => w.id !== id);
}

export async function getKV(key) {
  if (!(key in S.kv)) S.kv[key] = await db.getState(key);
  return S.kv[key];
}
const kvPending = {};
export function setKV(key, value) {
  S.kv[key] = value;
  clearTimeout(kvPending[key]);
  kvPending[key] = setTimeout(() => db.setState(key, value).catch(err), 400);
}

function err(e) {
  console.error(e);
  import('./ui.js').then(({ toast }) => toast('⚠️ Enregistrement impossible (connexion ?)'));
}
