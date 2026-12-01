// Petits utilitaires d'interface, dates et graphiques SVG.
import { DAYS } from './training.js';

export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

// --------------------------------------------------------------- dates
export function iso(d) {
  const z = n => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`;
}
export const today = () => iso(new Date());
export function parse(isoStr) { const [y, m, d] = isoStr.split('-').map(Number); return new Date(y, m - 1, d, 12); }
export function addDays(isoStr, n) { const d = parse(isoStr); d.setDate(d.getDate() + n); return iso(d); }
export function mondayOf(isoStr) { const d = parse(isoStr); const wd = (d.getDay() + 6) % 7; d.setDate(d.getDate() - wd); return iso(d); }
export function dayIndex(isoStr) { return (parse(isoStr).getDay() + 6) % 7; }
export function dayKey(isoStr) { return DAYS[dayIndex(isoStr)]; }
export function fmtDate(isoStr, opts = { weekday: 'long', day: 'numeric', month: 'long' }) {
  const s = parse(isoStr).toLocaleDateString('fr-FR', opts);
  return s.charAt(0).toUpperCase() + s.slice(1);
}
export function daysBetween(a, b) { return Math.round((parse(b) - parse(a)) / 86400000); }

// ------------------------------------------------------------- feedback
let toastT;
export function toast(msg, ms = 2200) {
  document.querySelector('.toast')?.remove();
  const t = document.createElement('div');
  t.className = 'toast'; t.textContent = msg;
  document.body.appendChild(t);
  clearTimeout(toastT); toastT = setTimeout(() => t.remove(), ms);
}

export function sheet(html, onMount) {
  closeSheet();
  const bg = document.createElement('div'); bg.className = 'sheet-bg';
  const sh = document.createElement('div'); sh.className = 'sheet'; sh.setAttribute('role', 'dialog');
  sh.innerHTML = '<div class="grab"></div>' + html;
  bg.onclick = closeSheet;
  document.body.append(bg, sh);
  document.body.style.overflow = 'hidden';
  onMount?.(sh);
  return sh;
}
export function closeSheet() {
  document.querySelectorAll('.sheet, .sheet-bg').forEach(e => e.remove());
  document.body.style.overflow = '';
}

export function confirmSheet(title, text, okLabel = 'Confirmer', danger = false) {
  return new Promise(res => {
    sheet(`<h2>${esc(title)}</h2><p class="muted">${esc(text)}</p>
      <div class="stack" style="margin-top:16px"><button class="btn block ${danger ? 'danger' : ''}" data-ok>${esc(okLabel)}</button>
      <button class="btn block ghost" data-no>Annuler</button></div>`, sh => {
      sh.querySelector('[data-ok]').onclick = () => { closeSheet(); res(true); };
      sh.querySelector('[data-no]').onclick = () => { closeSheet(); res(false); };
    });
  });
}

// ---------------------------------------------------------- composants
export function bar(pct, cls = '') {
  return `<div class="bar ${cls}"><i style="width:${Math.max(0, Math.min(100, pct))}%"></i></div>`;
}
export function ring(pct, label, color = 'var(--accent)', track = 'var(--card2)') {
  const r = 32, c = 2 * Math.PI * r, v = Math.max(0, Math.min(1, pct));
  return `<div class="ring"><svg width="76" height="76" viewBox="0 0 76 76">
    <circle cx="38" cy="38" r="${r}" fill="none" stroke="${track}" stroke-width="8"/>
    <circle cx="38" cy="38" r="${r}" fill="none" stroke="${color}" stroke-width="8" stroke-linecap="round"
      stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - v)}" style="transition:stroke-dashoffset .6s"/></svg>
    <div class="c">${label}</div></div>`;
}

// -------------------------------------------------------------- graphiques
// Série unique : le titre de la carte nomme la série (pas de légende).
// Toucher une barre / un point affiche la valeur sous le graphique.
let chartId = 0;
function niceMax(v) {
  if (v <= 0) return 1;
  const p = Math.pow(10, Math.floor(Math.log10(v)));
  const n = v / p;
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 2.5 ? 2.5 : n <= 5 ? 5 : 10) * p;
}

export function barChart({ values, labels, unit = '', color = 'var(--chart)', height = 150, fmt = v => v, goal = null, max: fixedMax = null }) {
  if (!values.length || values.every(v => !v)) return `<div class="empty">Pas encore de données sur cette période.</div>`;
  const id = 'c' + (++chartId);
  const W = 320, H = height, pl = 30, pb = 20, pt = 8;
  const max = fixedMax || niceMax(Math.max(...values, goal || 0));
  const n = values.length, slot = (W - pl) / n, bw = Math.max(4, Math.min(26, slot - 2));
  const y = v => pt + (H - pt - pb) * (1 - v / max);
  let g = '';
  for (let i = 0; i <= 2; i++) { const v = max * i / 2; g += `<line class="gridl" x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${pl - 5}" y="${y(v) + 3.5}" text-anchor="end">${fmt(v)}</text>`; }
  if (goal) g += `<line x1="${pl}" x2="${W}" y1="${y(goal)}" y2="${y(goal)}" stroke="var(--text3)" stroke-dasharray="4 4" stroke-width="1"/>`;
  const every = Math.ceil(n / 7);
  values.forEach((v, i) => {
    const x = pl + slot * i + (slot - bw) / 2, top = y(v), h = Math.max(0, H - pb - top);
    const r = Math.min(4, bw / 2, h);
    if (v > 0) g += `<path d="M${x},${H - pb} V${top + r} q0,-${r} ${r},-${r} H${x + bw - r} q${r},0 ${r},${r} V${H - pb} Z" fill="${color}"/>`;
    g += `<rect class="hit" data-i="${i}" x="${pl + slot * i}" y="${pt}" width="${slot}" height="${H - pt}"/>`;
    if ((i % every === 0 && n - 1 - i >= every / 2) || i === n - 1) g += `<text class="axis" x="${x + bw / 2}" y="${H - 5}" text-anchor="middle">${esc(labels[i])}</text>`;
  });
  setTimeout(() => wireTip(id, values, labels, fmt, unit));
  return `<div class="chart" id="${id}"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg><div class="tip">Touchez une barre pour voir la valeur.</div></div>`;
}

