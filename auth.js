// Écrans : configuration manquante, connexion / inscription, onboarding.
import { auth, isConfigured, startLocalDemo } from './db.js';
import { esc, toast, today, sheet, closeSheet } from './ui.js';
import { sections, bindForm, validateProfile, showErr } from './forms.js';
import { DEFAULT_SCHEDULE } from './training.js';
import { S, saveProfile } from './store.js';

const root = () => document.getElementById('view');

export function renderSetup(onStart) {
  root().innerHTML = `<div class="auth">
    <div class="logo">🌿</div><h1>Élan</h1>
    <p class="muted" style="margin:8px 0 18px">L’application n’est pas encore reliée à sa base de données Supabase.</p>
    <div class="card small">Pour activer les comptes : renseigne <code>SUPABASE_URL</code> et <code>SUPABASE_ANON_KEY</code> dans <code>js/config.js</code> (voir le guide README).</div>
    <button class="btn block" data-demo>Essayer en mode démo local</button>
    <p class="xs" style="margin-top:10px">Mode démo : les données restent uniquement dans ce navigateur.</p></div>`;
  root().querySelector('[data-demo]').onclick = () => onStart(startLocalDemo());
}

export function renderAuth() {
  let mode = 'login';
  const draw = () => {
    root().innerHTML = `<div class="auth">
      <div class="logo">🌿</div>
      <h1>${mode === 'login' ? 'Bon retour' : 'Créer un compte'}</h1>
      <p class="muted" style="margin:6px 0 22px">Sport, alimentation équilibrée et bonnes habitudes, à ton rythme.</p>
      <form novalidate>
        <label class="field"><span>E-mail</span><input class="input" type="email" name="email" autocomplete="email" inputmode="email" required></label>
        <label class="field"><span>Mot de passe</span><input class="input" type="password" name="password" minlength="8"
          autocomplete="${mode === 'login' ? 'current-password' : 'new-password'}" required></label>
        ${mode === 'signup' ? '<p class="xs" style="margin-top:-6px">8 caractères minimum.</p>' : ''}
        <div class="err" data-err></div>
        <button class="btn block" type="submit">${mode === 'login' ? 'Se connecter' : 'Créer mon compte'}</button>
      </form>
      <div class="row between" style="margin-top:12px">
        <button class="link" data-switch>${mode === 'login' ? 'Créer un compte' : 'J’ai déjà un compte'}</button>
        ${mode === 'login' ? '<button class="link" data-forgot>Mot de passe oublié ?</button>' : ''}
      </div></div>`;
    const f = root().querySelector('form'), errEl = root().querySelector('[data-err]');
    root().querySelector('[data-switch]').onclick = () => { mode = mode === 'login' ? 'signup' : 'login'; draw(); };
    root().querySelector('[data-forgot]')?.addEventListener('click', async () => {
      const email = f.email.value.trim();
      if (!email) { errEl.textContent = 'Saisis d’abord ton e-mail.'; return; }
      try { await auth.resetPassword(email); toast('📧 E-mail de réinitialisation envoyé'); }
      catch (e) { errEl.textContent = translate(e); }
    });
    f.onsubmit = async ev => {
      ev.preventDefault();
      errEl.textContent = '';
      const email = f.email.value.trim(), password = f.password.value;
      if (!/^\S+@\S+\.\S+$/.test(email)) { errEl.textContent = 'Adresse e-mail invalide.'; return; }
      if (password.length < 8) { errEl.textContent = 'Le mot de passe doit faire au moins 8 caractères.'; return; }
      const btn = f.querySelector('button[type=submit]'); btn.disabled = true;
      try {
        if (mode === 'login') await auth.signIn(email, password);
        else {
          const r = await auth.signUp(email, password);
          if (!r.session) {
            root().innerHTML = `<div class="auth"><div class="logo">📧</div><h1>Vérifie tes e-mails</h1>
              <p class="muted" style="margin:10px 0 20px">Un lien de confirmation a été envoyé à <b>${esc(email)}</b>. Clique dessus puis reviens te connecter.</p>
              <button class="btn block" onclick="location.reload()">J’ai confirmé</button></div>`;
          }
        }
      } catch (e) { errEl.textContent = translate(e); btn.disabled = false; }
    };
  };
  draw();
}

function translate(e) {
  const m = (e?.message || '').toLowerCase();
  if (m.includes('invalid login')) return 'E-mail ou mot de passe incorrect.';
  if (m.includes('already registered') || m.includes('already been registered')) return 'Un compte existe déjà avec cet e-mail.';
  if (m.includes('email not confirmed')) return 'E-mail pas encore confirmé : clique sur le lien reçu par e-mail.';
  if (m.includes('rate limit')) return 'Trop de tentatives, réessaie dans quelques minutes.';
  if (m.includes('password')) return 'Mot de passe refusé (trop court ou trop simple).';
  if (m.includes('fetch')) return 'Connexion impossible. Vérifie ton réseau.';
  return 'Erreur : ' + (e?.message || 'inconnue');
}

