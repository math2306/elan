// Onglet Profil : paramètres, rappels, apparence, compte.
import { S, saveProfile } from './store.js';
import { auth, isConfigured } from './db.js';
import { DIETS, ALLERGENS } from './foods.js';
import { LEVELS, DAY_NAMES, DAYS } from './training.js';
import { esc, sheet, closeSheet, confirmSheet, toast } from './ui.js';
import { sections, bindForm, validateProfile, showErr, seg } from './forms.js';
import { askPermission, notifPermission, notifSupported, isStandalone, downloadICS } from './reminders.js';
import { askNewPassword } from './auth.js';
import { estimateNeeds } from './nutrition.js';

export function applyTheme(t = localStorage.getItem('elan:theme') || 'auto') {
  const dark = t === 'dark' || (t === 'auto' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark ? 'dark' : 'light';
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', dark ? '#0b0d10' : '#f3f4f6');
}

const EDIT = {
  identite: 'Identité', corps: 'Corps & mode de vie', sport: 'Niveau sportif', planning: 'Planning de la semaine',
  alimentation: 'Habitudes alimentaires', gouts: 'Goûts alimentaires',
};

export function renderProfile(el) {
  const p = S.profile, r = p.reminders || {};
  const theme = localStorage.getItem('elan:theme') || 'auto';
  const perm = notifPermission();
  const needs = estimateNeeds(p);
  const row = (k, title, sub) => `<div class="list-row" data-edit="${k}" style="cursor:pointer"><div class="grow"><b>${title}</b><div class="xs">${sub}</div></div><span class="muted">›</span></div>`;
  const tog = (k, label, sub = '') => `<div class="list-row"><div class="grow"><b>${label}</b>${sub ? `<div class="xs">${sub}</div>` : ''}</div>
    <label class="toggle"><input type="checkbox" data-rem="${k}" ${r[k] ? 'checked' : ''}><span></span></label></div>`;

  el.innerHTML = `<div class="view">
    <div class="head"><div><div class="sub">${esc(S.user?.email || '')}</div><h1>${esc(p.name || 'Profil')}</h1></div></div>

    <div class="section-title">Mon profil</div>
    <div class="card tight">
      ${row('identite', 'Identité', `${p.age ? p.age + ' ans' : 'Âge non renseigné'}`)}
      ${row('corps', 'Corps & mode de vie', `${p.height || '—'} cm · ${p.weight || '—'} kg · ${{ sedentaire: 'sédentaire', leger: 'un peu actif', actif: 'actif' }[p.lifestyle] || ''}`)}
      ${row('sport', 'Niveau sportif', `Muscu : ${LEVELS[p.muscuLevel] || '—'} · Natation : ${LEVELS[p.swimLevel] || '—'} · ${p.equipment === 'maison' ? 'à la maison' : 'en salle'}`)}
      ${row('planning', 'Planning de la semaine', DAYS.map((d, i) => DAY_NAMES[i].slice(0, 2) + ' ' + ({ muscu: '🏋️', natation: '🏊', actif: '🚶', repos: '😌' }[p.schedule?.[d]] || '')).join(' '))}
      ${row('alimentation', 'Habitudes alimentaires', `${DIETS[p.diet] || ''}${(p.allergies || []).length ? ' · sans ' + p.allergies.map(a => ALLERGENS[a].toLowerCase()).join(', ') : ''} · ${p.mealsPerDay || 3} repas`)}
      ${row('gouts', 'Goûts alimentaires', `${(p.liked || []).length} apprécié(s) · ${(p.disliked || []).length} refusé(s)`)}
    </div>

    <div class="section-title">Objectifs quotidiens</div>
    <div class="card tight">
      <div class="list-row"><div class="grow"><b>💧 Eau par jour</b></div><div class="stepper"><button class="icon-btn" data-water="-250">−</button>
        <div class="val" style="font-size:18px;min-width:56px">${((p.waterGoal || 2000) / 1000).toString().replace('.', ',')} L</div><button class="icon-btn" data-water="250">+</button></div></div>
      <div class="list-row"><div class="grow"><b>📏 Afficher les repères nutritionnels</b><div class="xs">Estimations approximatives (kcal, protéines)</div></div>
        <label class="toggle"><input type="checkbox" data-nut ${p.showNutrition !== false ? 'checked' : ''}><span></span></label></div>
      ${needs && p.showNutrition !== false ? `<div class="xs" style="padding:8px 0">Repère indicatif : ~${needs.target} kcal/jour. Il sert uniquement à ajuster la taille des portions, sans restriction.</div>` : ''}
    </div>

    <div class="section-title">Rappels</div>
    <div class="card tight">
      ${tog('training', '🏋️ Rappel d’entraînement', 'Les jours de séance')}
      ${r.training ? `<div class="list-row"><span class="grow small">Heure</span><input type="time" class="input" style="max-width:130px;min-height:42px" data-time="trainingTime" value="${r.trainingTime || '18:00'}"></div>` : ''}
      ${tog('water', '💧 Rappel d’hydratation', 'Toutes les 2 h entre 9 h et 21 h')}
      ${tog('mealPrep', '🥗 Préparation des repas', 'Une fois par semaine')}
      ${r.mealPrep ? `<div class="list-row"><select class="input" data-time="mealPrepDay" style="min-height:42px">${DAYS.map((d, i) => `<option value="${d}" ${(r.mealPrepDay || 'dim') === d ? 'selected' : ''}>${DAY_NAMES[i]}</option>`).join('')}</select>
        <input type="time" class="input" style="max-width:130px;min-height:42px" data-time="mealPrepTime" value="${r.mealPrepTime || '17:00'}"></div>` : ''}
      ${tog('recovery', '😌 Rappel de récupération', 'Les jours de repos')}
    </div>
    <div class="card small">
      <p><b>Comment ça marche sur iPhone</b></p>
      <p class="muted">Les rappels s’affichent quand l’application est ouverte${isStandalone() ? '' : ' (et en notification si l’app est ajoutée à l’écran d’accueil)'}.
      Pour recevoir les rappels même application fermée, ajoute-les à ton Calendrier : il te préviendra 15 min avant.</p>
      <div class="stack" style="margin-top:10px">
        ${notifSupported() && perm !== 'granted' ? `<button class="btn block ghost" data-perm>${perm === 'denied' ? 'Notifications refusées (réglages iPhone)' : '🔔 Autoriser les notifications'}</button>` : ''}
        <button class="btn block" data-ics>📅 Ajouter les rappels au Calendrier</button></div></div>

    <div class="section-title">Apparence</div>
    <div class="card tight" style="padding:12px">${seg('theme', theme, { auto: 'Automatique', light: 'Clair', dark: 'Sombre' })}</div>

    ${!isStandalone() ? `<div class="section-title">Installer l’application</div>
    <div class="card small"><b>Sur iPhone (Safari)</b><ol class="muted" style="padding-left:20px;margin:6px 0 0">
      <li>Touche le bouton <b>Partager</b> (carré avec une flèche ↑)</li><li>Choisis <b>« Sur l’écran d’accueil »</b></li><li>Valide avec <b>Ajouter</b></li></ol>
      <p class="xs" style="margin-top:6px">L’app s’ouvrira alors en plein écran, comme une application classique.</p></div>` : ''}

    <div class="section-title">Compte</div>
    <div class="card tight">
      ${isConfigured ? '<div class="list-row" data-pw style="cursor:pointer"><div class="grow"><b>Changer de mot de passe</b></div><span class="muted">›</span></div>' : ''}
      <div class="list-row" data-export style="cursor:pointer"><div class="grow"><b>Exporter mes données</b><div class="xs">Fichier JSON</div></div><span class="muted">›</span></div>
      <div class="list-row" data-logout style="cursor:pointer"><div class="grow"><b>Se déconnecter</b></div><span class="muted">›</span></div>
      <div class="list-row" data-delete style="cursor:pointer;color:var(--danger)"><div class="grow"><b>Supprimer mon compte et mes données</b></div></div>
    </div>
    ${!isConfigured ? '<p class="xs">Mode démo local : les données sont stockées uniquement dans ce navigateur.</p>' : ''}
    <div class="card note" style="margin-top:12px">🩺 Élan donne des repères généraux et ne remplace pas un avis médical. Avant de reprendre le sport ou pour une alimentation adaptée à ta santé, consulte un médecin ou un·e diététicien·ne.</div>
    <p class="xs" style="text-align:center">Élan · version 1.0</p>
  </div>`;

  const rerender = () => renderProfile(el);
  el.querySelectorAll('[data-edit]').forEach(b => b.onclick = () => editSection(b.dataset.edit, rerender));
  el.querySelectorAll('[data-water]').forEach(b => b.onclick = async () => {
    await saveProfile({ waterGoal: Math.max(1000, Math.min(4000, (p.waterGoal || 2000) + +b.dataset.water)) }); rerender();
  });
  el.querySelector('[data-nut]').onchange = async e => { await saveProfile({ showNutrition: e.target.checked }); rerender(); };
  el.querySelectorAll('[data-rem]').forEach(i => i.onchange = async () => {
    if (i.checked && notifSupported() && notifPermission() === 'default') await askPermission();
    await saveProfile({ reminders: { ...(S.profile.reminders || {}), [i.dataset.rem]: i.checked } }); rerender();
  });
  el.querySelectorAll('[data-time]').forEach(i => i.onchange = () => saveProfile({ reminders: { ...(S.profile.reminders || {}), [i.dataset.time]: i.value } }));
  el.querySelector('[data-perm]')?.addEventListener('click', async () => { const res = await askPermission(); toast(res === 'granted' ? '🔔 Notifications activées' : 'Notifications non autorisées'); rerender(); });
  el.querySelector('[data-ics]').onclick = downloadICS;
  el.querySelectorAll('[data-seg="theme"]').forEach(b => b.onclick = () => { localStorage.setItem('elan:theme', b.dataset.v); applyTheme(b.dataset.v); rerender(); });
  el.querySelector('[data-pw]')?.addEventListener('click', askNewPassword);
  el.querySelector('[data-export]').onclick = () => {
    const blob = new Blob([JSON.stringify({ profil: S.profile, journal: S.logs, seances: S.workouts }, null, 2)], { type: 'application/json' });
    const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'elan-mes-donnees.json'; a.click();
  };
  el.querySelector('[data-logout]').onclick = async () => {
    if (!await confirmSheet('Se déconnecter ?', 'Tes données restent sauvegardées dans ton compte.', 'Se déconnecter')) return;
    await auth.signOut(); location.hash = ''; location.reload();
  };
  el.querySelector('[data-delete]').onclick = () => sheet(`<h2>Supprimer le compte</h2>
    <p class="muted">Ton compte, ton profil, tes séances et ton journal seront <b>définitivement effacés</b>. Cette action est irréversible.</p>
    <label class="field"><span>Tape SUPPRIMER pour confirmer</span><input class="input" data-confirm autocapitalize="characters"></label>
    <button class="btn block danger" data-go>Supprimer définitivement</button>`, sh => {
    sh.querySelector('[data-go]').onclick = async () => {
      if (sh.querySelector('[data-confirm]').value.trim().toUpperCase() !== 'SUPPRIMER') return toast('Tape SUPPRIMER pour confirmer');
      try {
        await auth.deleteAccount();
        Object.keys(localStorage).filter(k => k.startsWith('elan:')).forEach(k => localStorage.removeItem(k));
        closeSheet(); location.hash = ''; location.reload();
      } catch (e) { console.error(e); toast('⚠️ Suppression impossible : ' + (e.message || 'erreur')); }
    };
  });
}

function editSection(key, after) {
  const draft = structuredClone(S.profile);
  sheet(`<h2>${EDIT[key]}</h2><div data-form>${sections[key](draft)}</div><button class="btn block" data-save>Enregistrer</button>`, sh => {
    bindForm(sh.querySelector('[data-form]'), draft);
    sh.querySelector('[data-save]').onclick = async () => {
      const e = validateProfile(draft, [key]);
      if (e) return showErr(e);
      try { await saveProfile(draft); closeSheet(); toast('✅ Profil mis à jour'); after(); }
      catch (err) { console.error(err); toast('⚠️ Enregistrement impossible'); }
    };
  });
}
