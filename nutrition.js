// Génération des menus, remplacements d'aliments et liste de courses.
import { FOODS, MEALS, SHOP_CATS } from './foods.js';

// ---------------------------------------------------------- utilitaires
function hash(str) {
  let h = 1779033703 ^ str.length;
  for (let i = 0; i < str.length; i++) { h = Math.imul(h ^ str.charCodeAt(i), 3432918353); h = (h << 13) | (h >>> 19); }
  return h >>> 0;
}
function rng(seed) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
function weightedPick(list, weights, r) {
  const tot = weights.reduce((a, b) => a + b, 0);
  let x = r() * tot;
  for (let i = 0; i < list.length; i++) { x -= weights[i]; if (x <= 0) return i; }
  return list.length - 1;
}

// ------------------------------------------------------- règles du profil
const DIET_EXCLUDE = {
  omnivore: [], sans_porc: ['porc'], pescetarien: ['viande', 'porc'],
  vegetarien: ['viande', 'porc', 'poisson', 'crustace'],
  vegetalien: ['viande', 'porc', 'poisson', 'crustace', 'oeuf', 'laitier'],
};

export function isAllowed(foodId, p) {
  const f = FOODS[foodId];
  if (!f) return false;
  const excl = DIET_EXCLUDE[p.diet || 'omnivore'] || [];
  if ((f.t || []).some(t => excl.includes(t))) return false;
  if ((f.al || []).some(a => (p.allergies || []).includes(a))) return false;
  if ((p.disliked || []).includes(foodId)) return false;
  return true;
}
function inSeason(foodId, month) {
  const m = FOODS[foodId].m;
  return !m || m.includes(month);
}

export function alternatives(foodId, p, month) {
  const g = FOODS[foodId].g;
  if (g === 'autre') return [];
  return Object.keys(FOODS).filter(id => id !== foodId && FOODS[id].g === g && isAllowed(id, p) && inSeason(id, month));
}

// ------------------------------------------- repères énergétiques (approx.)
const LIFESTYLE = { sedentaire: 1.2, leger: 1.375, actif: 1.55 };
export function estimateNeeds(p) {
  const w = +p.weight, h = +p.height, a = +p.age || 35;
  if (!w || !h) return null;
  const base = 10 * w + 6.25 * h - 5 * a;
  const bmr = p.sex === 'homme' ? base + 5 : p.sex === 'femme' ? base - 161 : base - 78;
  const sessions = Object.values(p.schedule || {}).filter(t => t === 'muscu' || t === 'natation').length;
  const factor = Math.min(1.6, (LIFESTYLE[p.lifestyle] || 1.2) + sessions * 0.035);
  const tdee = bmr * factor;
  let target = p.foodGoal === 'progressif' ? tdee * 0.9 : tdee;
  target = Math.max(target, bmr * 1.1); // jamais de restriction forte
  return { bmr: Math.round(bmr), tdee: Math.round(tdee), target: Math.round(target / 50) * 50 };
}
export function portionFactor(p) {
  const n = estimateNeeds(p);
  if (!n) return 1;
  const meals = +p.mealsPerDay || 3;
  const ref = meals >= 4 ? 2100 : 1900; // apport moyen des menus de base
  return Math.min(1.35, Math.max(0.85, n.target / ref));
}
const SCALED = ['proteine', 'feculent', 'laitier'];

export function qty(foodId, portions, factor) {
  const f = FOODS[foodId];
  let q = f.eq * portions * (SCALED.includes(f.g) ? factor : 1);
  if (f.u === 'pc') {
    q = foodId === 'oeufs' ? Math.max(1, Math.round(q)) : Math.max(0.5, Math.round(q * 2) / 2);
  } else {
    q = q >= 100 ? Math.round(q / 10) * 10 : Math.round(q / 5) * 5;
  }
  return f.eq === 0 ? 0 : q;
}

export function fmtQty(foodId, q) {
  const f = FOODS[foodId];
  if (f.eq === 0) return 'selon goût';
  if (f.u === 'pc') return (q === 0.5 ? '½' : String(q).replace('.5', ' ½')) + (foodId === 'oeufs' ? (q > 1 ? ' œufs' : ' œuf') : '');
  if (f.u === 'ml') return q >= 1000 ? (q / 1000).toFixed(1).replace('.', ',') + ' L' : (q === 10 ? '1 c. à soupe' : q === 5 ? '1 c. à café' : q + ' ml');
  return q >= 1000 ? (q / 1000).toFixed(1).replace('.', ',') + ' kg' : q + ' g';
}

