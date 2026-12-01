// Onglet Sport : planning, séances de musculation et de natation, historique.
import { S, saveProfile, addWorkout, deleteWorkout } from './store.js';
import { EXERCISES, MUSCU, SWIM, LEVELS, DAYS, DAY_NAMES, DAY_TYPES, WARMUP_MUSCU, COOLDOWN_MUSCU, RECOVERY_TIPS, swimDistance } from './training.js';
import { planFor, nextMuscu, nextSwim, muscuLevel, swimLevel, exerciseFor, setsFor, suggestion, adaptation, levelAdvice, schedule } from './program.js';
import { esc, sheet, closeSheet, confirmSheet, toast, today, addDays, mondayOf, fmtDate, dayKey } from './ui.js';
import { sections, bindForm } from './forms.js';
import { workoutVolume } from './stats.js';

const draftKey = () => 'elan:draft:' + (S.user?.id || '');
const getDraft = () => { try { return JSON.parse(localStorage.getItem(draftKey())); } catch { return null; } };
const setDraft = d => d ? localStorage.setItem(draftKey(), JSON.stringify(d)) : localStorage.removeItem(draftKey());

export function sessionMinutes(s) {
  return Math.round(8 + s.ex.reduce((a, it) => {
    const ex = EXERCISES[it.id];
    if (ex.type === 'cardio') return a + it.max;
    return a + setsFor(it) * (45 + it.rest) / 60;
  }, 0));
}

