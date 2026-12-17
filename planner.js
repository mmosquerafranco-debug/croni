// Agenda personal de Croni: Plan del día, Año, Presupuesto, Hábitos y el lápiz digital.
// Todo se guarda dentro del mismo archivo de datos del Drive de cada persona (D.days, D.year, D.budget, D.hlog, D.habits, D.ink).
(function () {
'use strict';
const C = window.CroniCore;
if (!C) return;
const { V, S, esc, parse, addDays, today, lbl, MESES, biz, pad2 } = C;
const $ = s => document.querySelector(s);
const now = () => new Date().toISOString();
const MESC = ['ENE', 'FEB', 'MAR', 'ABR', 'MAY', 'JUN', 'JUL', 'AGO', 'SEP', 'OCT', 'NOV', 'DIC'];
const DIAI = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/\./g, '').replace(',', '.')); return isFinite(n) ? n : 0; };
const money = n => (n < 0 ? '-' : '') + Math.abs(Math.round(n)).toLocaleString('es-CO');
const D = () => C.D;

// ---------- acceso a datos por ruta ("kind|clave|ruta.anidada") ----------
function root(kind, key) {
  const d = D(), map = { d: 'days', y: 'year', b: 'budget' }[kind];
  d[map] = d[map] || {};
  return d[map][key] = d[map][key] || {};
}
function getPath(o, path, def) { let x = o; for (const k of path.split('.')) { if (x == null) return def; x = x[k]; } return x == null ? def : x; }
function setPath(o, path, val) {
  const p = path.split('.'); let x = o;
  for (let i = 0; i < p.length - 1; i++) { if (x[p[i]] == null) x[p[i]] = /^\d+$/.test(p[i + 1]) ? [] : {}; x = x[p[i]]; }
  x[p[p.length - 1]] = val;
}
const fld = (kind, key, path) => `data-f="${kind}|${key}|${path}"`;

// ================= PLAN DEL DÍA =================
const CLIMA = [['sol', '☀️'], ['parcial', '⛅'], ['nube', '☁️'], ['lluvia', '🌧️'], ['viento', '🌬️']];
const ANIMO = [['0', '😍'], ['1', '😊'], ['2', '😐'], ['3', '😟']];
const glass = on => `<svg width="24" height="32" viewBox="0 0 24 32" aria-hidden="true"><path d="M3 3h18l-2.5 25a3 3 0 0 1-3 2.6h-7a3 3 0 0 1-3-2.6z" fill="${on ? '#8FCDF2' : '#fff'}" stroke="#6aa8d8" stroke-width="2" stroke-linejoin="round"/><path d="M5.5 11h13" stroke="#6aa8d8" stroke-width="1.5" opacity=".6"/></svg>`;
const calIcon = `<svg width="22" height="22" viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="18" rx="3" fill="#fff" stroke="#2f2a45" stroke-width="1.6"/><rect x="2" y="4" width="20" height="6" rx="3" fill="#F7B7DD" stroke="#2f2a45" stroke-width="1.6"/><g fill="#8FA8F0"><rect x="6" y="13" width="3" height="3"/><rect x="10.5" y="13" width="3" height="3"/><rect x="15" y="13" width="3" height="3"/><rect x="6" y="17.5" width="3" height="3"/><rect x="10.5" y="17.5" width="3" height="3"/></g></svg>`;

function planDay() { return S.planDay || today(); }
function dayData(date) { const d = D(); return (d.days && d.days[date]) || {}; }
const rows = arr => Array.isArray(arr) ? arr.map(r => r || {}) : [];
function dayTotals(dd) {
  const ing = rows(dd.ing).reduce((s, r) => s + num(r.a), 0), gas = rows(dd.gas).reduce((s, r) => s + num(r.a), 0);
  return { ing, gas, bal: ing - gas };
}

