// Onglet Accueil : tableau de bord.
import { S, getLog } from './store.js';
import { DAY_TYPES, RECOVERY_TIPS, swimDistance } from './training.js';
import { planFor, upcoming, levelAdvice } from './program.js';
import { weekStats, streakWeeks, regularity } from './stats.js';
import { esc, bar, ring, today, addDays, mondayOf, fmtDate, barChart, parse } from './ui.js';
import { waterCard, habitsCard, wireWidgets } from './widgets.js';
import { sessionMinutes } from './sport.js';
import { getWeek } from './food.js';

export async function renderHome(el) {
  const t = today(), p = S.profile;
  const plan = planFor(t);
  const st = weekStats();
  const reg = regularity(st);
  const h = new Date().getHours();
  const hello = h < 5 ? 'Bonne nuit' : h < 18 ? 'Bonjour' : 'Bonsoir';
  let todayMeals = [];
  try { const { week } = await getWeek(mondayOf(t)); todayMeals = week.days.find(d => d.iso === t)?.meals || []; } catch (e) { console.error(e); }
  const log = getLog(t);

  // 8 dernières semaines : séances par semaine + distance natation
  const weeks = [], wLabels = [], swimW = [];
  for (let i = 7; i >= 0; i--) {
    const m = addDays(mondayOf(t), -7 * i), s = weekStats(m);
    weeks.push(s.muscu + s.natation); swimW.push(s.swimDist);
    wLabels.push(parse(m).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' }).replace('.', ''));
  }

  let todayCard;
  if (plan.type === 'muscu' || plan.type === 'natation') {
    const s = plan.session, isM = plan.type === 'muscu';
    todayCard = `<div class="card ${isM ? 'accent' : 'swim'}">
      <div class="row between"><span class="pill">${DAY_TYPES[plan.type].icon} Aujourd’hui · ${DAY_TYPES[plan.type].label}</span>${plan.done ? '<span class="pill">✅ Faite</span>' : ''}</div>
      <h2 style="margin:12px 0 2px;font-size:24px">${esc(s.name)}</h2>
      <div class="muted small">${isM ? `${s.ex.length} exercices · ~${sessionMinutes(s)} min` : `${swimDistance(s)} m · ~${s.min} min`}</div>
      <a class="btn ${plan.done ? 'light' : 'white'} block" style="margin-top:14px" href="#/sport/${plan.type}/${s.id}">${plan.done ? 'Revoir la séance' : 'Commencer'}</a></div>`;
  } else {
    todayCard = `<div class="card"><div class="row"><span style="font-size:34px">${DAY_TYPES[plan.type].icon}</span><div>
      <div class="label">Aujourd’hui</div><h2 style="margin:0">${DAY_TYPES[plan.type].label}</h2></div></div>
      <div class="small muted" style="margin-top:10px">${RECOVERY_TIPS.map(x => '• ' + esc(x)).join('<br>')}</div>
      <p class="xs" style="margin-top:8px">La récupération fait partie du programme : c’est pendant le repos que le corps progresse.</p></div>`;
  }

  const obj = (icon, label, v, target, cls = '') => `<div style="margin-bottom:12px"><div class="row between small"><span>${icon} ${label}</span><b>${v}/${target}</b></div>${bar(target ? v / target * 100 : 0, cls)}</div>`;

  el.innerHTML = `<div class="view">
    <div class="head"><div><div class="sub">${fmtDate(t)}</div><h1>${hello}${p.name ? ' ' + esc(p.name) : ''} 👋</h1></div>
      <a class="icon-btn" href="#/progress" aria-label="Progression">📈</a></div>
    ${todayCard}
    ${levelAdvice().length ? `<a class="card tight" href="#/sport" style="display:block;text-decoration:none;color:inherit">🎉 <b>Nouveau niveau disponible</b> <span class="muted small">— voir l’onglet Sport</span></a>` : ''}

    <div class="section-title">Ma semaine</div>
    <div class="card"><div class="row" style="gap:16px">${ring(reg / 100, reg + '%')}
      <div style="flex:1"><div class="label">Régularité de la semaine</div>
      <div class="small muted">Séances, eau, sommeil et repas. ${streakWeeks() > 1 ? `🔥 ${streakWeeks()} semaines actives d’affilée !` : 'Chaque petit pas compte.'}</div></div></div>
      <div class="week-strip" style="margin-top:14px">${[0, 1, 2, 3, 4, 5, 6].map(i => {
        const d = addDays(mondayOf(t), i), pl = planFor(d);
        return `<div class="d ${d === t ? 'today' : ''} ${pl.done ? 'done' : ''}">${['L', 'M', 'M', 'J', 'V', 'S', 'D'][i]}<b>${pl.done ? '✓' : DAY_TYPES[pl.type].icon}</b></div>`;
      }).join('')}</div></div>

    <div class="card"><h3 style="margin-bottom:12px">🎯 Objectifs de la semaine</h3>
      ${obj('🏋️', 'Musculation', st.muscu, st.targetMuscu)}
      ${obj('🏊', 'Natation', st.natation, st.targetSwim, 'swim')}
      ${obj('💧', 'Jours hydratation OK', st.waterDays, 5, 'swim')}
      ${obj('😴', 'Nuits de 7 h ou plus', st.sleepNights, 5)}
      ${obj('🥗', 'Repas du menu suivis', st.mealsDone, Math.round(st.mealsPlanned * 0.8) || 1)}
    </div>

    <div class="grid2">
      <div class="card"><div class="label">Séries / répétitions</div><div class="kpi">${st.sets}<small> séries</small></div><div class="xs">${st.reps} répétitions cette semaine</div></div>
      <div class="card"><div class="label">Natation</div><div class="kpi">${st.swimDist}<small> m</small></div><div class="xs">nagés cette semaine</div></div>
    </div>
    <div style="height:12px"></div>

    <div class="section-title">Aujourd’hui</div>
    ${waterCard(t)}${habitsCard(t)}

    <a class="card" href="#/food/jour" style="display:block;text-decoration:none;color:inherit">
      <div class="row between"><h3 style="margin:0">🥗 Menus du jour</h3><span class="muted">›</span></div>
      ${todayMeals.map(m => `<div class="row small" style="margin-top:8px"><span class="check ${log.meals?.[m.slot] ? 'on' : ''}" style="width:22px;height:22px;font-size:13px">✓</span>
        <span class="muted" style="min-width:92px">${esc(m.label)}</span><span>${esc(m.name)}</span></div>`).join('') || '<div class="empty">Menu indisponible.</div>'}</a>

    <div class="section-title">À venir</div>
    <div class="card tight">${upcoming(4).map(u => `<a class="list-row" href="#/sport/${u.type}/${u.session.id}" style="text-decoration:none;color:inherit">
      <span style="font-size:22px">${DAY_TYPES[u.type].icon}</span><div class="grow"><b>${esc(u.session.name)}</b>
      <div class="xs">${fmtDate(u.day, { weekday: 'long', day: 'numeric', month: 'short' })}</div></div><span class="muted">›</span></a>`).join('') || '<div class="empty">Aucune séance planifiée.</div>'}</div>

    <div class="section-title">Progression</div>
    <div class="card"><h3>Séances par semaine</h3>${barChart({ values: weeks, labels: wLabels, unit: 'séance(s)', goal: st.targetMuscu + st.targetSwim })}
      <p class="xs">Pointillés : objectif hebdomadaire.</p></div>
    <div class="card"><h3>Distance nagée par semaine</h3>${barChart({ values: swimW, labels: wLabels, unit: 'm', color: 'var(--chart2)' })}</div>
  </div>`;
  wireWidgets(el.querySelector('.view'), () => renderHome(el));
}
