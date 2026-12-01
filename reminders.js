// Rappels : notifications locales (quand l'app est ouverte) + export calendrier (.ics)
// L'export .ics crée des événements récurrents avec alarme dans l'app Calendrier de l'iPhone :
// c'est la façon la plus fiable d'avoir des rappels même application fermée, sans serveur.
import { S } from './store.js';
import { DAYS } from './training.js';
import { today, dayKey, toast } from './ui.js';

export const notifSupported = () => 'Notification' in window;
export const notifPermission = () => (notifSupported() ? Notification.permission : 'unsupported');
export const isStandalone = () => window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;

export async function askPermission() {
  if (!notifSupported()) return 'unsupported';
  if (Notification.permission === 'default') return Notification.requestPermission();
  return Notification.permission;
}

function due(now) {
  const r = S.profile?.reminders || {};
  const sch = S.profile?.schedule || {};
  const type = sch[dayKey(today())];
  const hm = now.getHours() * 60 + now.getMinutes();
  const at = s => { const [h, m] = (s || '00:00').split(':').map(Number); return h * 60 + m; };
  const win = (time, span = 120) => hm >= at(time) && hm < at(time) + span;
  const out = [];
  if (r.training && (type === 'muscu' || type === 'natation') && win(r.trainingTime || '18:00'))
    out.push(['training', type === 'muscu' ? '🏋️ C’est l’heure de ta séance de musculation !' : '🏊 Séance de natation prévue aujourd’hui !']);
  if (r.recovery && (type === 'repos' || type === 'actif') && win(r.recoveryTime || '10:00'))
    out.push(['recovery', '😌 Journée récupération : une marche tranquille et des étirements doux.']);
  if (r.mealPrep && dayKey(today()) === (r.mealPrepDay || 'dim') && win(r.mealPrepTime || '17:00'))
    out.push(['mealprep', '🥗 Pense à préparer tes repas et ta liste de courses pour la semaine.']);
  if (r.water && hm >= 9 * 60 && hm < 21 * 60) {
    const every = (r.waterEvery || 2) * 60;
    const slot = Math.floor((hm - 9 * 60) / every);
    out.push(['water' + slot, '💧 Un verre d’eau ?']);
  }
  return out;
}

export async function checkReminders() {
  if (!S.profile) return;
  const now = new Date(), d = today();
  for (const [key, msg] of due(now)) {
    const k = `elan:fired:${d}:${key}`;
    if (localStorage.getItem(k)) continue;
    localStorage.setItem(k, '1');
    if (notifPermission() === 'granted' && document.visibilityState !== 'visible') {
      const reg = await navigator.serviceWorker?.getRegistration();
      if (reg) reg.showNotification('Élan', { body: msg, icon: 'icon-192.png', badge: 'icon-192.png', tag: key });
      else new Notification('Élan', { body: msg });
    } else toast(msg, 4000);
  }
}

let iv;
export function startReminderLoop() {
  clearInterval(iv);
  checkReminders();
  iv = setInterval(checkReminders, 60000);
  document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') checkReminders(); });
}

// --------------------------------------------------------------- .ics
const BYDAY = { lun: 'MO', mar: 'TU', mer: 'WE', jeu: 'TH', ven: 'FR', sam: 'SA', dim: 'SU' };
function icsDate(d, time) {
  const [h, m] = time.split(':');
  return d.replaceAll('-', '') + 'T' + h.padStart(2, '0') + m.padStart(2, '0') + '00';
}
function nextDate(key) {
  const d = new Date(); d.setHours(12);
  for (let i = 0; i < 7; i++) { const x = new Date(d); x.setDate(d.getDate() + i); if (DAYS[(x.getDay() + 6) % 7] === key) return x.toISOString().slice(0, 10); }
  return today();
}
function event(uid, title, desc, days, time, durMin) {
  const first = nextDate(days[0]);
  const [h, m] = time.split(':').map(Number);
  const endM = h * 60 + m + durMin;
  const end = `${String(Math.floor(endM / 60) % 24).padStart(2, '0')}:${String(endM % 60).padStart(2, '0')}`;
  return ['BEGIN:VEVENT', `UID:${uid}@elan-app`, `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, '').slice(0, 15)}Z`,
    `DTSTART;TZID=Europe/Paris:${icsDate(first, time)}`, `DTEND;TZID=Europe/Paris:${icsDate(first, end)}`,
    `RRULE:FREQ=WEEKLY;BYDAY=${days.map(d => BYDAY[d]).join(',')}`, `SUMMARY:${title}`, `DESCRIPTION:${desc}`,
    'BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${title}`, 'TRIGGER:-PT15M', 'END:VALARM', 'END:VEVENT'].join('\r\n');
}

export function downloadICS() {
  const r = S.profile?.reminders || {}, sch = S.profile?.schedule || {};
  const pick = t => DAYS.filter(d => sch[d] === t);
  const ev = [];
  const t = r.trainingTime || '18:00';
  if (pick('muscu').length) ev.push(event('muscu', '🏋️ Musculation', 'Séance du jour dans l’app Élan', pick('muscu'), t, 60));
  if (pick('natation').length) ev.push(event('natation', '🏊 Natation', 'Séance du jour dans l’app Élan', pick('natation'), t, 45));
  if (r.recovery !== false && (pick('repos').length || pick('actif').length)) ev.push(event('recup', '😌 Récupération', 'Marche tranquille, étirements doux, bon sommeil', [...pick('repos'), ...pick('actif')], r.recoveryTime || '10:00', 15));
  if (r.mealPrep !== false) ev.push(event('mealprep', '🥗 Préparer les repas & courses', 'Liste de courses dans l’app Élan', [r.mealPrepDay || 'dim'], r.mealPrepTime || '17:00', 30));
  if (!ev.length) return toast('Aucun rappel à exporter');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Elan//FR', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Élan', ...ev, 'END:VCALENDAR'].join('\r\n');
  const blob = new Blob([ics], { type: 'text/calendar;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob); a.download = 'elan-rappels.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}