V.plan = () => {
  const date = planDay(), dd = dayData(date), d = D(), dt = parse(date);
  const f = p => fld('d', date, p), val = (p, def = '') => esc(getPath(dd, p, def));
  const lab = (t, cls = '') => `<span class="pl-lab ${cls}">${t}</span>`;
  const opts = (list, cur, act) => `<div class="opt-row">${list.map(o => `<button class="opt ${cur === o[0] ? 'on' : ''}" data-pl="${act}" data-arg="${o[0]}" aria-label="${o[0]}">${o[1]}</button>`).join('')}</div>`;
  const tgl = (path, text, cls = '') => `<button class="tgl ${getPath(dd, path, false) ? 'on' : ''} ${cls}" data-pl="tg" ${f(path)}>${text}</button>`;
  const acts = d.acts.filter(a => a.s <= date && a.e >= date);
  const chip = a => `<button class="achip ${a.st === 'done' ? 'done' : ''}" data-edit="${a.id}" style="background:${biz(a.biz).color}" title="${esc(a.title)}">${C.rangeOf(a)} ${esc(a.title)}</button>`;
  const hourRows = [];
  const outside = acts.filter(a => { const h = parseInt(a.time, 10); return !(h >= 5 && h <= 22); });
  if (outside.length) hourRows.push(`<div class="hr"><b>···</b><div class="cell">${outside.map(chip).join('')}</div></div>`);
  for (let h = 5; h <= 22; h++) {
    const k = pad2(h), mine = acts.filter(a => parseInt(a.time, 10) === h);
    hourRows.push(`<div class="hr"><b>${k}:00</b><div class="cell">${mine.map(chip).join('')}<input class="in-line" ${f('h.t' + k)} value="${val('h.t' + k)}" autocomplete="off"></div></div>`);
  }
  const water = +getPath(dd, 'agua', 0);
  const pomo = String(dd.pomo || '').padEnd(24, '0');
  const money2 = (arr, key, title, cls) => {
    const list = rows(dd[key]), n = Math.max(list.length, 2);
    return `<div>${lab(title, cls)}${Array.from({ length: n }, (_, i) => `<div class="mrow"><input class="in-line n" inputmode="decimal" placeholder="0" ${f(key + '.' + i + '.a')} value="${esc((list[i] || {}).a || '')}" autocomplete="off"><input class="in-line" placeholder="para…" ${f(key + '.' + i + '.t')} value="${esc((list[i] || {}).t || '')}" autocomplete="off"><button class="icon-btn" data-pl="delrow" ${f(key)} data-i="${i}" aria-label="Quitar">✕</button></div>`).join('')}<button class="btn small" data-pl="addrow" ${f(key)} style="margin-top:3px">+ fila</button></div>`;
  };
  const tt = dayTotals(dd);
  return `<section class="paper">
    <div class="pl-head">
      <div><div class="pl-title script">Plan Diario</div><div class="muted">${C.cap(C.longDate(date))}</div></div>
      <div class="pl-date"><button class="btn small" data-pl="day" data-arg="-1" aria-label="Día anterior">‹</button>
        <input type="date" data-pl="setdate" value="${date}"><button class="btn small" data-pl="day" data-arg="1" aria-label="Día siguiente">›</button>
        <button class="btn small ${date === today() ? 'primary' : ''}" data-pl="day" data-arg="0">Hoy</button></div>
    </div>
    <div class="pl-grid">
      <div class="pl-col">
        <div class="pl-sec"><div class="opt-row">${lab('Clima', 'sk')}${CLIMA.map(o => `<button class="opt ${dd.clima === o[0] ? 'on' : ''}" data-pl="clima" data-arg="${o[0]}">${o[1]}</button>`).join('')}</div>
          <div class="opt-row">${lab('Ánimo', 'pk')}${ANIMO.map(o => `<button class="opt ${dd.animo === o[0] ? 'on' : ''}" data-pl="animo" data-arg="${o[0]}">${o[1]}</button>`).join('')}</div>
          <div class="opt-row" style="flex-wrap:nowrap">${lab('Evento', 'yl')}<input class="in-line" ${f('evento')} value="${val('evento')}" placeholder="¿Qué hay hoy?" autocomplete="off"></div></div>
        <div class="pl-sec"><div>${lab('Horario')}</div>${hourRows.join('')}</div>
      </div>
      <div class="pl-col">
        <div class="pl-sec">${lab('Hábitos', 'mt')}
          <div class="opt-row">${tgl('lec.on', 'Lectura')}<span class="muted">pág.</span><input class="in-line" style="width:56px" inputmode="numeric" ${f('lec.pag')} value="${val('lec.pag')}" autocomplete="off"></div>
          <div class="opt-row"><span>Rutina de skin:</span>${tgl('skin.am', 'Mañana')}${tgl('skin.pm', 'Noche')}</div>
          <div><span>Ejercicio</span><div class="opt-row" style="flex-wrap:nowrap"><input class="in-line" placeholder="¿cuál?" ${f('ejer.tipo')} value="${val('ejer.tipo')}" autocomplete="off"><input class="in-line" style="width:90px" placeholder="tiempo" ${f('ejer.tiempo')} value="${val('ejer.tiempo')}" autocomplete="off"></div>
            <input class="in-line" placeholder="Total ejercicios (ej. 5 x 3 reps)" ${f('ejer.total')} value="${val('ejer.total')}" autocomplete="off"></div>
          <div><span>Agua</span><div class="glasses">${Array.from({ length: 8 }, (_, i) => `<button class="glass" data-pl="agua" data-arg="${i}" aria-label="Vaso ${i + 1}">${glass(i < water)}</button>`).join('')}</div></div>
          <div class="opt-row"><span>Aseo:</span>${tgl('aseo.d', 'Diario')}${tgl('aseo.s', 'Semanal')}</div></div>
        <div class="pl-sec">${lab('Presupuesto diario', 'pc')}
          <div class="m2">${money2(null, 'ing', 'Ingresos', 'mt')}${money2(null, 'gas', 'Gastos', 'pk')}</div>
          <div class="tot"><span>Ingresos <span id="t-ing">${money(tt.ing)}</span></span><span>Gastos <span id="t-gas">${money(tt.gas)}</span></span></div>
          <div class="tot ${tt.bal < 0 ? 'neg' : ''}" id="t-balbox"><span>Total del día</span><span id="t-bal">${money(tt.bal)}</span></div></div>
        <div class="pl-sec">${lab('Pomodoro')}
          <div class="pomo">${Array.from({ length: 6 }, (_, r) => `<span>${r % 2 ? "Des 5'" : "Tra 25'"}</span>${Array.from({ length: 4 }, (_, c) => `<button class="circ ${pomo[r * 4 + c] === '1' ? 'on' : ''}" data-pl="pomo" data-arg="${r * 4 + c}" aria-label="Pomodoro"></button>`).join('')}`).join('')}</div></div>
        <div class="pl-sec">${lab('Urgente', 'pk')}<textarea class="ta" ${f('urg')} placeholder="Lo urgente de hoy…">${val('urg')}</textarea>
          ${lab('No urgente')}<textarea class="ta" ${f('nour')} placeholder="Lo importante pero sin prisa…">${val('nour')}</textarea></div>
      </div>
    </div>
    <div class="pl-sec">${lab('Notas del día', 'yl')}<textarea class="ta" ${f('nota')} placeholder="Escribe o dibuja aquí con el lápiz…" style="min-height:90px">${val('nota')}</textarea></div>
  </section>`;
};