export async function renderSport(el, params = []) {
  if (params[0] === 'muscu') return renderMuscu(el, params[1]);
  if (params[0] === 'natation') return renderSwim(el, params[1]);
  const t = today(), monday = mondayOf(t);
  const draft = getDraft();
  const advice = levelAdvice();
  const recent = [...S.workouts].reverse().slice(0, 8);
  const nm = nextMuscu(), ns = nextSwim();

  el.innerHTML = `<div class="view">
    <div class="head"><div><div class="sub">Programme progressif</div><h1>Sport</h1></div>
      <button class="icon-btn" data-plan aria-label="Modifier le planning">🗓️</button></div>
    ${draft ? `<div class="card accent"><div class="row between"><div><b>Séance en cours</b><div class="muted small">${esc(draft.name)}</div></div>
      <a class="btn white sm" href="#/sport/muscu/${draft.sessionId}">Reprendre</a></div></div>` : ''}
    ${adaptation() ? '<div class="card note">🌱 <b>Phase d’adaptation</b> (2 premières semaines) : une série de moins par exercice et des charges légères. Le but est d’apprendre les mouvements.</div>' : ''}
    ${advice.map(a => `<div class="card"><p class="small">🎉 ${esc(a.text)}</p><button class="btn sm" data-levelup="${a.kind}|${a.to}">Passer au niveau ${LEVELS[a.to].toLowerCase()}</button></div>`).join('')}

    <div class="section-title">Cette semaine</div>
    <div class="card tight">${DAYS.map((d, i) => {
      const day = addDays(monday, i), p = planFor(day), ty = DAY_TYPES[p.type];
      const href = p.type === 'muscu' ? `#/sport/muscu/${p.session.id}` : p.type === 'natation' ? `#/sport/natation/${p.session.id}` : '';
      return `<${href && day >= t ? `a href="${href}"` : 'div'} class="list-row" style="text-decoration:none;color:inherit${day === t ? ';font-weight:600' : ''}">
        <span style="font-size:22px">${p.done ? '✅' : ty.icon}</span>
        <div class="grow"><div>${DAY_NAMES[i]}${day === t ? ' <span class="pill" style="margin-left:4px">Aujourd’hui</span>' : ''}</div>
          <div class="xs">${ty.label}${p.session && !p.done && day >= t ? ' · ' + esc(p.session.name) : ''}</div></div>
        ${href && day >= t && !p.done ? '<span class="muted">›</span>' : ''}</${href && day >= t ? 'a' : 'div'}>`;
    }).join('')}</div>

    <div class="section-title">Prochaines séances</div>
    <div class="grid2">
      <a class="card" href="#/sport/muscu/${nm.id}" style="text-decoration:none;color:inherit">
        <div class="label">🏋️ Musculation</div><h3 style="margin-top:4px">${esc(nm.name)}</h3>
        <div class="xs">${nm.ex.length} exercices · ~${sessionMinutes(nm)} min</div>
        <div style="margin-top:8px"><span class="pill">${LEVELS[muscuLevel()]}</span></div></a>
      <a class="card" href="#/sport/natation/${ns.id}" style="text-decoration:none;color:inherit">
        <div class="label">🏊 Natation</div><h3 style="margin-top:4px">${esc(ns.name)}</h3>
        <div class="xs">${swimDistance(ns)} m · ~${ns.min} min</div>
        <div style="margin-top:8px"><span class="pill swim">${LEVELS[swimLevel()]}</span></div></a>
    </div>

    <div class="section-title">Toutes les séances</div>
    <div class="card tight">
      ${MUSCU[muscuLevel()].map(s => `<a class="list-row" href="#/sport/muscu/${s.id}" style="text-decoration:none;color:inherit"><span style="font-size:20px">🏋️</span>
        <div class="grow"><b>Séance ${s.id} — ${esc(s.name)}</b><div class="xs">${'●'.repeat(s.difficulty)}${'○'.repeat(3 - s.difficulty)} · ~${sessionMinutes(s)} min</div></div><span class="muted">›</span></a>`).join('')}
      ${SWIM[swimLevel()].map(s => `<a class="list-row" href="#/sport/natation/${s.id}" style="text-decoration:none;color:inherit"><span style="font-size:20px">🏊</span>
        <div class="grow"><b>${esc(s.name)}</b><div class="xs">${swimDistance(s)} m · ~${s.min} min</div></div><span class="muted">›</span></a>`).join('')}
    </div>
    <button class="btn block ghost" data-activity>➕ Ajouter une activité libre (marche, vélo…)</button>

    ${!['muscu', 'natation'].includes(schedule()[dayKey(t)]) ? `<div class="section-title">Récupération</div><div class="card small">${RECOVERY_TIPS.map(x => `<div>• ${esc(x)}</div>`).join('')}</div>` : ''}

    <div class="section-title">Historique récent</div>
    <div class="card tight">${recent.length ? recent.map(w => {
      const v = workoutVolume(w);
      const info = w.kind === 'muscu' ? `${v.sets} séries · ${v.reps} rép.` : w.kind === 'natation' ? `${w.data.distance || 0} m · ${w.data.duration || '?'} min` : `${w.data.minutes || 0} min`;
      return `<div class="list-row"><span style="font-size:20px">${w.kind === 'muscu' ? '🏋️' : w.kind === 'natation' ? '🏊' : '🚶'}</span>
        <div class="grow"><b>${esc(w.data?.name || 'Activité')}</b><div class="xs">${fmtDate(w.day, { weekday: 'short', day: 'numeric', month: 'short' })} · ${info}</div></div>
        <button class="icon-btn" data-del="${w.id}" aria-label="Supprimer">🗑️</button></div>`;
    }).join('') : '<div class="empty">Aucune séance enregistrée pour l’instant.</div>'}</div>
  </div>`;

  el.querySelector('[data-plan]').onclick = () => editPlanning(() => renderSport(el));
  el.querySelectorAll('[data-levelup]').forEach(b => b.onclick = async () => {
    const [k, to] = b.dataset.levelup.split('|');
    await saveProfile(k === 'muscu' ? { muscuLevel: to } : { swimLevel: to });
    toast('🚀 Nouveau niveau activé'); renderSport(el);
  });
  el.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
    if (!await confirmSheet('Supprimer cette séance ?', 'Elle sera retirée de ton historique.', 'Supprimer', true)) return;
    await deleteWorkout(b.dataset.del); renderSport(el);
  });
  el.querySelector('[data-activity]').onclick = () => activitySheet(() => renderSport(el));
}

export function editPlanning(after) {
  const p = { schedule: { ...schedule() } };
  sheet(`<h2>Ma semaine type</h2><div data-form>${sections.planning(p)}</div>
    <button class="btn block" data-save>Enregistrer</button>`, sh => {
    bindForm(sh.querySelector('[data-form]'), p);
    sh.querySelector('[data-save]').onclick = async () => { await saveProfile({ schedule: p.schedule }); closeSheet(); toast('✅ Planning mis à jour'); after?.(); };
  });
}

function activitySheet(after) {
  sheet(`<h2>Activité libre</h2>
    <label class="field"><span>Type</span><select class="input" data-type>${['Marche', 'Vélo', 'Course douce', 'Randonnée', 'Danse', 'Sport collectif', 'Autre'].map(x => `<option>${x}</option>`).join('')}</select></label>
    <label class="field"><span>Durée (min)</span><input class="input" type="number" inputmode="numeric" data-min value="30"></label>
    <label class="field"><span>Date</span><input class="input" type="date" data-day value="${today()}" max="${today()}"></label>
    <button class="btn block" data-save>Enregistrer</button>`, sh => {
    sh.querySelector('[data-save]').onclick = async () => {
      const minutes = +sh.querySelector('[data-min]').value;
      if (!minutes) return toast('Indique une durée');
      await addWorkout({ day: sh.querySelector('[data-day]').value || today(), kind: 'activite', data: { name: sh.querySelector('[data-type]').value, minutes } });
      closeSheet(); toast('✅ Activité ajoutée'); after?.();
    };
  });
}

// ------------------------------------------------------------ Musculation
let timer = null;
function startTimer(sec) {
  stopTimer();
  if (!sec) return;
  let left = sec;
  const box = document.createElement('div'); box.className = 'timer';
  const draw = () => box.innerHTML = `<span>⏱ Repos ${Math.floor(left / 60)}:${String(left % 60).padStart(2, '0')}</span><button data-add>+30 s</button><button data-skip>Passer</button>`;
  draw(); document.body.appendChild(box);
  box.onclick = e => { if (e.target.dataset.add !== undefined) { left += 30; draw(); } if (e.target.dataset.skip !== undefined) stopTimer(); };
  timer = setInterval(() => {
    left--; draw();
    if (left <= 0) { stopTimer(); navigator.vibrate?.([200, 100, 200]); toast('💪 Série suivante !'); }
  }, 1000);
}
function stopTimer() { clearInterval(timer); timer = null; document.querySelector('.timer')?.remove(); }

function renderMuscu(el, sessionId) {
  const level = muscuLevel();
  let draft = getDraft();
  const session = MUSCU[level].find(s => s.id === sessionId) || nextMuscu();
  const active = draft && draft.sessionId === session.id;
  const items = session.ex.map(it => ({ it, ex: exerciseFor(it.id) }));

  const draw = () => {
    draft = getDraft();
    const isActive = draft && draft.sessionId === session.id;
    el.innerHTML = `<div class="view">
      <a href="#/sport" class="link">‹ Sport</a>
      <div class="head" style="margin-top:4px"><div><div class="sub">Séance ${session.id} · ${LEVELS[level]}</div><h1>${esc(session.name)}</h1></div></div>
      <div class="row" style="gap:6px;margin:-8px 0 14px;flex-wrap:wrap"><span class="pill">~${sessionMinutes(session)} min</span>
        <span class="pill grey">Difficulté ${'●'.repeat(session.difficulty)}${'○'.repeat(3 - session.difficulty)}</span>
        ${S.profile.equipment === 'maison' ? '<span class="pill grey">🏠 Version maison</span>' : ''}</div>
      ${adaptation() ? '<div class="card note">🌱 Phase d’adaptation : séries réduites, garde 3 répétitions en réserve.</div>' : ''}
      <div class="card"><h3>🔥 Échauffement (8-10 min)</h3><ul class="small" style="padding-left:20px;margin:6px 0 0">${WARMUP_MUSCU.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>
      <div class="card">${items.map(({ it, ex }, ei) => exBlock(it, ex, ei, isActive ? draft : null)).join('')}</div>
      <div class="card small">🧘 ${esc(COOLDOWN_MUSCU)}</div>
      ${isActive ? `<button class="btn block" data-finish>Terminer la séance ✅</button>
        <button class="btn block ghost" data-cancel style="margin-top:10px">Abandonner</button>`
        : `<button class="btn block" data-start>Commencer la séance</button>`}
      <p class="xs" style="margin-top:12px">Douleur articulaire, essoufflement anormal ou malaise : arrête l’exercice. En cas de doute, demande l’avis d’un professionnel de santé.</p>
    </div>`;

    el.querySelector('[data-start]')?.addEventListener('click', () => {
      setDraft({
        sessionId: session.id, level, name: session.name, start: Date.now(),
        exercises: items.map(({ it, ex }) => {
          const sg = suggestion(it, ex);
          return { id: ex.id, name: ex.name, type: ex.type, sets: Array.from({ length: setsFor(it) }, () => ({ w: sg.w, r: sg.r, done: false })) };
        }),
      });
      draw(); window.scrollTo({ top: 0, behavior: 'smooth' });
    });
    el.querySelector('[data-cancel]')?.addEventListener('click', async () => {
      if (!await confirmSheet('Abandonner la séance ?', 'Les séries saisies ne seront pas enregistrées.', 'Abandonner', true)) return;
      setDraft(null); stopTimer(); draw();
    });
    el.querySelector('[data-finish]')?.addEventListener('click', () => finishMuscu(session));
    el.querySelectorAll('[data-set]').forEach(row => {
      const [ei, si] = row.dataset.set.split('|').map(Number);
      row.querySelectorAll('input').forEach(inp => inp.onchange = () => {
        const d = getDraft(); d.exercises[ei].sets[si][inp.dataset.f] = inp.value === '' ? '' : +inp.value; setDraft(d);
      });
      row.querySelector('.ok').onclick = () => {
        const d = getDraft(), s = d.exercises[ei].sets[si];
        row.querySelectorAll('input').forEach(inp => s[inp.dataset.f] = inp.value === '' ? '' : +inp.value);
        s.done = !s.done; setDraft(d);
        row.classList.toggle('done', s.done);
        navigator.vibrate?.(10);
        if (s.done) startTimer(items[ei].it.rest); else stopTimer();
      };
    });
  };
  draw();
  if (active) toast('Séance reprise');
}

function exBlock(it, ex, ei, draft) {
  const sg = suggestion(it, ex);
  const unit = ex.type === 'temps' ? 's' : ex.type === 'cardio' ? 'min' : 'rép.';
  const target = `${setsFor(it)} × ${it.min === it.max ? it.min : it.min + '-' + it.max} ${unit}${ex.perSide ? ' / côté' : ''}`;
  const d = draft?.exercises[ei];
  const showW = ex.type === 'charge';
  return `<div class="ex"><div class="ex-head"><div><div class="ex-name">${ei + 1}. ${esc(ex.name)}</div>
      <div class="xs">${esc(ex.muscles)}</div></div><span class="pill ${sg.up ? '' : 'grey'}">${target}</span></div>
    <div class="small muted" style="margin-top:6px">${sg.up ? '📈 ' : '🎯 '}${esc(sg.msg)}${it.rest ? ` · Repos ${it.rest >= 60 ? Math.floor(it.rest / 60) + ' min' + (it.rest % 60 ? ' ' + (it.rest % 60) : '') : it.rest + ' s'}` : ''}</div>
    <details class="cues"><summary>Consignes techniques</summary><ul>${ex.cues.map(c => `<li>${esc(c)}</li>`).join('')}</ul></details>
    ${d ? `<div class="set-cols"><span>Série</span><span>${showW ? 'Charge (kg)' : '—'}</span><span>${unit}</span><span>OK</span></div>
      ${d.sets.map((s, si) => `<div class="set-row ${s.done ? 'done' : ''}" data-set="${ei}|${si}"><span class="n">${si + 1}</span>
        ${showW ? `<input type="number" inputmode="decimal" step="0.5" data-f="w" value="${esc(s.w)}" placeholder="kg">` : '<span></span>'}
        <input type="number" inputmode="numeric" data-f="r" value="${esc(s.r)}"><button class="ok" aria-label="Série faite">✓</button></div>`).join('')}` : ''}
  </div>`;
}

function finishMuscu(session) {
  const d = getDraft();
  const doneSets = d.exercises.reduce((a, e) => a + e.sets.filter(s => s.done).length, 0);
  const minutes = Math.max(5, Math.round((Date.now() - d.start) / 60000));
  sheet(`<h2>Bravo ! 🎉</h2><p class="muted">${doneSets} séries validées.</p>
    <label class="field"><span>Durée (min)</span><input class="input" type="number" inputmode="numeric" data-dur value="${Math.min(minutes, 180)}"></label>
    <div class="field"><span>Ressenti</span><div class="chips">${['😮‍💨 Très dur', '😓 Dur', '🙂 Correct', '😎 Facile'].map((l, i) => `<button class="chip ${i === 2 ? 'on' : ''}" data-feel="${i + 1}">${l}</button>`).join('')}</div></div>
    <label class="field"><span>Note (facultatif)</span><input class="input" data-note maxlength="200" placeholder="ex. genou un peu sensible"></label>
    <button class="btn block" data-save>Enregistrer la séance</button>`, sh => {
    let feel = 3;
    sh.querySelectorAll('[data-feel]').forEach(b => b.onclick = () => { feel = +b.dataset.feel; sh.querySelectorAll('[data-feel]').forEach(x => x.classList.toggle('on', x === b)); });
    sh.querySelector('[data-save]').onclick = async () => {
      if (!doneSets && !await confirmSheet('Aucune série validée', 'Enregistrer quand même ?', 'Enregistrer')) return;
      try {
        await addWorkout({ day: today(), kind: 'muscu', data: { ...d, duration: +sh.querySelector('[data-dur]').value || minutes, feeling: feel, note: sh.querySelector('[data-note]').value } });
        setDraft(null); stopTimer(); closeSheet(); toast('✅ Séance enregistrée'); location.hash = '#/home';
      } catch (e) { console.error(e); toast('⚠️ Enregistrement impossible, réessaie.'); }
    };
  });
}

// --------------------------------------------------------------- Natation
function renderSwim(el, sessionId) {
  const level = swimLevel();
  const s = SWIM[level].find(x => x.id === sessionId) || nextSwim();
  const dist = swimDistance(s);
  el.innerHTML = `<div class="view">
    <a href="#/sport" class="link">‹ Sport</a>
    <div class="card swim" style="margin-top:8px"><div class="muted small">Natation · ${LEVELS[level]}</div><h1 style="margin:2px 0 8px">${esc(s.name)}</h1>
      <div class="row" style="gap:6px"><span class="pill">${dist} m</span><span class="pill">~${s.min} min</span></div></div>
    ${s.blocks.map(b => `<div class="card"><div class="swim-block" style="margin:0"><h3>${esc(b.t)}</h3>
      ${b.items.map(i => `<div class="row between small" style="padding:4px 0"><span><b>${i.n > 1 ? i.n + ' × ' : ''}${i.d} m</b> — ${esc(i.what)}</span>
        ${i.rest ? `<span class="pill grey">${i.rest} s</span>` : ''}</div>`).join('')}</div></div>`).join('')}
    <div class="card small"><b>Conseils</b><div class="muted" style="margin-top:4px">• Les temps en gris sont la récupération entre deux répétitions.<br>
      • Nage à ton rythme : tu dois pouvoir finir la séance. Tu peux faire des pauses au bord.<br>
      • Une longueur de bassin = 25 m (ou 50 m en grand bassin).</div></div>
    <button class="btn block" data-done>J’ai terminé cette séance ✅</button></div>`;
  el.querySelector('[data-done]').onclick = () => sheet(`<h2>Séance terminée 🏊</h2>
    <label class="field"><span>Distance réellement nagée (m)</span><input class="input" type="number" inputmode="numeric" data-dist value="${dist}"></label>
    <label class="field"><span>Durée (min)</span><input class="input" type="number" inputmode="numeric" data-dur value="${s.min}"></label>
    <div class="field"><span>Ressenti</span><div class="chips">${['😮‍💨 Très dur', '😓 Dur', '🙂 Correct', '😎 Facile'].map((l, i) => `<button class="chip ${i === 2 ? 'on' : ''}" data-feel="${i + 1}">${l}</button>`).join('')}</div></div>
    <button class="btn block" data-save>Enregistrer</button>`, sh => {
    let feel = 3;
    sh.querySelectorAll('[data-feel]').forEach(b => b.onclick = () => { feel = +b.dataset.feel; sh.querySelectorAll('[data-feel]').forEach(x => x.classList.toggle('on', x === b)); });
    sh.querySelector('[data-save]').onclick = async () => {
      try {
        await addWorkout({ day: today(), kind: 'natation', data: { sessionId: s.id, level, name: s.name, distance: +sh.querySelector('[data-dist]').value || 0, duration: +sh.querySelector('[data-dur]').value || s.min, feeling: feel } });
        closeSheet(); toast('✅ Séance enregistrée'); location.hash = '#/home';
      } catch (e) { console.error(e); toast('⚠️ Enregistrement impossible, réessaie.'); }
    };
  });
}

export { stopTimer };