// ----------------------------------------------------- résolution des repas
// Adapte un modèle de repas au profil : remplace les aliments exclus ou hors saison.
function resolveTemplate(tpl, p, month, r) {
  const items = [];
  let changedCore = false;
  for (const [fid, portions] of tpl.items) {
    let id = fid;
    if (!isAllowed(id, p) || !inSeason(id, month)) {
      const alts = alternatives(id, p, month);
      if (!alts.length) {
        if (FOODS[fid].g === 'proteine' || FOODS[fid].g === 'feculent') return null;
        continue;
      }
      const liked = alts.filter(a => (p.liked || []).includes(a));
      const pool = liked.length ? liked : alts;
      id = pool[Math.floor(r() * pool.length)];
      if (['proteine', 'feculent'].includes(FOODS[fid].g)) changedCore = true;
    }
    items.push({ f: id, portions, orig: fid });
  }
  return { tpl, items, changedCore };
}

const TIME_LIMIT = { rapide: 15, moyen: 30, long: 90 };
const BUDGET_MAX = { serre: 2, moyen: 3, confort: 3 };

function pool(type, p, month, r) {
  let list = MEALS.filter(m => m.type === type).map(m => resolveTemplate(m, p, month, r)).filter(Boolean);
  const tl = TIME_LIMIT[p.cookTime || 'moyen'];
  const bm = BUDGET_MAX[p.budget || 'moyen'];
  const strict = list.filter(m => m.tpl.time <= tl && m.tpl.$ <= bm);
  if (strict.length >= (type === 'plat' ? 6 : 3)) list = strict;
  else {
    const loose = list.filter(m => m.tpl.time <= tl + 15);
    if (loose.length >= (type === 'plat' ? 5 : 2)) list = loose;
  }
  return list;
}

function weightOf(m, p) {
  const liked = m.items.filter(i => (p.liked || []).includes(i.f)).length;
  let w = 1 + liked * 1.5;
  if (p.budget === 'serre' && m.tpl.$ === 1) w *= 1.5;
  return w;
}

export const SLOT_LABELS = { pdj: 'Petit-déjeuner', col1: 'Collation du matin', dej: 'Déjeuner', col2: 'Collation', din: 'Dîner' };
export function slotsFor(p) {
  const n = +p.mealsPerDay || 3;
  if (n >= 5) return ['pdj', 'col1', 'dej', 'col2', 'din'];
  if (n === 4) return ['pdj', 'dej', 'col2', 'din'];
  return ['pdj', 'dej', 'din'];
}

function buildMeal(resolved, slot, p, factor, month, ov, key, r) {
  let items = resolved.items.map(i => ({ ...i }));
  // dessert
  if (slot === 'dej' || slot === 'din') {
    const grp = slot === 'dej' ? 'fruit' : 'laitier';
    const opts = Object.keys(FOODS).filter(id => {
      const f = FOODS[id];
      return f.g === grp && isAllowed(id, p) && inSeason(id, month) &&
        (f.u === 'pc' || ['fromage_blanc', 'skyr', 'fruits_rouges'].includes(id)) && id !== 'avocat';
    });
    if (opts.length && !items.some(i => FOODS[i.f].g === grp)) {
      items.push({ f: opts[Math.floor(r() * opts.length)], portions: 1, dessert: true });
    }
  }
  // remplacements choisis par l'utilisateur
  let swapped = resolved.changedCore;
  items.forEach((it, idx) => {
    const s = ov.swap?.[`${key}|${idx}`];
    if (s && FOODS[s] && FOODS[s].g === FOODS[it.f].g && isAllowed(s, p)) {
      if (['proteine', 'feculent'].includes(FOODS[it.f].g)) swapped = true;
      it.f = s;
    }
    it.q = qty(it.f, it.portions, factor);
  });

  const tpl = resolved.tpl;
  let name = tpl.name;
  if (swapped && tpl.type === 'plat') {
    const pick = g => items.find(i => FOODS[i.f].g === g && !i.dessert);
    const clean = id => FOODS[id].n.replace(/\s*\(.*?\)/g, '');
    const parts = [pick('proteine'), pick('feculent'), pick('legume')].filter(Boolean).map(i => clean(i.f));
    const low = parts.map((x, k) => (k ? x.toLowerCase() : x));
    name = low.length > 1 ? low.slice(0, -1).join(', ') + ' & ' + low.at(-1) : name;
  }
  let steps;
  if (tpl.type === 'plat') {
    steps = [];
    for (const g of ['proteine', 'feculent', 'legume']) {
      for (const i of items.filter(i => FOODS[i.f].g === g && !i.dessert)) {
        const c = FOODS[i.f].cook; if (c && !steps.includes(c)) steps.push(c);
      }
    }
    const mg = items.find(i => FOODS[i.f].g === 'mg');
    steps.push('Dresse l’assiette : la moitié en légumes, un quart en protéines, un quart en féculents' + (mg ? `, avec ${fmtQty(mg.f, mg.q)} de ${FOODS[mg.f].n.toLowerCase()}.` : '.'));
    if (tpl.tip && !swapped) steps.push('Astuce : ' + tpl.tip);
  } else {
    steps = swapped ? items.map(i => FOODS[i.f].cook).filter(Boolean) : (tpl.steps || []);
  }
  let kcal = 0, prot = 0;
  for (const i of items) {
    const f = FOODS[i.f];
    const mult = f.u === 'pc' ? i.q : i.q / 100;
    kcal += f.k * mult; prot += f.p * mult;
  }
  return { slot, label: SLOT_LABELS[slot], key, tplId: tpl.id, name, time: tpl.time, items, steps, kcal: Math.round(kcal / 10) * 10, prot: Math.round(prot) };
}