export function askNewPassword() {
  sheet(`<h2>Nouveau mot de passe</h2>
    <label class="field"><span>Mot de passe (8 caractères min.)</span><input class="input" type="password" autocomplete="new-password" data-pw></label>
    <button class="btn block" data-save>Enregistrer</button>`, sh => {
    sh.querySelector('[data-save]').onclick = async () => {
      const pw = sh.querySelector('[data-pw]').value;
      if (pw.length < 8) return toast('8 caractères minimum');
      try { await auth.updatePassword(pw); closeSheet(); toast('✅ Mot de passe modifié'); }
      catch (e) { toast(translate(e)); }
    };
  });
}

// ------------------------------------------------------------- Onboarding
const STEPS = [
  { key: 'identite', title: 'Faisons connaissance 👋', sub: 'Quelques infos pour personnaliser ton programme.' },
  { key: 'corps', title: 'Ton point de départ', sub: 'Ces données restent privées et modifiables à tout moment.' },
  { key: 'sport', title: 'Ton niveau sportif', sub: 'Pas d’inquiétude : on commence en douceur.' },
  { key: 'planning', title: 'Ta semaine type', sub: 'Choisis l’activité de chaque jour. Tu pourras la modifier plus tard.' },
  { key: 'alimentation', title: 'Ton alimentation', sub: 'Pour des menus équilibrés qui te ressemblent.' },
  { key: 'gouts', title: 'Tes goûts', sub: 'Facultatif, mais les menus seront plus agréables.' },
];

export function renderOnboarding(done) {
  const p = {
    schedule: { ...DEFAULT_SCHEDULE }, lifestyle: 'sedentaire', muscuLevel: 'debutant', swimLevel: 'debutant',
    equipment: 'salle', diet: 'omnivore', allergies: [], liked: [], disliked: [], mealsPerDay: 3, budget: 'moyen',
    cookTime: 'moyen', foodGoal: 'equilibre', sex: 'nc', ...(S.profile || {}),
  };
  let i = 0;
  const draw = () => {
    const last = i === STEPS.length;
    root().innerHTML = `<div class="view" style="padding-bottom:40px">
      <div class="ob-progress">${[...STEPS, 0].map((_, k) => `<i class="${k <= i ? 'on' : ''}"></i>`).join('')}</div>
      ${last ? recap(p) : `<h1>${STEPS[i].title}</h1><p class="muted" style="margin:6px 0 20px">${STEPS[i].sub}</p>
      <div data-form>${sections[STEPS[i].key](p)}</div>`}
      <div class="ob-foot">${i > 0 ? '<button class="btn ghost" data-prev>Retour</button>' : ''}
        <button class="btn" data-next>${last ? 'C’est parti 🚀' : STEPS[i].key === 'gouts' ? 'Continuer' : 'Suivant'}</button></div></div>`;
    window.scrollTo(0, 0);
    const form = root().querySelector('[data-form]');
    if (form) bindForm(form, p);
    root().querySelector('[data-prev]')?.addEventListener('click', () => { i--; draw(); });
    root().querySelector('[data-next]').onclick = async () => {
      if (!last) {
        const e = validateProfile(p, [STEPS[i].key]);
        if (e) return showErr(e);
        i++; return draw();
      }
      p.onboarded = true;
      p.startDate = p.startDate || today();
      p.reminders = p.reminders || { training: true, trainingTime: '18:00', water: false, mealPrep: true, mealPrepDay: 'dim', mealPrepTime: '17:00', recovery: true };
      p.waterGoal = p.waterGoal || 2000;
      p.sleepGoal = p.sleepGoal || 7.5;
      p.showNutrition = p.showNutrition ?? true;
      try { await saveProfile(p); done(); } catch (e) { console.error(e); toast('⚠️ Enregistrement impossible, réessaie.'); }
    };
  };
  draw();
}

function recap(p) {
  return `<h1>Tout est prêt, ${esc(p.name)} !</h1>
    <p class="muted" style="margin:6px 0 18px">Voici comment ça va se passer :</p>
    <div class="card"><div class="stack small">
      <div>🏋️ <b>Musculation progressive</b> : les 2 premières semaines sont plus légères pour habituer le corps.</div>
      <div>🏊 <b>Natation</b> : des séances guidées, de la plus courte à la plus longue.</div>
      <div>🥗 <b>Menus équilibrés</b> générés chaque semaine, avec liste de courses et remplacements faciles.</div>
      <div>📊 <b>Suivi</b> : régularité, énergie, sommeil, hydratation et performances.</div>
    </div></div>
    <div class="card note">🩺 Avant de reprendre une activité physique après une période sédentaire, un avis médical est recommandé. Pour une alimentation adaptée à ta santé, un médecin ou un·e diététicien·ne pourra personnaliser ces conseils.</div>`;
}