// ================= CALENDARIO ANUAL =================
V.year = () => {
  const y = S.year || (S.year = new Date().getFullYear()), d = D();
  const cards = MESES.map((mn, m) => {
    const key = y + '-' + pad2(m + 1), note = (d.year && d.year[key] && d.year[key].t) || '';
    const list = d.acts.filter(a => a.s.slice(0, 7) <= key && a.e.slice(0, 7) >= key).sort((p, q) => p.s.localeCompare(q.s));
    const day = a => (a.s.slice(0, 7) === key ? +a.s.slice(8) : 1);
    return `<div class="yr-card" id="yc-${m}"><h4>${calIcon}<span>${C.cap(mn)}</span></h4>
      <textarea class="ta" ${fld('y', key, 't')} placeholder="Notas del mes…">${esc(note)}</textarea>
      <div class="yr-acts">${list.slice(0, 4).map(a => `<button data-edit="${a.id}" style="border-left-color:${biz(a.biz).color}">${day(a)} · ${esc(a.title)}</button>`).join('')}${list.length > 4 ? `<span class="muted">+${list.length - 4} más</span>` : ''}</div>
      <button class="btn small" data-pl="openmonth" data-arg="${key}">Ver mes</button></div>`;
  }).join('');
  return `<section class="paper">
    <div class="pl-head"><div class="pl-title script">Calendario ${y}</div>
      <div class="pl-date"><button class="btn small" data-pl="year" data-arg="-1">‹</button><span class="script" style="font-size:1.6em">${y}</span><button class="btn small" data-pl="year" data-arg="1">›</button></div></div>
    <div class="mtabs">${MESC.map((t, i) => `<button class="mtab" data-pl="mtab" data-arg="${i}">${t}</button>`).join('')}</div>
    <div class="yr-grid">${cards}</div></section>`;
};

