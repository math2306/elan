// Champs de profil réutilisés par l'onboarding et les paramètres.
import { esc, toast } from './ui.js';
import { ALLERGENS, DIETS, FOODS, GROUPS } from './foods.js';
import { DAYS, DAY_NAMES, DAY_TYPES, LEVELS } from './training.js';

export const seg = (k, val, opts) => `<div class="seg">${Object.entries(opts).map(([v, l]) =>
  `<button type="button" data-seg="${k}" data-v="${v}" class="${String(val) === v ? 'on' : ''}">${esc(l)}</button>`).join('')}</div>`;

const chipsMulti = (k, arr, opts) => `<div class="chips">${Object.entries(opts).map(([v, l]) =>
  `<button type="button" class="chip ${(arr || []).includes(v) ? 'on' : ''}" data-multi="${k}" data-v="${v}">${esc(l)}</button>`).join('')}</div>`;

const num = (k, val, label, unit, attrs = '') => `<label class="field"><span>${label}${unit ? ` (${unit})` : ''}</span>
  <input class="input" type="number" inputmode="decimal" data-k="${k}" value="${esc(val ?? '')}" ${attrs}></label>`;

export const sections = {
  identite: p => `
    <label class="field"><span>Prénom ou pseudo</span><input class="input" data-k="name" value="${esc(p.name || '')}" autocomplete="given-name" maxlength="30"></label>
    ${num('age', p.age, 'Âge', 'ans', 'min="14" max="100" placeholder="ex. 35"')}
    <div class="field"><span>Sexe <span class="xs">(sert uniquement à estimer les besoins énergétiques)</span></span>
      ${seg('sex', p.sex || 'nc', { femme: 'Femme', homme: 'Homme', nc: 'Non précisé' })}</div>`,

  corps: p => `
    <div class="grid2">${num('height', p.height, 'Taille', 'cm', 'min="120" max="230" placeholder="ex. 171"')}
    ${num('weight', p.weight, 'Poids', 'kg', 'min="30" max="300" step="0.1" placeholder="ex. 92"')}</div>
    <div class="field"><span>Mode de vie au quotidien</span>
      ${seg('lifestyle', p.lifestyle || 'sedentaire', { sedentaire: 'Sédentaire', leger: 'Un peu actif', actif: 'Actif' })}</div>
    <div class="card note">💡 Le poids n’est qu’un indicateur parmi d’autres. Ici, on suit surtout ta régularité, ton énergie, ton sommeil et tes progrès sportifs.</div>`,

  sport: p => `
    <div class="field"><span>Niveau en musculation</span>${seg('muscuLevel', p.muscuLevel || 'debutant', LEVELS)}</div>
    <div class="field"><span>Niveau en natation</span>${seg('swimLevel', p.swimLevel || 'debutant', LEVELS)}</div>
    <div class="field"><span>Où te muscles-tu ?</span>${seg('equipment', p.equipment || 'salle', { salle: 'En salle', maison: 'À la maison' })}</div>
    <p class="xs">À la maison : prévois idéalement une paire d’haltères réglables et un élastique. Les exercices sont adaptés automatiquement.</p>`,

  planning: p => `
    <p class="muted small">Objectif conseillé : 3 séances de musculation + 2 de natation, avec des jours de récupération entre deux séances de musculation.</p>
    <div class="card tight">${DAYS.map((d, i) => `<div class="day-pick"><b>${DAY_NAMES[i]}</b>
      <select class="input" data-sched="${d}">${Object.entries(DAY_TYPES).map(([v, t]) =>
        `<option value="${v}" ${p.schedule?.[d] === v ? 'selected' : ''}>${t.icon} ${t.label}</option>`).join('')}</select></div>`).join('')}</div>
    <div data-sched-warn></div>`,

  alimentation: p => `
    <div class="field"><span>Habitudes alimentaires</span>
      <select class="input" data-k="diet">${Object.entries(DIETS).map(([v, l]) => `<option value="${v}" ${(p.diet || 'omnivore') === v ? 'selected' : ''}>${l}</option>`).join('')}</select></div>
    <div class="field"><span>Allergies / intolérances</span>${chipsMulti('allergies', p.allergies, ALLERGENS)}</div>
    <div class="field"><span>Nombre de repas par jour</span>${seg('mealsPerDay', String(p.mealsPerDay || 3), { 3: '3 repas', 4: '3 + 1 collation', 5: '3 + 2 collations' })}</div>
    <div class="field"><span>Budget courses</span>${seg('budget', p.budget || 'moyen', { serre: 'Serré', moyen: 'Moyen', confort: 'Confort' })}</div>
    <div class="field"><span>Temps pour cuisiner</span>${seg('cookTime', p.cookTime || 'moyen', { rapide: '≤ 15 min', moyen: '≤ 30 min', long: 'J’aime cuisiner' })}</div>
    <div class="field"><span>Objectif alimentaire</span>${seg('foodGoal', p.foodGoal || 'equilibre', { equilibre: 'Manger équilibré', progressif: 'Perte de poids douce' })}
      <p class="xs" style="margin-top:6px">« Perte de poids douce » réduit légèrement les portions, jamais en dessous d’un apport raisonnable. Aucun régime strict.</p></div>`,

  gouts: p => {
    const groups = ['proteine', 'feculent', 'legume', 'fruit', 'laitier', 'mg'];
    const block = (k, title, hint) => `<h3 style="margin-top:8px">${title}</h3><p class="xs">${hint}</p>` + groups.map(g => `
      <details ${k === 'liked' && g === 'proteine' ? 'open' : ''} style="margin:6px 0"><summary class="label" style="padding:8px 0;cursor:pointer">${GROUPS[g]}</summary>
      <div class="chips">${Object.entries(FOODS).filter(([, f]) => f.g === g).map(([id, f]) =>
        `<button type="button" class="chip ${(p[k] || []).includes(id) ? 'on' : ''}" data-multi="${k}" data-v="${id}">${esc(f.n.replace(/\s*\(.*?\)/g, ''))}</button>`).join('')}</div></details>`).join('');
    return block('liked', '😋 Aliments appréciés', 'Ils apparaîtront plus souvent.') +
      '<div style="height:14px"></div>' + block('disliked', '🙅 Aliments refusés', 'Ils seront remplacés automatiquement par une alternative.');
  },
};

