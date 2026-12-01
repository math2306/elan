// Onglet Alimentation : menus du jour / semaine, remplacements, liste de courses.
import { S, getKV, setKV, getLog, updateLog } from './store.js';
import { FOODS, GROUPS } from './foods.js';
import { generateWeek, alternatives, fmtQty, qty, mealChoices, shoppingList, estimateNeeds } from './nutrition.js';
import { esc, sheet, closeSheet, confirmSheet, toast, today, mondayOf, addDays, dayIndex, fmtDate, parse } from './ui.js';

export async function getWeek(monday) {
  const ov = (await getKV('menu:' + monday)) || {};
  return { week: generateWeek(S.profile, monday, ov, S.user?.id || ''), ov };
}

let tab = 'jour', selDay = null, weekOffset = 0, fromToday = true;

export async function renderFood(el, params = []) {
  if (params[0]) tab = params[0];
  const t = today();
  const monday = addDays(mondayOf(t), weekOffset * 7);
  if (!selDay || mondayOf(selDay) !== monday) selDay = weekOffset === 0 ? t : monday;
  const { week, ov } = await getWeek(monday);
  const nut = S.profile.showNutrition !== false;

  const weekNav = `<div class="row between" style="margin:4px 0 12px">
    <button class="icon-btn" data-wk="-1" aria-label="Semaine précédente">‹</button>
    <div class="label">Semaine du ${fmtDate(monday, { day: 'numeric', month: 'long' })}${weekOffset === 0 ? ' (en cours)' : weekOffset === 1 ? ' (prochaine)' : ''}</div>
    <button class="icon-btn" data-wk="1" aria-label="Semaine suivante">›</button></div>`;

  let body = '';
  if (tab === 'jour') {
    const di = dayIndex(selDay);
    const day = week.days[di];
    const log = getLog(selDay);
    body = weekNav + `<div class="week-strip" style="margin-bottom:14px">${week.days.map((d, i) => {
      const dn = parse(d.iso);
      return `<div class="d ${d.iso === selDay ? 'sel' : ''} ${d.iso === t ? 'today' : ''}" data-day="${d.iso}">${['L', 'M', 'M', 'J', 'V', 'S', 'D'][i]}<b>${dn.getDate()}</b></div>`;
    }).join('')}</div>
    <div class="row between" style="margin-bottom:8px"><h2 style="margin:0">${fmtDate(selDay)}</h2>
      ${nut ? `<span class="pill grey">≈ ${day.kcal} kcal</span>` : ''}</div>
    ${day.meals.map((m, idx) => mealCard(m, idx, log, nut)).join('')}
    <p class="xs" style="margin:4px 4px 0">Touchez un aliment pour le remplacer par un équivalent. Légumes à volonté.</p>`;
  } else if (tab === 'semaine') {
    body = weekNav + week.days.map(d => `<div class="card tight" data-day-go="${d.iso}">
      <div class="row between"><b>${fmtDate(d.iso, { weekday: 'long', day: 'numeric' })}</b>${d.iso === t ? '<span class="pill">Aujourd’hui</span>' : ''}</div>
      ${d.meals.map(m => `<div class="small" style="margin-top:4px"><span class="muted">${esc(m.label)} :</span> ${esc(m.name)}</div>`).join('')}</div>`).join('') +
      `<button class="btn block ghost" data-regen>🔄 Générer un nouveau menu pour cette semaine</button>`;
  } else {
    const checks = (await getKV('shop:' + monday)) || {};
    const from = weekOffset === 0 && fromToday ? dayIndex(t) : 0;
    const list = shoppingList(week, from);
    const total = list.reduce((a, c) => a + c.items.length, 0);
    const got = list.reduce((a, c) => a + c.items.filter(i => checks[i.f]).length, 0);
    body = weekNav + `<div class="card tight"><div class="row between"><div><b data-count>${got}/${total}</b> <span class="muted small">articles</span></div>
      <div class="row"><button class="btn sm ghost" data-share>Partager</button><button class="btn sm ghost" data-uncheck>Tout décocher</button></div></div>
      ${weekOffset === 0 ? `<div class="row between" style="margin-top:10px"><span class="small">Seulement à partir d’aujourd’hui</span>
        <label class="toggle"><input type="checkbox" data-fromtoday ${fromToday ? 'checked' : ''}><span></span></label></div>` : ''}</div>
      ${list.map(c => `<div class="section-title">${esc(c.label)}</div><div class="card tight">${c.items.map(i => `
        <div class="shop-row ${checks[i.f] ? 'on' : ''}" data-shop="${i.f}"><span class="check ${checks[i.f] ? 'on' : ''}">✓</span>
        <span class="nm">${esc(i.name)}</span><span class="q">${esc(i.label)}</span></div>`).join('')}</div>`).join('')}
      <p class="xs">Quantités indicatives pour une personne, arrondies. Pense à vérifier tes placards (huile, épices…).</p>`;
  }

  const needs = estimateNeeds(S.profile);
  el.innerHTML = `<div class="view">
    <div class="head"><div><div class="sub">Rééquilibrage alimentaire</div><h1>Alimentation</h1></div></div>
    <div class="seg" style="margin-bottom:14px">${[['jour', 'Jour'], ['semaine', 'Semaine'], ['courses', '🛒 Courses']].map(([k, l]) =>
      `<button class="${tab === k ? 'on' : ''}" data-tab="${k}">${l}</button>`).join('')}</div>
    ${body}
    <div class="section-title">Repères</div>
    <div class="card small"><div class="stack">
      <div>🍽️ <b>L’assiette équilibrée</b> : ½ légumes, ¼ protéines, ¼ féculents (complets de préférence), + un fruit ou un laitage.</div>
      <div>💧 L’eau est la seule boisson indispensable. Limite sodas et jus.</div>
      <div>🐢 Mange lentement, sans écran si possible : la satiété arrive après ~20 min.</div>
      ${nut && needs ? `<div>📏 Repère énergétique <b>approximatif</b> : environ ${needs.target} kcal/jour. Ce n’est pas un objectif à atteindre au chiffre près : écoute ta faim.</div>` : ''}
    </div></div>
    <div class="card note">🩺 Ces menus sont des repères généraux. Pour une personnalisation médicale ou nutritionnelle (pathologie, traitement, objectif précis), demande conseil à un médecin ou à un·e diététicien·ne.</div>
  </div>`;

  // ---- événements
  el.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; location.hash = '#/food/' + tab; });
  el.querySelectorAll('[data-wk]').forEach(b => b.onclick = () => { weekOffset = Math.max(-4, Math.min(4, weekOffset + +b.dataset.wk)); selDay = null; renderFood(el); });
  el.querySelectorAll('[data-day]').forEach(b => b.onclick = () => { selDay = b.dataset.day; renderFood(el); });
  el.querySelectorAll('[data-day-go]').forEach(b => b.onclick = () => { selDay = b.dataset.dayGo; tab = 'jour'; location.hash = '#/food/jour'; });
  el.querySelector('[data-fromtoday]')?.addEventListener('change', e => { fromToday = e.target.checked; renderFood(el); });
  el.querySelector('[data-regen]')?.addEventListener('click', async () => {
    if (!await confirmSheet('Nouveau menu ?', 'Tous les repas de cette semaine seront régénérés et tes remplacements effacés.', 'Générer')) return;
    setKV('menu:' + monday, { seed: (ov.seed || 0) + 1 });
    toast('🔄 Nouveau menu généré'); renderFood(el);
  });
  el.querySelector('[data-uncheck]')?.addEventListener('click', () => { setKV('shop:' + monday, {}); renderFood(el); });
  el.querySelector('[data-share]')?.addEventListener('click', () => shareList(week, monday));
  el.querySelectorAll('[data-shop]').forEach(r => r.onclick = async () => {
    const c = { ...((await getKV('shop:' + monday)) || {}) };
    c[r.dataset.shop] = !c[r.dataset.shop];
    setKV('shop:' + monday, c);
    r.classList.toggle('on', c[r.dataset.shop]); r.querySelector('.check').classList.toggle('on', c[r.dataset.shop]);
    const rows = el.querySelectorAll('[data-shop]');
    el.querySelector('[data-count]').textContent = `${[...rows].filter(x => x.classList.contains('on')).length}/${rows.length}`;
    if (navigator.vibrate) navigator.vibrate(8);
  });
  el.querySelectorAll('[data-done]').forEach(b => b.onclick = () => {
    const meals = { ...(getLog(selDay).meals || {}) };
    meals[b.dataset.done] = !meals[b.dataset.done];
    updateLog(selDay, { meals });
    renderFood(el);
  });
  el.querySelectorAll('[data-steps]').forEach(b => b.onclick = () => {
    const m = week.days[dayIndex(selDay)].meals[+b.dataset.steps];
    sheet(`<h2>${esc(m.name)}</h2><p class="muted small">⏱ ${m.time} min${nut ? ` · ≈ ${m.kcal} kcal · ${m.prot} g de protéines` : ''}</p>
      <h3>Ingrédients (1 personne)</h3>${m.items.map(i => `<div class="item static"><span>${esc(FOODS[i.f].n)}</span><span class="q">${esc(fmtQty(i.f, i.q))}</span></div>`).join('')}
      <h3 style="margin-top:14px">Préparation</h3><ol class="small" style="padding-left:20px">${m.steps.map(s => `<li style="margin-bottom:6px">${esc(s)}</li>`).join('')}</ol>
      <button class="btn block ghost" onclick="document.querySelectorAll('.sheet,.sheet-bg').forEach(x=>x.remove());document.body.style.overflow=''">Fermer</button>`);
  });
  el.querySelectorAll('[data-change]').forEach(b => b.onclick = () => {
    const m = week.days[dayIndex(selDay)].meals[+b.dataset.change];
    const choices = mealChoices(week, m.slot);
    sheet(`<h2>Remplacer : ${esc(m.label.toLowerCase())}</h2><p class="muted small">Choisis un autre repas compatible avec ton profil.</p>
      ${choices.map(c => `<div class="list-row" data-pick="${c.id}" style="cursor:pointer"><div class="grow"><b>${esc(c.name)}</b><div class="xs">⏱ ${c.time} min</div></div>${c.id === m.tplId ? '<span class="pill">actuel</span>' : '<span>›</span>'}</div>`).join('')}`, sh => {
      sh.querySelectorAll('[data-pick]').forEach(r => r.onclick = () => {
        const o = structuredClone(ov); o.meal = { ...(o.meal || {}), [m.key]: r.dataset.pick };
        Object.keys(o.swap || {}).forEach(k => { if (k.startsWith(m.key + '|')) delete o.swap[k]; });
        setKV('menu:' + monday, o); closeSheet(); renderFood(el);
      });
    });
  });
  el.querySelectorAll('[data-item]').forEach(row => row.onclick = () => {
    const [mi, ii] = row.dataset.item.split('|').map(Number);
    const m = week.days[dayIndex(selDay)].meals[mi];
    const it = m.items[ii];
    const month = parse(selDay).getMonth() + 1;
    const alts = alternatives(it.f, S.profile, month);
    if (!alts.length) return toast('Pas d’alternative pour cet aliment');
    const f = FOODS[it.f];
    sheet(`<h2>Remplacer ${esc(f.n.toLowerCase())}</h2><p class="muted small">${esc(GROUPS[f.g])} · quantités équivalentes calculées automatiquement.</p>
      ${alts.map(a => `<div class="list-row" data-alt="${a}" style="cursor:pointer"><div class="grow"><b>${esc(FOODS[a].n)}</b></div><span class="muted">${esc(fmtQty(a, qty(a, it.portions, week.factor)))}</span></div>`).join('')}`, sh => {
      sh.querySelectorAll('[data-alt]').forEach(r => r.onclick = () => {
        const o = structuredClone(ov); o.swap = { ...(o.swap || {}), [`${m.key}|${ii}`]: r.dataset.alt };
        setKV('menu:' + monday, o); closeSheet(); toast('✅ Aliment remplacé'); renderFood(el);
      });
    });
  });
}