// ================= PRESUPUESTO ANUAL =================
function budgetCells(y) {
  const d = D(); let te = 0, tg = 0, tm = 0; const out = [];
  for (let m = 0; m < 12; m++) {
    const b = (d.budget && d.budget[y + '-' + pad2(m + 1)]) || {}, e = num(b.e), g = num(b.g), mm = num(b.m);
    te += e; tg += g; tm += mm;
    out.push({ m, e, g, bal: e - g, meta: mm, dif: e - g - mm, b });
  }
  return { out, te, tg, tm, tb: te - tg, td: te - tg - tm };
}
V.budget = () => {
  const y = S.year || (S.year = new Date().getFullYear()), c = budgetCells(y);
  const tr = c.out.map(r => {
    const key = y + '-' + pad2(r.m + 1), inp = (p, v) => `<td><input inputmode="decimal" ${fld('b', key, p)} value="${esc(v || '')}" placeholder="0" autocomplete="off"></td>`;
    return `<tr><td class="m">${MESC[r.m]}</td>${inp('e', r.b.e)}${inp('g', r.b.g)}<td class="out ${r.bal < 0 ? 'neg' : ''}" id="bt-bal-${r.m}">${money(r.bal)}</td>${inp('m', r.b.m)}<td class="out ${r.dif < 0 ? 'neg' : ''}" id="bt-dif-${r.m}">${money(r.dif)}</td></tr>`;
  }).join('');
  return `<section class="paper">
    <div class="pl-head"><div class="pl-title script">Presupuesto Anual</div>
      <div class="pl-date"><button class="btn small" data-pl="year" data-arg="-1">‹</button><span class="script" style="font-size:1.6em">${y}</span><button class="btn small" data-pl="year" data-arg="1">›</button></div></div>
    <div class="muted">Anota entradas, gastos y tu meta de ahorro de cada mes; el balance y la diferencia se calculan solos.</div>
    <div class="scroll-x"><table class="bt"><thead><tr><th>Fecha</th><th>Total entradas</th><th>Total gastos</th><th>Balance final</th><th>Meta ahorro</th><th>Diferencia</th></tr></thead>
      <tbody>${tr}<tr class="tt"><td class="m">TOTAL</td><td class="out" id="bt-te">${money(c.te)}</td><td class="out" id="bt-tg">${money(c.tg)}</td><td class="out ${c.tb < 0 ? 'neg' : ''}" id="bt-tb">${money(c.tb)}</td><td class="out" id="bt-tm">${money(c.tm)}</td><td class="out ${c.td < 0 ? 'neg' : ''}" id="bt-td">${money(c.td)}</td></tr></tbody></table></div>
    <div class="opt-row"><button class="btn small primary" data-pl="sumdays">Traer ingresos y gastos del Plan diario</button><span class="small muted">Suma lo anotado día a día en ${y}; no borra lo que ya escribiste en meses sin datos.</span></div>
    <div class="pl-sec">${lab('Notas del año', 'yl')}<textarea class="ta" ${fld('b', y + '-notas', 't')} placeholder="Metas, ideas, recordatorios…">${esc(((D().budget || {})[y + '-notas'] || {}).t || '')}</textarea></div></section>`;
  function lab(t, cls) { return `<span class="pl-lab ${cls || ''}">${t}</span>`; }
};
function refreshBudget() {
  const y = S.year, c = budgetCells(y), set = (id, v, neg) => { const el = document.getElementById(id); if (el) { el.textContent = money(v); el.classList.toggle('neg', !!neg && v < 0); } };
  c.out.forEach(r => { set('bt-bal-' + r.m, r.bal, 1); set('bt-dif-' + r.m, r.dif, 1); });
  set('bt-te', c.te); set('bt-tg', c.tg); set('bt-tb', c.tb, 1); set('bt-tm', c.tm); set('bt-td', c.td, 1);
}