export function bindForm(root, obj, onChange) {
  root.addEventListener('input', e => {
    const k = e.target.dataset.k;
    if (k) { obj[k] = e.target.type === 'number' ? (e.target.value === '' ? '' : +e.target.value) : e.target.value; onChange?.(); }
  });
  root.addEventListener('change', e => {
    const d = e.target.dataset.sched;
    if (d) { obj.schedule = { ...(obj.schedule || {}), [d]: e.target.value }; schedWarn(root, obj); onChange?.(); }
    const k = e.target.dataset.k;
    if (k && e.target.tagName === 'SELECT') { obj[k] = e.target.value; onChange?.(); }
  });
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-seg],[data-multi]');
    if (!b) return;
    if (b.dataset.seg) {
      const k = b.dataset.seg;
      obj[k] = k === 'mealsPerDay' ? +b.dataset.v : b.dataset.v;
      root.querySelectorAll(`[data-seg="${k}"]`).forEach(x => x.classList.toggle('on', x === b));
    } else {
      const k = b.dataset.multi, v = b.dataset.v;
      const arr = new Set(obj[k] || []);
      if (k === 'liked' || k === 'disliked') {
        const other = k === 'liked' ? 'disliked' : 'liked';
        if (!arr.has(v) && (obj[other] || []).includes(v)) {
          obj[other] = obj[other].filter(x => x !== v);
          root.querySelector(`[data-multi="${other}"][data-v="${v}"]`)?.classList.remove('on');
        }
      }
      arr.has(v) ? arr.delete(v) : arr.add(v);
      obj[k] = [...arr];
      b.classList.toggle('on', arr.has(v));
    }
    onChange?.();
  });
  schedWarn(root, obj);
}

function schedWarn(root, obj) {
  const el = root.querySelector('[data-sched-warn]');
  if (!el) return;
  const s = obj.schedule || {};
  const warn = [];
  DAYS.forEach((d, i) => { const n = DAYS[(i + 1) % 7]; if (s[d] === 'muscu' && s[n] === 'muscu') warn.push(`${DAY_NAMES[i]} et ${DAY_NAMES[(i + 1) % 7].toLowerCase()}`); });
  const m = DAYS.filter(d => s[d] === 'muscu').length, n = DAYS.filter(d => s[d] === 'natation').length;
  let html = `<p class="small" style="margin-top:10px">Cette semaine : <b>${m}</b> musculation · <b>${n}</b> natation · <b>${7 - m - n}</b> récupération/activité légère.</p>`;
  if (warn.length) html += `<div class="card note">⚠️ Musculation deux jours de suite (${warn.join(', ')}). Pour un démarrage, laisse plutôt un jour de récupération entre deux séances.</div>`;
  el.innerHTML = html;
}

export function validateProfile(p, keys) {
  if (keys.includes('identite') && !String(p.name || '').trim()) return 'Indique un prénom ou un pseudo.';
  if (keys.includes('identite') && p.age && (p.age < 14 || p.age > 100)) return 'Âge à vérifier.';
  if (keys.includes('corps')) {
    if (!p.height || p.height < 120 || p.height > 230) return 'Indique ta taille en centimètres (ex. 171).';
    if (!p.weight || p.weight < 30 || p.weight > 300) return 'Indique ton poids en kg.';
  }
  return null;
}
export function showErr(msg) { toast('⚠️ ' + msg, 2600); }