function mealCard(m, idx, log, nut) {
  const done = log.meals?.[m.slot];
  return `<div class="card meal">
    <div class="row between"><span class="slot">${esc(m.label)}</span>
      <button class="row" data-done="${m.slot}" style="background:none;border:0;gap:8px;cursor:pointer;padding:4px 0" aria-label="Marquer comme suivi">
        <span class="xs">${done ? 'Suivi' : 'Fait ?'}</span><span class="check ${done ? 'on' : ''}">✓</span></button></div>
    <div class="mname">${esc(m.name)}</div>
    ${m.items.map((i, ii) => {
      const f = FOODS[i.f], canSwap = f.g !== 'autre';
      return `<div class="item ${canSwap ? '' : 'static'}" ${canSwap ? `data-item="${idx}|${ii}"` : ''}>
        <span>${esc(f.n)}${f.g === 'legume' ? ' <span class="xs">à volonté</span>' : ''}</span><span class="q">${esc(fmtQty(i.f, i.q))}</span>${canSwap ? '<span class="sw">⇄</span>' : ''}</div>`;
    }).join('')}
    <div class="row" style="margin-top:10px"><button class="btn sm ghost" data-steps="${idx}" style="flex:1">📖 Recette · ${m.time} min</button>
      <button class="btn sm ghost" data-change="${idx}">🔄 Changer</button></div>
    ${nut ? `<div class="xs" style="margin-top:8px">≈ ${m.kcal} kcal · ${m.prot} g de protéines (estimation)</div>` : ''}
  </div>`;
}

async function shareList(week, monday) {
  const list = shoppingList(week, 0);
  const text = `Liste de courses — semaine du ${fmtDate(monday, { day: 'numeric', month: 'long' })}\n\n` +
    list.map(c => c.label + '\n' + c.items.map(i => `• ${i.name} — ${i.label}`).join('\n')).join('\n\n');
  try {
    if (navigator.share) await navigator.share({ title: 'Liste de courses', text });
    else { await navigator.clipboard.writeText(text); toast('📋 Liste copiée'); }
  } catch { /* partage annulé */ }
}