// ================= HÁBITOS =================
const HAB0 = [['h1', 'Lectura'], ['h2', 'Ejercicio'], ['h3', 'Agua (8 vasos)'], ['h4', 'Skin care'], ['h5', 'Aseo']];
V.habits = () => {
  const d = D();
  if (!d.habits || !d.habits.length) { d.habits = HAB0.map(h => ({ id: h[0], name: h[1] })); C.commit(null, true); }
  const start = C.weekStartOf(S.habDay || today()), days = Array.from({ length: 7 }, (_, i) => addDays(start, i)), t = today();
  const log = date => ((d.hlog && d.hlog[date] && d.hlog[date].ids) || []);
  const head = `<span></span>${days.map((x, i) => `<div class="hd" style="${x === t ? 'background:var(--pink);border-radius:8px' : ''}">${DIAI[i]}<br><small>${+x.slice(8)}</small></div>`).join('')}<span></span>`;
  const body = d.habits.map(h => {
    let n = 0;
    const cells = days.map(x => { const on = log(x).includes(h.id); if (on) n++; return `<button class="circ gn ${on ? 'on' : ''}" data-pl="hab" data-d="${x}" data-h="${h.id}" aria-label="${esc(h.name)} ${x}"></button>`; }).join('');
    return `<div class="hn"><button class="icon-btn" data-pl="delhab" data-h="${h.id}" aria-label="Quitar hábito" style="width:20px;height:20px;font-size:10px">✕</button><span title="${esc(h.name)}">${esc(h.name)}</span></div>${cells}<span class="pc">${Math.round(n / 7 * 100)}%</span>`;
  }).join('');
  return `<section class="paper">
    <div class="pl-head"><div><div class="pl-title script">Hábitos</div><div class="muted">Semana del ${lbl(start)} al ${lbl(days[6])}</div></div>
      <div class="pl-date"><button class="btn small" data-pl="week" data-arg="-1">‹</button><button class="btn small primary" data-pl="week" data-arg="0">Esta semana</button><button class="btn small" data-pl="week" data-arg="1">›</button></div></div>
    <div class="pl-sec"><div class="hb">${head}${body}</div></div>
    <div class="opt-row" style="flex-wrap:nowrap"><input class="inp" id="habIn" placeholder="Nuevo hábito (ej. Meditar)" maxlength="40" style="flex:1"><button class="btn primary small" data-pl="addhab">Agregar</button></div></section>`;
};