// Construit le menu d'une semaine (lundi en ISO 'YYYY-MM-DD').
export function generateWeek(p, mondayISO, ov = {}, userId = '') {
  const month = new Date(mondayISO + 'T12:00:00').getMonth() + 1;
  const seed = hash(userId + mondayISO + ':' + (ov.seed || 0));
  const r = rng(seed);
  const factor = portionFactor(p);
  const pools = { pdj: pool('pdj', p, month, r), plat: pool('plat', p, month, r), colla: pool('colla', p, month, r) };
  const bags = {};
  const draw = (type) => {
    const list = pools[type];
    if (!list.length) return null;
    if (!bags[type] || !bags[type].length) bags[type] = [...list];
    const bag = bags[type];
    const i = weightedPick(bag, bag.map(m => weightOf(m, p)), r);
    return bag.splice(i, 1)[0];
  };
  const slots = slotsFor(p);
  const days = [];
  for (let d = 0; d < 7; d++) {
    const date = new Date(mondayISO + 'T12:00:00'); date.setDate(date.getDate() + d);
    const iso = date.toISOString().slice(0, 10);
    const meals = [];
    for (const slot of slots) {
      const type = slot === 'pdj' ? 'pdj' : slot.startsWith('col') ? 'colla' : 'plat';
      let resolved = draw(type);
      const key = `${d}|${slot}`;
      const forced = ov.meal?.[key];
      if (forced) {
        const f = pools[type].find(m => m.tpl.id === forced);
        if (f) resolved = f;
      }
      if (!resolved) continue;
      meals.push(buildMeal(resolved, slot, p, factor, month, ov, key, r));
    }
    days.push({ iso, meals, kcal: meals.reduce((a, m) => a + m.kcal, 0) });
  }
  return { monday: mondayISO, days, factor, pools };
}

// Liste des modèles possibles pour remplacer un repas entier.
export function mealChoices(week, slot) {
  const type = slot === 'pdj' ? 'pdj' : slot.startsWith('col') ? 'colla' : 'plat';
  return week.pools[type].map(m => ({ id: m.tpl.id, name: m.tpl.name, time: m.tpl.time }));
}

// ------------------------------------------------------- liste de courses
export function shoppingList(week, fromDay = 0) {
  const agg = {};
  week.days.slice(fromDay).forEach(day => day.meals.forEach(m => m.items.forEach(i => {
    agg[i.f] = (agg[i.f] || 0) + i.q;
  })));
  const cats = {};
  for (const [fid, q] of Object.entries(agg)) {
    const f = FOODS[fid];
    let c = f.c;
    if (f.g === 'proteine' && f.c === 'viandes') c = 'viandes';
    (cats[c] ||= []).push({ f: fid, name: f.n, q, label: shopLabel(fid, q) });
  }
  return Object.keys(SHOP_CATS).filter(c => cats[c]).map(c => ({
    cat: c, label: SHOP_CATS[c], items: cats[c].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
  }));
}
function shopLabel(fid, q) {
  const f = FOODS[fid];
  if (f.eq === 0) return 'au choix';
  if (f.u === 'pc') { const n = Math.ceil(q); return fid === 'oeufs' ? `${n} œufs` : `× ${n}`; }
  if (f.u === 'ml') return q >= 1000 ? `≈ ${(Math.ceil(q / 250) * 250 / 1000).toString().replace('.', ',')} L` : `${Math.ceil(q / 10) * 10} ml`;
  return q >= 1000 ? `≈ ${(Math.ceil(q / 100) / 10).toString().replace('.', ',')} kg` : `≈ ${Math.ceil(q / 10) * 10} g`;
}
