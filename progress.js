// Onglet Progression : graphiques dans le temps et journal.
import { S, getLog, updateLog } from './store.js';
import { EXERCISES } from './training.js';
import { weekStats, workoutVolume, regularity, streakWeeks } from './stats.js';
import { esc, today, addDays, mondayOf, fmtDate, barChart, lineChart, parse, toast } from './ui.js';
import { editDaySheet } from './widgets.js';

let range = 4, exSel = null;
const short = d => parse(d).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace('.', '');

export function renderProgress(el) {
  const t = today();
  const days = range * 7;
  const from = addDays(t, -days + 1);
  const weekly = range > 4;

  // séries temporelles quotidiennes ou hebdomadaires
  const buckets = [];
  if (weekly) for (let m = mondayOf(from); m <= t; m = addDays(m, 7)) buckets.push({ start: m, end: addDays(m, 6), label: short(m) });
  else for (let d = from; d <= t; d = addDays(d, 1)) buckets.push({ start: d, end: d, label: short(d) });
  const avg = (fn) => buckets.map(b => {
    const v = []; for (let d = b.start; d <= b.end && d <= t; d = addDays(d, 1)) { const x = fn(getLog(d)); if (x != null && x !== 0) v.push(x); }
    return v.length ? Math.round(v.reduce((a, c) => a + c, 0) / v.length * 10) / 10 : null;
  });
  const sleep = avg(l => l.sleep || null);
  const water = avg(l => l.water ? l.water / 1000 : null);
  const energy = avg(l => l.energy || null);
  const activity = avg(l => l.activity || null);

  // séances par semaine & régularité
  const wk = [];
  for (let m = mondayOf(from); m <= t; m = addDays(m, 7)) { const s = weekStats(m); wk.push({ m, s, reg: regularity(s) }); }

  const ws = S.workouts.filter(w => w.day >= from);
  const muscu = ws.filter(w => w.kind === 'muscu');
  const swims = ws.filter(w => w.kind === 'natation');
  const totalSets = muscu.reduce((a, w) => a + workoutVolume(w).sets, 0);
  const totalDist = swims.reduce((a, w) => a + (+w.data.distance || 0), 0);

  // exercices pratiqués
  const exIds = [...new Set(S.workouts.filter(w => w.kind === 'muscu').flatMap(w => (w.data.exercises || []).filter(e => e.sets?.some(s => s.done)).map(e => e.id)))];
  if (!exSel || !exIds.includes(exSel)) exSel = exIds[0];
  let exChart = '<div class="empty">Termine une séance de musculation pour voir ta progression par exercice.</div>';
  if (exSel) {
    const pts = S.workouts.filter(w => w.kind === 'muscu').map(w => {
      const e = w.data.exercises?.find(x => x.id === exSel);
      const done = e?.sets?.filter(s => s.done) || [];
      if (!done.length) return null;
      const isW = EXERCISES[exSel]?.type === 'charge';
      return { day: w.day, v: isW ? Math.max(...done.map(s => +s.w || 0)) : Math.max(...done.map(s => +s.r || 0)) };
    }).filter(Boolean).slice(-20);
    const unit = EXERCISES[exSel]?.type === 'charge' ? 'kg' : EXERCISES[exSel]?.type === 'temps' ? 's' : 'rép.';
    exChart = lineChart({ values: pts.map(p => p.v), labels: pts.map(p => short(p.day)), unit, min0: false });
  }

  const measures = [];
  for (let d = addDays(t, -365); d <= t; d = addDays(d, 1)) { const l = getLog(d); if (l.weight || l.waist) measures.push({ d, ...l }); }

  el.innerHTML = `<div class="view">
    <div class="head"><div><div class="sub">Tes progrès dans le temps</div><h1>Progression</h1></div></div>
    <div class="seg" style="margin-bottom:14px">${[[4, '4 semaines'], [12, '3 mois'], [26, '6 mois']].map(([v, l]) => `<button class="${range === v ? 'on' : ''}" data-range="${v}">${l}</button>`).join('')}</div>

    <div class="grid2">
      <div class="card"><div class="label">Séances</div><div class="kpi">${muscu.length + swims.length}</div><div class="xs">${muscu.length} muscu · ${swims.length} natation</div></div>
      <div class="card"><div class="label">Semaines actives</div><div class="kpi">${streakWeeks()}<small> d’affilée</small></div><div class="xs">au moins une séance</div></div>
      <div class="card"><div class="label">Séries validées</div><div class="kpi">${totalSets}</div><div class="xs">en musculation</div></div>
      <div class="card"><div class="label">Distance nagée</div><div class="kpi">${totalDist >= 1000 ? (totalDist / 1000).toFixed(1).replace('.', ',') + '<small> km</small>' : totalDist + '<small> m</small>'}</div><div class="xs">sur la période</div></div>
    </div>

    <div class="section-title">Régularité</div>
    <div class="card"><h3>Score de régularité hebdomadaire</h3>${barChart({ values: wk.map(w => w.reg), labels: wk.map(w => short(w.m)), unit: '%', fmt: v => Math.round(v), max: 100 })}
      <p class="xs">Moyenne de 4 habitudes : séances prévues, hydratation, sommeil et repas suivis.</p></div>
    <div class="card"><h3>Séances par semaine</h3>${barChart({ values: wk.map(w => w.s.muscu + w.s.natation), labels: wk.map(w => short(w.m)), unit: 'séance(s)', goal: wk.at(-1)?.s.targetMuscu + wk.at(-1)?.s.targetSwim })}</div>

    <div class="section-title">Musculation</div>
    <div class="card"><div class="row between" style="margin-bottom:8px"><h3 style="margin:0">Progression par exercice</h3></div>
      ${exIds.length ? `<select class="input" data-ex style="margin-bottom:10px">${exIds.map(id => `<option value="${id}" ${id === exSel ? 'selected' : ''}>${esc(EXERCISES[id]?.name || id)}</option>`).join('')}</select>` : ''}
      ${exChart}</div>
    <div class="card"><h3>Séries réalisées par semaine</h3>${barChart({ values: wk.map(w => w.s.sets), labels: wk.map(w => short(w.m)), unit: 'séries' })}</div>

    <div class="section-title">Natation</div>
    <div class="card"><h3>Distance par séance</h3>${barChart({ values: swims.map(w => +w.data.distance || 0), labels: swims.map(w => short(w.day)), unit: 'm', color: 'var(--chart2)' })}</div>

    <div class="section-title">Habitudes ${weekly ? '(moyennes hebdomadaires)' : ''}</div>
    <div class="card"><h3>😴 Sommeil</h3>${lineChart({ values: sleep, labels: buckets.map(b => b.label), unit: 'h', min0: false })}</div>
    <div class="card"><h3>💧 Hydratation</h3>${barChart({ values: water.map(v => v || 0), labels: buckets.map(b => b.label), unit: 'L', color: 'var(--chart2)', goal: (S.profile.waterGoal || 2000) / 1000, fmt: v => String(Math.round(v * 10) / 10).replace('.', ',') })}</div>
    <div class="card"><h3>⚡ Énergie (1 à 5)</h3>${lineChart({ values: energy, labels: buckets.map(b => b.label), min0: false })}</div>
    <div class="card"><h3>🚶 Activité quotidienne</h3>${barChart({ values: activity.map(v => v || 0), labels: buckets.map(b => b.label), unit: 'min' })}</div>
    <div class="card"><h3>🥗 Repas du menu suivis</h3>${barChart({ values: wk.map(w => w.s.mealsPlanned ? Math.round(w.s.mealsDone / w.s.mealsPlanned * 100) : 0), labels: wk.map(w => short(w.m)), unit: '%', max: 100 })}</div>

    <div class="section-title">Journal</div>
    <div class="card tight">${[0, 1, 2, 3, 4, 5, 6].map(i => {
      const d = addDays(t, -i), l = getLog(d);
      const bits = [l.water ? `💧 ${(l.water / 1000).toString().replace('.', ',')} L` : '', l.sleep ? `😴 ${String(l.sleep).replace('.', ',')} h` : '', l.energy ? '⚡ ' + l.energy + '/5' : '', l.activity ? `🚶 ${l.activity} min` : ''].filter(Boolean);
      return `<div class="list-row" data-edit="${d}" style="cursor:pointer"><div class="grow"><b>${i === 0 ? 'Aujourd’hui' : i === 1 ? 'Hier' : fmtDate(d, { weekday: 'long', day: 'numeric' })}</b>
        <div class="xs">${bits.join(' · ') || 'Rien de renseigné'}</div></div><span class="muted">✏️</span></div>`;
    }).join('')}</div>

    <div class="section-title">Mesures (facultatif)</div>
    <details class="card"><summary style="cursor:pointer;font-weight:600">Poids et tour de taille</summary>
      <p class="xs" style="margin-top:8px">Un indicateur parmi d’autres, qui varie naturellement d’un jour à l’autre. Le tour de taille, l’énergie et les performances reflètent souvent mieux les progrès. Une mesure par semaine suffit.</p>
      <div class="grid2"><label class="field"><span>Poids (kg)</span><input class="input" type="number" inputmode="decimal" step="0.1" data-mw></label>
      <label class="field"><span>Tour de taille (cm)</span><input class="input" type="number" inputmode="decimal" step="0.5" data-mt></label></div>
      <button class="btn block ghost" data-msave>Enregistrer la mesure du jour</button>
      ${measures.some(m => m.waist) ? '<h3 style="margin-top:14px">Tour de taille</h3>' + lineChart({ values: measures.filter(m => m.waist).map(m => m.waist), labels: measures.filter(m => m.waist).map(m => short(m.d)), unit: 'cm', min0: false }) : ''}
      ${measures.some(m => m.weight) ? '<h3 style="margin-top:14px">Poids</h3>' + lineChart({ values: measures.filter(m => m.weight).map(m => m.weight), labels: measures.filter(m => m.weight).map(m => short(m.d)), unit: 'kg', min0: false }) : ''}
    </details>
  </div>`;

  el.querySelectorAll('[data-range]').forEach(b => b.onclick = () => { range = +b.dataset.range; renderProgress(el); });
  el.querySelector('[data-ex]')?.addEventListener('change', e => { exSel = e.target.value; renderProgress(el); });
  el.querySelectorAll('[data-edit]').forEach(r => r.onclick = () => editDaySheet(r.dataset.edit, () => renderProgress(el)));
  el.querySelector('[data-msave]').onclick = () => {
    const w = +el.querySelector('[data-mw]').value, ta = +el.querySelector('[data-mt]').value;
    if (!w && !ta) return toast('Saisis au moins une valeur');
    if ((w && (w < 30 || w > 300)) || (ta && (ta < 40 || ta > 200))) return toast('Valeur à vérifier');
    updateLog(t, { ...(w ? { weight: w } : {}), ...(ta ? { waist: ta } : {}) });
    toast('✅ Mesure enregistrée'); setTimeout(() => renderProgress(el), 50);
  };
}