// ================= acciones (clic) =================
const touch = o => { o.u = now(); return o; };
document.addEventListener('click', e => {
  const t = e.target.closest('[data-pl]'); if (!t || t.tagName === 'INPUT') return;
  const a = t.dataset.pl, arg = t.dataset.arg, d = D();
  if (a === 'day') { S.planDay = arg === '0' ? today() : addDays(planDay(), +arg); return C.render(); }
  if (a === 'year') { S.year = (S.year || new Date().getFullYear()) + +arg; return C.render(); }
  if (a === 'week') { S.habDay = arg === '0' ? today() : addDays(S.habDay || today(), 7 * +arg); return C.render(); }
  if (a === 'mtab') { const el = document.getElementById('yc-' + arg); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (a === 'openmonth') { S.tab = 'cal'; S.calMode = 'Mes'; S.calAnchor = arg + '-01'; return C.render(); }
  const date = planDay();
  if (a === 'clima' || a === 'animo') { const o = root('d', date); o[a] = o[a] === arg ? '' : arg; touch(o); return C.commit(null); }
  if (a === 'tg') { const [k, key, path] = t.dataset.f.split('|'), o = root(k, key); setPath(o, path, !getPath(o, path, false)); touch(o); return C.commit(null); }
  if (a === 'agua') { const o = root('d', date), n = +arg + 1; o.agua = +o.agua === n ? n - 1 : n; touch(o); return C.commit(null); }
  if (a === 'pomo') { const o = root('d', date), p = String(o.pomo || '').padEnd(24, '0').split(''), i = +arg; p[i] = p[i] === '1' ? '0' : '1'; o.pomo = p.join(''); touch(o); return C.commit(null); }
  if (a === 'addrow' || a === 'delrow') {
    const [k, key, path] = t.dataset.f.split('|'), o = root(k, key), arr = Array.isArray(o[path]) ? o[path] : (o[path] = []);
    if (a === 'addrow') { while (arr.length < 2) arr.push({}); arr.push({ a: '', t: '' }); } else arr.splice(+t.dataset.i, 1);
    touch(o); return C.commit(null);
  }
  if (a === 'sumdays') {
    const y = S.year || new Date().getFullYear(); let n = 0;
    for (let m = 0; m < 12; m++) {
      const key = y + '-' + pad2(m + 1); let e = 0, g = 0;
      Object.keys(d.days || {}).filter(k => k.startsWith(key)).forEach(k => { const tt = dayTotals(d.days[k]); e += tt.ing; g += tt.gas; });
      if (e || g) { const b = root('b', key); b.e = String(e); b.g = String(g); touch(b); n++; }
    }
    C.toast(n ? 'Listo: se sumaron ' + n + ' meses del Plan diario' : 'No hay ingresos ni gastos anotados en el Plan diario de ' + y);
    return C.commit(null);
  }
  if (a === 'hab') { d.hlog = d.hlog || {}; const o = d.hlog[t.dataset.d] = d.hlog[t.dataset.d] || { ids: [] }, i = o.ids.indexOf(t.dataset.h); if (i >= 0) o.ids.splice(i, 1); else o.ids.push(t.dataset.h); touch(o); return C.commit(null); }
  if (a === 'addhab') {
    const el = $('#habIn'), n = el && el.value.trim(); if (!n) return;
    if (d.habits.some(h => h.name.toLowerCase() === n.toLowerCase())) return C.toast('Ese hábito ya existe');
    d.habits.push({ id: 'h' + Date.now().toString(36) + Math.random().toString(36).slice(2, 4), name: n }); return C.commit(null);
  }
  if (a === 'delhab') { const h = d.habits.find(x => x.id === t.dataset.h); if (!h || !confirm('¿Quitar el hábito “' + h.name + '”?')) return; d.habits = d.habits.filter(x => x !== h); return C.commit(null); }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.dataset && t.dataset.pl === 'setdate' && t.value) { S.planDay = t.value; C.render(); }
});
// ---- escribir en cualquier campo: se guarda sin repintar la pantalla ----
document.addEventListener('input', e => {
  const t = e.target; if (!t.dataset || !t.dataset.f) return;
  const [k, key, path] = t.dataset.f.split('|'), o = root(k, key);
  setPath(o, path, t.value); touch(o); C.commit(null, true);
  if (k === 'd') { const tt = dayTotals(o), set = (id, v) => { const el = document.getElementById(id); if (el) el.textContent = money(v); }; set('t-ing', tt.ing); set('t-gas', tt.gas); set('t-bal', tt.bal); const bx = document.getElementById('t-balbox'); if (bx) bx.classList.toggle('neg', tt.bal < 0); }
  if (k === 'b') refreshBudget();
});

