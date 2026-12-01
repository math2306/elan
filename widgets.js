// Widgets de saisie rapide du journal quotidien (eau, sommeil, énergie, activité).
import { S, getLog, updateLog } from './store.js';
import { esc, ring, fmtDate, sheet, today } from './ui.js';

const ENERGY = ['😩', '😕', '🙂', '😊', '🤩'];

export function waterCard(day) {
  const l = getLog(day), goal = S.profile?.waterGoal || 2000, w = l.water || 0;
  return `<div class="card" data-water="${day}"><div class="row">
    ${ring(w / goal, `${(w / 1000).toLocaleString('fr-FR', { maximumFractionDigits: 2 })} L`, 'var(--swim)')}
    <div class="grow" style="flex:1"><div class="label">💧 Hydratation</div>
      <div class="small muted">Objectif ${(goal / 1000).toString().replace('.', ',')} L · ${Math.round(w / 250)} verre${w >= 500 ? 's' : ''}</div>
      <div class="row" style="margin-top:8px"><button class="btn sm ghost" data-w="-250" aria-label="Retirer un verre">−</button>
      <button class="btn sm" data-w="250" style="flex:1">+ 1 verre (25 cl)</button></div></div></div></div>`;
}

export function habitsCard(day) {
  const l = getLog(day);
  return `<div class="card" data-habits="${day}">
    <div class="row between"><div class="label">😴 Sommeil (nuit dernière)</div><div class="xs">${l.sleep ? '' : 'à renseigner'}</div></div>
    <div class="row between" style="margin:6px 0 12px;flex-wrap:wrap;gap:10px"><div class="stepper"><button class="icon-btn" data-sl="-0.5">−</button>
      <div class="val">${l.sleep ? String(l.sleep).replace('.', ',') + ' h' : '— h'}</div><button class="icon-btn" data-sl="0.5">+</button></div>
      <div class="chips" style="gap:6px" title="Qualité du sommeil">${[1, 2, 3].map(q => `<button class="chip ${l.sleepQ === q ? 'on' : ''}" data-sq="${q}" style="padding:6px 10px" aria-label="Qualité ${q}/3">${['😫', '😐', '😴'][q - 1]}</button>`).join('')}</div></div>
    <div class="label">⚡ Énergie du jour</div>
    <div class="chips" style="margin:6px 0 12px">${ENERGY.map((e, i) => `<button class="chip ${l.energy === i + 1 ? 'on' : ''}" data-en="${i + 1}" style="font-size:22px;padding:6px 12px">${e}</button>`).join('')}</div>
    <div class="label">🚶 Activité quotidienne (marche, vélo, ménage…)</div>
    <div class="stepper" style="margin-top:6px"><button class="icon-btn" data-ac="-10">−</button>
      <div class="val">${l.activity || 0}<small class="xs"> min</small></div><button class="icon-btn" data-ac="10">+</button>
      <input class="input" style="margin-left:auto;max-width:130px;min-height:44px" type="number" inputmode="numeric" placeholder="pas" data-steps value="${esc(l.steps || '')}"></div>
  </div>`;
}

// Gère les clics sur les widgets (délégation sur le conteneur).
export function wireWidgets(root, rerender) {
  root.addEventListener('click', e => {
    const wb = e.target.closest('[data-w]');
    if (wb) {
      const day = wb.closest('[data-water]').dataset.water;
      updateLog(day, { water: Math.max(0, (getLog(day).water || 0) + +wb.dataset.w) });
      return rerender();
    }
    const card = e.target.closest('[data-habits]');
    if (!card) return;
    const day = card.dataset.habits, l = getLog(day);
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.sl) updateLog(day, { sleep: Math.max(0, Math.min(14, (l.sleep || 7) + (l.sleep ? +b.dataset.sl : 0))) });
    else if (b.dataset.sq) updateLog(day, { sleepQ: +b.dataset.sq });
    else if (b.dataset.en) updateLog(day, { energy: +b.dataset.en });
    else if (b.dataset.ac) updateLog(day, { activity: Math.max(0, (l.activity || 0) + +b.dataset.ac) });
    else return;
    rerender();
  });
  root.addEventListener('change', e => {
    if (e.target.matches('[data-steps]')) {
      const day = e.target.closest('[data-habits]').dataset.habits;
      updateLog(day, { steps: e.target.value ? +e.target.value : null });
    }
  });
}

// Feuille d'édition d'une journée passée.
export function editDaySheet(day, onClose) {
  const render = sh => {
    sh.innerHTML = `<div class="grab"></div><h2>${esc(fmtDate(day))}</h2>${waterCard(day)}${habitsCard(day)}
      <label class="field"><span>Note du jour (facultatif)</span><textarea class="input" data-note maxlength="500">${esc(getLog(day).note || '')}</textarea></label>
      <button class="btn block" data-close>Terminé</button>`;
    sh.querySelector('[data-close]').onclick = () => { document.querySelectorAll('.sheet,.sheet-bg').forEach(x => x.remove()); document.body.style.overflow = ''; onClose?.(); };
    sh.querySelector('[data-note]').onchange = e => updateLog(day, { note: e.target.value });
  };
  sheet('', sh => { render(sh); wireWidgets(sh, () => render(sh)); });
}

export const isToday = d => d === today();