export function lineChart({ values, labels, unit = '', color = 'var(--chart)', height = 150, fmt = v => v, min0 = true }) {
  const pts = values.map((v, i) => [i, v]).filter(([, v]) => v != null && !isNaN(v));
  if (pts.length < 2) return `<div class="empty">Il faut au moins deux mesures pour tracer une courbe.</div>`;
  const id = 'c' + (++chartId);
  const W = 320, H = height, pl = 34, pb = 20, pt = 10, pr = 6;
  const vs = pts.map(p => p[1]);
  let lo = min0 ? 0 : Math.min(...vs), hi = Math.max(...vs);
  if (!min0) { const pad = (hi - lo) * 0.2 || 1; lo = Math.floor(lo - pad); hi = hi + pad; }
  hi = min0 ? niceMax(hi) : hi;
  const n = values.length;
  const x = i => pl + (W - pl - pr) * (n === 1 ? 0.5 : i / (n - 1));
  const y = v => pt + (H - pt - pb) * (1 - (v - lo) / (hi - lo || 1));
  let g = '';
  for (let i = 0; i <= 2; i++) { const v = lo + (hi - lo) * i / 2; g += `<line class="gridl" x1="${pl}" x2="${W}" y1="${y(v)}" y2="${y(v)}"/><text class="axis" x="${pl - 5}" y="${y(v) + 3.5}" text-anchor="end">${fmt(Math.round(v * 10) / 10)}</text>`; }
  const d = pts.map(([i, v], k) => `${k ? 'L' : 'M'}${x(i).toFixed(1)},${y(v).toFixed(1)}`).join(' ');
  g += `<path d="${d}" fill="none" stroke="${color}" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"/>`;
  pts.forEach(([i, v]) => { g += `<circle cx="${x(i)}" cy="${y(v)}" r="4" fill="${color}" stroke="var(--card)" stroke-width="2"/>`; });
  const every = Math.ceil(n / 6);
  labels.forEach((l, i) => { if ((i % every === 0 && n - 1 - i >= every / 2) || i === n - 1) g += `<text class="axis" x="${x(i)}" y="${H - 5}" text-anchor="middle">${esc(l)}</text>`; });
  const slot = (W - pl - pr) / Math.max(1, n - 1);
  values.forEach((v, i) => { g += `<rect class="hit" data-i="${i}" x="${x(i) - slot / 2}" y="${pt}" width="${slot}" height="${H - pt}"/>`; });
  setTimeout(() => wireTip(id, values, labels, fmt, unit));
  return `<div class="chart" id="${id}"><svg viewBox="0 0 ${W} ${H}" role="img">${g}</svg><div class="tip">Touchez le graphique pour voir les valeurs.</div></div>`;
}

function wireTip(id, values, labels, fmt, unit) {
  const el = document.getElementById(id);
  if (!el) return;
  const tip = el.querySelector('.tip');
  el.querySelectorAll('rect.hit').forEach(r => {
    const show = () => {
      const i = +r.dataset.i, v = values[i];
      tip.innerHTML = `<b>${esc(labels[i])}</b> · ${v == null ? 'aucune donnée' : esc(fmt(v)) + (unit ? ' ' + esc(unit) : '')}`;
    };
    r.addEventListener('click', show); r.addEventListener('mouseenter', show);
  });
}