// ================= LÁPIZ DIGITAL =================
const COLORS = ['#3d3560', '#E86FB3', '#8F7CF0', '#4DB38F', '#F2A65A', '#4F9FE0', '#E8566B'];
const ink = { on: false, tool: 'pen', color: COLORS[0], w: 3, cv: null, lv: null, cur: null, penSeen: false, palm: true, ro: null };
try { const p = JSON.parse(localStorage.getItem('croni.pref.ink')); if (p) Object.assign(ink, { tool: p.tool || 'pen', color: p.color || ink.color, w: p.w || 3 }); } catch (e) {}
const savePref = () => { try { localStorage.setItem('croni.pref.ink', JSON.stringify({ tool: ink.tool, color: ink.color, w: ink.w })); } catch (e) {} };
const cache = new WeakMap();
function pts(s) { let p = cache.get(s); if (!p) { p = s.d.split(' ').map(t => { const q = t.split(','); return [+q[0], +q[1]]; }); cache.set(s, p); } return p; }
function page(create) { const d = D(); if (!d.ink) d.ink = {}; const k = C.pageKey(); if (!d.ink[k] && create) d.ink[k] = { s: [] }; return d.ink[k]; }
function path(ctx, p, w) {
  ctx.beginPath(); ctx.moveTo(p[0][0] * w, p[0][1]);
  if (p.length === 1) ctx.lineTo(p[0][0] * w + .01, p[0][1]);
  else { for (let i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0] * w, p[i][1], (p[i][0] + p[i + 1][0]) / 2 * w, (p[i][1] + p[i + 1][1]) / 2); const l = p[p.length - 1]; ctx.lineTo(l[0] * w, l[1]); }
}
function drawStroke(ctx, w, p, k, c, lw) {
  ctx.save(); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = c;
  if (k === 'h') { ctx.globalAlpha = .38; ctx.lineWidth = lw * 5; ctx.globalCompositeOperation = 'multiply'; } else ctx.lineWidth = lw;
  path(ctx, p, w); ctx.stroke(); ctx.restore();
}
const size = () => { const v = $('#view'); return { w: v.clientWidth, h: Math.min(8000, v.offsetHeight) }; };
function redraw() {
  if (!ink.cv) return; const { w, h } = size(), ctx = ink.cv.getContext('2d'); ctx.clearRect(0, 0, w, h);
  const pg = page(false); if (!pg) return;
  pg.s.forEach(s => drawStroke(ctx, w, pts(s), s.k, s.c, s.w));
}
function fit() {
  if (!ink.cv) return; const { w, h } = size(), dpr = Math.min(2, window.devicePixelRatio || 1);
  [ink.cv, ink.lv].forEach(c => { c.width = Math.round(w * dpr); c.height = Math.round(h * dpr); c.style.height = h + 'px'; c.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0); });
  redraw();
}
function pt(e) { const r = ink.cv.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, e.clientY - r.top]; }
function eraseAt(p) {
  const pg = page(false); if (!pg) return false; const { w } = size(); let hit = false;
  pg.s = pg.s.filter(s => { const near = pts(s).some(q => { const dx = (q[0] - p[0]) * w, dy = q[1] - p[1]; return dx * dx + dy * dy < 14 * 14; }); if (near) hit = true; return !near; });
  if (hit) redraw(); return hit;
}
function onDown(e) {
  if (!ink.on) return;
  if (e.pointerType === 'pen') ink.penSeen = true;
  if (e.pointerType === 'touch' && ink.penSeen && ink.palm) return; // palma apoyada: se ignora
  e.preventDefault(); try { ink.cv.setPointerCapture(e.pointerId); } catch (x) {}
  const p = pt(e);
  if (ink.tool === 'eraser') { ink.cur = { erase: true, hit: false }; ink.cur.hit = eraseAt(p) || ink.cur.hit; }
  else ink.cur = { k: ink.tool === 'hl' ? 'h' : 'p', c: ink.color, w: ink.w, p: [p] };
}
function onMove(e) {
  const c = ink.cur; if (!c) return;
  const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e], { w } = size();
  for (const ev of (evs.length ? evs : [e])) {
    const p = pt(ev);
    if (c.erase) { if (eraseAt(p)) c.hit = true; continue; }
    const l = c.p[c.p.length - 1], dx = (p[0] - l[0]) * w, dy = p[1] - l[1];
    if (dx * dx + dy * dy >= .7) c.p.push(p);
  }
  if (!c.erase) { const ctx = ink.lv.getContext('2d'), { h } = size(); ctx.clearRect(0, 0, w, h); drawStroke(ctx, w, c.p, c.k, c.c, c.w); }
}
function onUp() {
  const c = ink.cur; if (!c) return; ink.cur = null;
  if (c.erase) { if (c.hit) { const pg = page(false); if (pg) touch(pg); C.commit(null, true); } return; }
  const { w, h } = size(); ink.lv.getContext('2d').clearRect(0, 0, w, h);
  const pg = page(true), s = { k: c.k, c: c.c, w: c.w, d: c.p.map(q => q[0].toFixed(3) + ',' + Math.round(q[1])).join(' ') };
  pg.s.push(s); touch(pg); drawStroke(ink.cv.getContext('2d'), w, pts(s), s.k, s.c, s.w); C.commit(null, true);
  try { if (JSON.stringify(D().ink).length > 3e6) C.toast('Hay mucho dibujo guardado; si se pone lenta, borra hojas viejas.'); } catch (x) {}
}
function paintBar() {
  const b = $('#inkBar'); if (!b) return; b.hidden = !ink.on;
  const tb = (id, ic, t) => `<button class="${ink.tool === id ? 'on' : ''}" data-ink="tool" data-v="${id}" title="${t}">${ic}</button>`;
  b.innerHTML = tb('pen', '🖊️', 'Pluma') + tb('hl', '🖍️', 'Resaltador') + tb('eraser', '🧽', 'Borrador') + '<span class="sep"></span>' +
    COLORS.map(c => `<button class="sw ${ink.color === c ? 'on' : ''}" data-ink="color" data-v="${c}" style="background:${c}" aria-label="Color"></button>`).join('') + '<span class="sep"></span>' +
    [[2, '·'], [4, '•'], [7, '●']].map(s => `<button class="${ink.w === s[0] ? 'on' : ''}" data-ink="w" data-v="${s[0]}" title="Grosor">${s[1]}</button>`).join('') + '<span class="sep"></span>' +
    `<button data-ink="undo" title="Deshacer">↩</button><button data-ink="clear" title="Borrar la hoja">🗑</button><button class="${ink.palm ? 'on' : ''}" data-ink="palm" title="Ignorar la palma de la mano">🖐</button><button data-ink="up" title="Subir">↑</button><button data-ink="down" title="Bajar">↓</button><button data-ink="off" title="Salir del lápiz">✕</button>`;
}
function setInk(on) { ink.on = on; document.body.classList.toggle('ink-on', on); const f = $('#inkFab'); if (f) f.classList.toggle('on', on); paintBar(); }
document.addEventListener('click', e => {
  const t = e.target.closest('[data-ink],#inkFab'); if (!t) return;
  if (t.id === 'inkFab') return setInk(!ink.on);
  const a = t.dataset.ink, v = t.dataset.v;
  if (a === 'tool') { ink.tool = v; savePref(); return paintBar(); }
  if (a === 'color') { ink.color = v; if (ink.tool === 'eraser') ink.tool = 'pen'; savePref(); return paintBar(); }
  if (a === 'w') { ink.w = +v; savePref(); return paintBar(); }
  if (a === 'palm') { ink.palm = !ink.palm; return paintBar(); }
  if (a === 'off') return setInk(false);
  if (a === 'up' || a === 'down') return window.scrollBy({ top: (a === 'up' ? -1 : 1) * innerHeight * .7, behavior: 'smooth' });
  const pg = page(false);
  if (a === 'undo') { if (pg && pg.s.length) { pg.s.pop(); touch(pg); redraw(); C.commit(null, true); } return; }
  if (a === 'clear') { if (pg && pg.s.length && confirm('¿Borrar todo el dibujo de esta hoja?')) { pg.s = []; touch(pg); redraw(); C.commit(null, true); } return; }
});
// Se llama después de pintar cada pantalla: coloca el lienzo del lápiz encima de la hoja.
C.afterRender = () => {
  const f = $('#inkFab'); if (f) f.hidden = false;
  const v = $('#view'); if (!v) return;
  ink.cv = document.createElement('canvas'); ink.cv.className = 'ink-cv';
  ink.lv = document.createElement('canvas'); ink.lv.className = 'ink-cv'; ink.lv.style.pointerEvents = 'none'; ink.lv.style.zIndex = 3;
  v.appendChild(ink.cv); v.appendChild(ink.lv);
  ['pointerdown'].forEach(n => ink.cv.addEventListener(n, onDown));
  ink.cv.addEventListener('pointermove', onMove); ink.cv.addEventListener('pointerup', onUp); ink.cv.addEventListener('pointercancel', onUp);
  ink.cv.addEventListener('contextmenu', ev => ink.on && ev.preventDefault());
  fit();
  if (!ink.ro && window.ResizeObserver) { ink.ro = new ResizeObserver(() => { cancelAnimationFrame(ink.raf); ink.raf = requestAnimationFrame(fit); }); ink.ro.observe(v); }
  paintBar();
};
// Mientras se dibuja o se escribe, la sincronización en segundo plano no repinta la pantalla.
C.busy = () => !!ink.cur || (document.activeElement && /^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName) && !!document.activeElement.closest('#view'));
})();
