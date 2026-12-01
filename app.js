// Point d'entrée : authentification, chargement des données, navigation.
import { auth, isConfigured, setUser } from './db.js';
import { S, loadAll } from './store.js';
import { renderSetup, renderAuth, renderOnboarding, askNewPassword } from './auth.js';
import { renderHome } from './home.js';
import { renderSport, stopTimer } from './sport.js';
import { renderFood } from './food.js';
import { renderProgress } from './progress.js';
import { renderProfile, applyTheme } from './profile.js';
import { startReminderLoop } from './reminders.js';
import { closeSheet } from './ui.js';

const view = document.getElementById('view');
const tabbar = document.getElementById('tabbar');
const ROUTES = { home: renderHome, sport: renderSport, food: renderFood, progress: renderProgress, profile: renderProfile };

applyTheme();
matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => applyTheme());

if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(console.error));
}

async function route() {
  if (!S.profile?.onboarded) return;
  closeSheet();
  if (!location.hash.startsWith('#/sport/muscu')) stopTimer();
  const [name, ...params] = (location.hash.replace(/^#\/?/, '') || 'home').split('/');
  const fn = ROUTES[name] || renderHome;
  tabbar.classList.remove('hidden');
  tabbar.querySelectorAll('a').forEach(a => a.classList.toggle('on', a.dataset.tab === (ROUTES[name] ? name : 'home')));
  try { await fn(view, params); }
  catch (e) { console.error(e); view.innerHTML = `<div class="view"><div class="card">⚠️ Une erreur est survenue. <button class="btn sm" onclick="location.reload()">Recharger</button></div></div>`; }
  if (!params.length) window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);

let started = false;
async function start(user) {
  if (!user) { started = false; tabbar.classList.add('hidden'); S.user = null; S.profile = null; return renderAuth(); }
  if (started && S.user?.id === user.id) return;
  started = true;
  S.user = user; setUser(user);
  view.innerHTML = '<div class="auth"><div class="logo">🌿</div><p class="muted">Chargement…</p></div>';
  try { await loadAll(); }
  catch (e) {
    console.error(e); started = false;
    view.innerHTML = `<div class="auth"><div class="logo">⚠️</div><h2>Connexion impossible</h2>
      <p class="muted">Vérifie ta connexion internet puis réessaie.</p><button class="btn block" onclick="location.reload()">Réessayer</button></div>`;
    return;
  }
  if (!S.profile?.onboarded) {
    tabbar.classList.add('hidden');
    return renderOnboarding(() => { startReminderLoop(); location.hash = '#/home'; route(); });
  }
  startReminderLoop();
  route();
}

(async () => {
  if (!isConfigured) {
    const u = await auth.getUser();
    return u ? start(u) : renderSetup(start);
  }
  // setTimeout : ne pas appeler Supabase directement dans le callback (recommandation Supabase)
  auth.onChange((event, user) => setTimeout(() => {
    if (event === 'PASSWORD_RECOVERY') { start(user).then(askNewPassword); return; }
    if (event === 'SIGNED_OUT') { started = false; return start(null); }
    if (event === 'SIGNED_IN' || event === 'INITIAL_SESSION') start(user);
  }, 0));
})();
