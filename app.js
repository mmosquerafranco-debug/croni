(function () {
'use strict';
const $ = s => document.querySelector(s);
const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WD = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const QCOL = { hacer: '#BDE8CC', programar: '#FBE7A1', delegar: '#FFD9B8', eliminar: '#F8B9C5' };
const QNAME = { programar: 'Programar', hacer: 'Hacer', eliminar: 'Eliminar', delegar: 'Delegar' };
const ST = ['todo', 'doing', 'done'], SL = { todo: 'Por hacer', doing: 'En curso', done: 'Hecho' };
const LEADS = { '10 min': 10, '1 hora': 60, '1 día': 1440 };
const PALETTE = ['#F5A9D6', '#B9A8F5', '#F6D77E', '#9ED9B0', '#8FCDF2', '#FFB38A'];
const TABS = [['hoy', 'Hoy'], ['plan', 'Plan del día'], ['crono', 'Cronograma'], ['cal', 'Calendario'], ['year', 'Año'], ['kanban', 'Tablero'], ['matriz', 'Matriz'], ['notas', 'Notas'], ['habits', 'Hábitos'], ['budget', 'Presupuesto'], ['insights', 'Insights'], ['share', 'Compartir']];
const NOBIZ = new Set(['share', 'plan', 'year', 'budget', 'habits', 'notas']); // páginas que funcionan sin negocios
const PERSONAL = new Set(['plan', 'year', 'budget', 'habits']); // en estas no se muestran los filtros de negocio
// Clave de "hoja" para el lápiz y los stickers de cada pantalla (cada día / año / semana tiene su propia hoja).
const pad2 = n => String(n).padStart(2, '0');
function weekStartOf(iso) { const d = new Date(iso + 'T00:00:00'); d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }
function pageKey() {
  const t = S.tab;
  if (t === 'plan') return 'plan:' + (S.planDay || today());
  if (t === 'year' || t === 'budget') return t + ':' + (S.year || new Date().getFullYear());
  if (t === 'habits') return 'habits:' + weekStartOf(S.habDay || today());
  if (t === 'cal') return 'cal:' + S.calAnchor.slice(0, 7) + ':' + S.calMode;
  if (t === 'hoy') return 'hoy:' + today();
  return t;
}

// ---------- stickers (ilustraciones propias en SVG, estilo plano con ojitos) ----------
const E_ = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="#111" stroke-width="1.6"/><circle cx="${x + r * .25}" cy="${y + r * .15}" r="${r * .45}" fill="#111"/>`;
const eyes_ = (cx, y, gap, r) => E_(cx - gap, y, r) + E_(cx + gap, y, r);
const L_ = 'stroke="#111" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const STK = {
  sobre: `<rect x="6" y="14" width="52" height="38" rx="7" fill="#F781D8" ${L_}/><path d="M8 18L32 36 56 18" fill="none" ${L_}/>${eyes_(32, 40, 8, 5)}`,
  monedas: [46, 36, 26].map(y => `<path d="M12 ${y}v-6a20 7 0 0 1 40 0v6a20 7 0 0 1-40 0z" fill="#F7D981" ${L_}/>`).join('') + `<ellipse cx="32" cy="20" rx="20" ry="7" fill="#FFE9A8" ${L_}/>${eyes_(32, 19, 6, 4)}`,
  trofeo: `<path d="M18 14h-8q0 12 10 14M46 14h8q0 12-10 14" fill="none" ${L_}/><path d="M18 10h28v16q0 12-14 14-14-2-14-14z" fill="#F7D981" ${L_}/><path d="M32 40v8" ${L_}/><rect x="22" y="48" width="20" height="7" rx="2" fill="#B4A4F9" ${L_}/>${eyes_(32, 24, 6, 4.5)}`,
  reloj: `<rect x="27" y="6" width="10" height="6" rx="2" fill="#B4A4F9" ${L_}/><circle cx="32" cy="36" r="22" fill="#fff" ${L_}/><path d="M32 36V22M32 36l9 5" fill="none" ${L_}/><circle cx="32" cy="36" r="2.5" fill="#111"/><path d="M3 28h8M1 37h9M4 46h7" ${L_}/>`,
  nota: `<path d="M14 8h26l11 11v35H14z" fill="#F7D981" ${L_}/><path d="M40 8v11h11" fill="#FFE9A8" ${L_}/><path d="M20 24h12M20 30h20" fill="none" ${L_}/>${eyes_(31, 42, 7, 5)}`,
  corazon: `<path d="M32 54C10 38 8 22 18 14c7-5 13-1 14 5 1-6 7-10 14-5 10 8 8 24-14 40z" fill="#F781D8" ${L_}/>${eyes_(32, 30, 7, 5)}`,
  estrella: `<path d="M32 6l7.5 16 17.5 2-13 12 3.5 17L32 44l-15.5 9L20 36 7 24l17.5-2z" fill="#F7D981" ${L_}/>${eyes_(32, 31, 6, 4.5)}`,
  avion: `<path d="M6 30L58 8 44 56 31 38z" fill="#DDD6FB" ${L_}/><path d="M31 38L58 8" fill="none" ${L_}/><path d="M31 38l-2 14 8-9" fill="#B4A4F9" ${L_}/>`,
  dado: `<rect x="10" y="10" width="44" height="44" rx="10" fill="#fff" ${L_}/><circle cx="23" cy="23" r="4" fill="#F781D8"/><circle cx="32" cy="32" r="4" fill="#F781D8"/><circle cx="41" cy="41" r="4" fill="#F781D8"/><circle cx="41" cy="23" r="4" fill="#111"/><circle cx="23" cy="41" r="4" fill="#111"/>`,
  alerta: `<path d="M8 10h48v32H30L18 54V42H8z" fill="#B4A4F9" ${L_}/><text x="32" y="36" text-anchor="middle" font-size="26" font-weight="700" font-family="Poppins,sans-serif" fill="#111">!!</text>`,
  idea: `<path d="M32 3v4M10 12l3 3M54 12l-3 3" fill="none" ${L_}/><circle cx="32" cy="26" r="16" fill="#F7D981" ${L_}/><path d="M25 42h14v8a4 4 0 0 1-4 4h-6a4 4 0 0 1-4-4z" fill="#DDD6FB" ${L_}/>${eyes_(32, 25, 6, 4.5)}`,
  bandera: `<path d="M16 8v50" ${L_}/><path d="M16 10h34l-8 10 8 10H16z" fill="#F781D8" ${L_}/>${eyes_(31, 20, 5, 3.5)}`,
  peon: `<circle cx="32" cy="16" r="10" fill="#B4A4F9" ${L_}/><path d="M32 26L16 56h32z" fill="#B4A4F9" ${L_}/><rect x="22" y="13" width="20" height="6" rx="3" fill="#fff" ${L_}/><circle cx="30" cy="16" r="2" fill="#111"/><circle cx="38" cy="16" r="2" fill="#111"/>`,
  listo: `<circle cx="32" cy="32" r="22" fill="#9ED88E" ${L_}/><path d="M21 33l8 8 15-17" fill="none" stroke="#111" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
  ,flor: `<g fill="#F7B7DD" ${L_}><circle cx="32" cy="15" r="10"/><circle cx="48" cy="27" r="10"/><circle cx="42" cy="46" r="10"/><circle cx="22" cy="46" r="10"/><circle cx="16" cy="27" r="10"/></g><circle cx="32" cy="32" r="10" fill="#FBE7A1" ${L_}/>${eyes_(32, 32, 4.5, 3.2)}`,
  cafe: `<path d="M44 26h4a7 7 0 0 1 0 14h-4" fill="none" ${L_}/><path d="M10 22h36v16a14 14 0 0 1-14 14h-8a14 14 0 0 1-14-14z" fill="#FFD3B5" ${L_}/><path d="M8 57h40" ${L_}/><path d="M22 7c-3 4 3 5 0 10M32 7c-3 4 3 5 0 10" fill="none" ${L_}/>${eyes_(28, 36, 6, 4)}`,
  pastel: `<path d="M12 30h40v22a3 3 0 0 1-3 3H15a3 3 0 0 1-3-3z" fill="#FFD3B5" ${L_}/><path d="M10 30c0-8 8-10 11-6 3-5 9-5 11 0 3-5 11-4 12 2 5-2 9 2 9 4z" fill="#FFE3F2" ${L_}/><circle cx="32" cy="16" r="4" fill="#E8566B" ${L_}/>${eyes_(32, 44, 7, 4.2)}`,
  libro: `<path d="M6 14q13-4 26 3v35q-13-7-26-3z" fill="#E9E3FC" ${L_}/><path d="M58 14q-13-4-26 3v35q13-7 26-3z" fill="#CDBEF9" ${L_}/><path d="M12 24q8-2 14 1M12 32q8-2 14 1M38 25q6-3 14-1M38 33q6-3 14-1" fill="none" ${L_}/>`,
  pesa: `<path d="M16 32h32" stroke="#2f2a45" stroke-width="5" stroke-linecap="round"/><rect x="8" y="20" width="9" height="24" rx="3" fill="#CDBEF9" ${L_}/><rect x="47" y="20" width="9" height="24" rx="3" fill="#CDBEF9" ${L_}/><rect x="2" y="25" width="6" height="14" rx="2" fill="#F7B7DD" ${L_}/><rect x="56" y="25" width="6" height="14" rx="2" fill="#F7B7DD" ${L_}/>`,
  gota: `<path d="M32 6C32 6 14 28 14 40a18 18 0 0 0 36 0C50 28 32 6 32 6z" fill="#8FCDF2" ${L_}/><path d="M22 40q0-6 4-10" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/>${eyes_(34, 42, 6, 4.2)}`,
  luna: `<path d="M40 8a24 24 0 1 0 16 38A20 20 0 0 1 40 8z" fill="#FBE7A1" ${L_}/>${eyes_(28, 34, 5, 3.4)}`,
  sol: `<path d="M32 3v8M32 53v8M3 32h8M53 32h8M11 11l6 6M47 47l6 6M11 53l6-6M47 17l6-6" fill="none" ${L_}/><circle cx="32" cy="32" r="15" fill="#FBE7A1" ${L_}/>${eyes_(32, 32, 5.5, 3.8)}`,
  nube: `<path d="M18 46a12 12 0 0 1-1-24 16 16 0 0 1 30 3 10 10 0 0 1 0 21z" fill="#D6EBFC" ${L_}/>${eyes_(32, 36, 7, 4.4)}`,
  regalo: `<rect x="10" y="26" width="44" height="28" rx="3" fill="#F7B7DD" ${L_}/><rect x="8" y="20" width="48" height="10" rx="3" fill="#FFE3F2" ${L_}/><path d="M32 20v34" ${L_}/><path d="M32 20c-4-10-14-10-12-4s8 4 12 4zM32 20c4-10 14-10 12-4s-8 4-12 4z" fill="#FBE7A1" ${L_}/>`,
  pizza: `<path d="M8 14q24-10 48 0L32 58z" fill="#FBE7A1" ${L_}/><path d="M8 14q24-10 48 0" fill="none" stroke="#FFD3B5" stroke-width="5"/><circle cx="26" cy="26" r="4" fill="#F8B9C5" ${L_}/><circle cx="38" cy="28" r="4" fill="#F8B9C5" ${L_}/><circle cx="32" cy="42" r="3.5" fill="#F8B9C5" ${L_}/>`,
  maleta: `<path d="M24 18v-6a3 3 0 0 1 3-3h10a3 3 0 0 1 3 3v6" fill="none" ${L_}/><rect x="8" y="18" width="48" height="34" rx="6" fill="#8FCDF2" ${L_}/><path d="M8 32h48" ${L_}/><rect x="28" y="28" width="8" height="8" rx="2" fill="#FBE7A1" ${L_}/>`
};
const STKN = { sobre: 'Correo', monedas: 'Pagos', trofeo: 'Logro', reloj: 'Urgente', nota: 'Nota', corazon: 'Favorito', estrella: 'Destacado', avion: 'Viaje', dado: 'Suerte', alerta: 'Aviso', idea: 'Idea', bandera: 'Meta', peon: 'Persona', listo: 'Listo', flor: 'Flor', cafe: 'Café', pastel: 'Pastel', libro: 'Libro', pesa: 'Ejercicio', gota: 'Agua', luna: 'Noche', sol: 'Sol', nube: 'Nube', regalo: 'Regalo', pizza: 'Pizza', maleta: 'Viaje' };
const stkOne = (s, from, n, attached) => `<div class="stk ${S.stkSel === s.id ? 'sel' : ''}" data-stk-id="${s.id}" title="${esc(STKN[s.k] || '')}" style="left:${(diff(s.d, from) + .5) / n * 100}%;top:${attached ? -4 : s.y}px">${stkSvg(s.k, 46)}${S.stkSel === s.id ? `<button class="x" data-stk-del="${s.id}" aria-label="Quitar sticker">✕</button>` : ''}</div>`;
const stkSvg = (k, size) => `<svg viewBox="0 0 64 64" width="${size || 46}" height="${size || 46}" aria-hidden="true">${STK[k] || ''}</svg>`;

// ---------- fechas (todas como 'YYYY-MM-DD') ----------
const pad = n => String(n).padStart(2, '0');
const toISO = d => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const parse = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const today = () => toISO(new Date());
// Hora de fin: si una actividad no la tiene (las anteriores), se asume 1 hora de duración.
const addMin = (t, m) => { const [h, mi] = String(t || '09:00').split(':').map(Number), v = Math.min(23 * 60 + 59, h * 60 + mi + m); return pad2(Math.floor(v / 60)) + ':' + pad2(v % 60); };
const endOf = a => (a.tend && a.tend > a.time ? a.tend : addMin(a.time, 60));
const rangeOf = a => a.time + '–' + endOf(a);
const addDays = (iso, n) => { const d = parse(iso); d.setDate(d.getDate() + n); return toISO(d); };
const diff = (a, b) => Math.round((parse(a) - parse(b)) / 864e5);
const lbl = iso => { const d = parse(iso); return d.getDate() + '/' + (d.getMonth() + 1); };
const longDate = iso => { const d = parse(iso); return DIAS[d.getDay()] + ' ' + d.getDate() + ' de ' + MESES[d.getMonth()]; };
const cap = s => s.charAt(0).toUpperCase() + s.slice(1);
const nowStamp = () => { const d = new Date(); return toISO(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()); };

// Preferencia de letra (se guarda solo en este dispositivo)
try { document.documentElement.dataset.font = localStorage.getItem('croni.pref.font') || 'mano'; } catch (e) { document.documentElement.dataset.font = 'mano'; }
// ---------- estado ----------
const LS = 'croni.v1';
const CORE = {}; // lo que se comparte con planner.js (páginas personales y lápiz)
let S = { tab: 'hoy', biz: null, calMode: 'Mes', calAnchor: today(), digestWeek: false, openQ: null, user: null, mode: null, sync: 'local', dirty: false };
let D = null; // datos del usuario
let saveTimer = null;

function demo() {
  const t = today(), a = n => addDays(t, n);
  return {
    v: 1, nid: 20,
    bizs: [{ id: 'a', name: 'Café Luna', color: '#F781D8' }, { id: 'b', name: 'Estudio Brisa', color: '#B4A4F9' }, { id: 'c', name: 'Tienda Sol', color: '#F7D981' }],
    acts: [
      { id: 1, title: 'Pagar proveedores', biz: 'a', s: a(-2), e: a(-2), time: '09:00', q: 'hacer', st: 'todo', lead: '1 día', rep: 'Mensual', tags: ['pagos'], subs: [] },
      { id: 2, title: 'Reunión con cliente', biz: 'b', s: a(0), e: a(0), time: '10:30', q: 'hacer', st: 'doing', lead: '1 hora', rep: 'No', tags: [], subs: [] },
      { id: 3, title: 'Inventario semanal', biz: 'c', s: a(0), e: a(1), time: '10:30', q: 'programar', st: 'todo', lead: '1 día', rep: 'Semanal', tags: [], subs: [{ t: 'Contar estantes', d: true }, { t: 'Actualizar planilla', d: false }] },
      { id: 4, title: 'Enviar cotización', biz: 'a', s: a(0), e: a(0), time: '16:00', q: 'delegar', st: 'done', lead: '10 min', rep: 'No', tags: [], subs: [] },
      { id: 5, title: 'Campaña de redes', biz: 'b', s: a(1), e: a(5), time: '09:00', q: 'programar', st: 'doing', lead: '1 día', rep: 'No', tags: ['marketing'], subs: [] },
      { id: 6, title: 'Renovar permiso municipal', biz: 'c', s: a(3), e: a(3), time: '12:00', q: 'hacer', st: 'todo', lead: '1 día', rep: 'No', tags: [], subs: [] },
      { id: 7, title: 'Rediseñar menú', biz: 'a', s: a(4), e: a(9), time: '11:00', q: 'programar', st: 'todo', lead: '1 día', rep: 'No', tags: [], subs: [] },
      { id: 8, title: 'Revisar redes viejas', biz: 'b', s: a(2), e: a(2), time: '15:00', q: 'eliminar', st: 'todo', lead: '1 hora', rep: 'No', tags: [], subs: [] },
      { id: 9, title: 'Cierre de caja', biz: 'c', s: a(6), e: a(6), time: '18:00', q: 'delegar', st: 'todo', lead: '1 hora', rep: 'Diaria', tags: [], subs: [] }
    ],
    notes: [{ id: 1, text: 'Idea: combo desayuno + cowork' }, { id: 2, text: 'Preguntar precio del nuevo proveedor' }],
    people: [], log: [], done: [], snooze: {}
  };
}
const blank = () => ({ v: 1, nid: 1, bizs: [], acts: [], notes: [], people: [], log: [], done: [], snooze: {} });

function localLoad() { try { return JSON.parse(localStorage.getItem(LS)); } catch (e) { return null; } }
function localSave() { try { localStorage.setItem(LS, JSON.stringify(D)); } catch (e) {} }

// ---------- persistencia + sincronización con Drive ----------
function setSync(s) { S.sync = s; paintSync(); }
function paintSync() {
  const m = { local: ['#aaa', 'Solo en este dispositivo'], ok: ['#3fbf5f', 'Sincronizado con Drive'], pending: ['#F7B500', 'Pendiente de sincronizar'], saving: ['#F7B500', 'Guardando…'], offline: ['#F7B500', 'Sin conexión · se sincroniza al volver'], conflict: ['#e0386b', 'Conflicto: otra persona editó'], err: ['#e0386b', 'Error al sincronizar'] }[S.sync];
  $('#syncDot').style.background = m[0]; $('#syncText').textContent = m[1];
}
function commit(logMsg, quiet) {
  if (logMsg && S.mode === 'drive') D.log.unshift(nowStamp() + ' · ' + (S.user ? S.user.name : 'Tú') + ' ' + logMsg);
  else if (logMsg) D.log.unshift(nowStamp() + ' · ' + logMsg);
  D.log = D.log.slice(0, 200);
  D.updated = new Date().toISOString();
  if (quiet) { clearTimeout(S.qt); S.qt = setTimeout(localSave, 250); } else localSave();
  setDirty(true); S.rev = (S.rev || 0) + 1;
  if (S.mode === 'drive') { setSync(navigator.onLine ? 'pending' : 'offline'); clearTimeout(saveTimer); saveTimer = setTimeout(push, 1500); }
  if (!quiet) render();
}
// Repintado desde la sincronización en segundo plano: si la persona está escribiendo o dibujando, espera a que termine.
function renderBg() { if (CORE.busy && CORE.busy()) S.pendingRender = true; else render(); }
document.addEventListener('focusout', () => setTimeout(() => { if (S.pendingRender && !(CORE.busy && CORE.busy())) { S.pendingRender = false; render(); } }, 80));
window.addEventListener('pagehide', () => { try { clearTimeout(S.qt); if (D) localSave(); } catch (e) {} });
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'hidden') { try { clearTimeout(S.qt); if (D) localSave(); } catch (e) {} } });
// "Hay cambios sin subir a Drive" se recuerda aunque se cierre la app, para no pisarlos al volver a abrir.
const DK = LS + '.dirty';
// Borra lo guardado en este navegador (datos, sesión, usuario). Se usa al cerrar sesión o al entrar otra persona.
function clearLocal() { try { Object.keys(localStorage).filter(k => k === LS || k.startsWith(LS + '.')).forEach(k => localStorage.removeItem(k)); } catch (e) {} }
function setDirty(v) { S.dirty = v; try { v ? localStorage.setItem(DK, '1') : localStorage.removeItem(DK); } catch (e) {} }
function needAuth(v) { S.needAuth = v; if (v) setSync('pending'); render(); }

// Une los cambios locales sin subir con lo que hay en Drive, sin perder nada de ninguno de los dos.
const BK = LS + '.base';
function saveBase() { try { localStorage.setItem(BK, JSON.stringify(D)); } catch (e) {} }
function merge(local, remote) {
  let base = null; try { base = JSON.parse(localStorage.getItem(BK)); } catch (e) {}
  const R =JSON.parse(JSON.stringify(remote)), idmap = {}, bmap = {};
  R.bizs = R.bizs || []; R.acts = R.acts || []; R.notes = R.notes || []; R.done = R.done || []; R.log = R.log || []; R.nid = R.nid || 1;
  // Lo que se borró aquí desde la última sincronización (y sigue en Drive) también se borra en Drive, no resucita.
  if (base) {
    const lAct = new Set((local.acts || []).map(x => x.id)), lBiz = new Set((local.bizs || []).map(b => b.name.toLowerCase()));
    const deadAct = new Set((base.acts || []).filter(x => !lAct.has(x.id)).map(x => x.id));
    const deadBiz = new Set((base.bizs || []).filter(b => !lBiz.has(b.name.toLowerCase())).map(b => b.id));
    R.acts = R.acts.filter(x => !deadAct.has(x.id) && !deadBiz.has(x.biz));
    R.bizs = R.bizs.filter(b => !deadBiz.has(b.id));
    const lNotes = new Set((local.notes || []).map(n => n.text));
    R.notes = R.notes.filter(n => !((base.notes || []).some(bn => bn.text === n.text) && !lNotes.has(n.text)));
  }
  (local.bizs || []).forEach(b => {
    let rb = R.bizs.find(x => x.name.toLowerCase() === b.name.toLowerCase());
    if (!rb) { rb = { ...b, id: 'b' + (R.nid++) }; R.bizs.push(rb); }
    bmap[b.id] = rb.id;
  });
  const key = x => [x.title, x.s, x.time, x.biz].join('|');
  (local.acts || []).forEach(a => {
    const na = { ...a, biz: bmap[a.biz] || a.biz };
    // Primero se reconoce por id (así cambiar negocio, fecha u hora edita la actividad en vez de duplicarla);
    // si no, por título+fecha+hora+negocio.
    const baseHas = base && (base.acts || []).some(x => x.id === a.id);
    const ex = R.acts.find(x => x.id === a.id && (x.title === a.title || baseHas)) || R.acts.find(x => key(x) === key(na));
    if (ex) {
      // Solo gana lo local si esa actividad cambió en este dispositivo desde la última sincronización.
      const ba = base && (base.acts || []).find(x => x.id === a.id);
      const localNewer = (a.u || '') > (ex.u || '') || (!a.u && !ex.u && ba && JSON.stringify(ba) !== JSON.stringify(a));
      if (localNewer) Object.assign(ex, { ...na, id: ex.id });
      idmap[a.id] = ex.id;
    }
    else { na.id = R.nid++; R.acts.push(na); idmap[a.id] = na.id; }
  });
  (local.notes || []).forEach(n => { if (!R.notes.some(x => x.text === n.text)) R.notes.unshift({ ...n, id: R.nid++ }); });
  (local.done || []).forEach(d => { const id = idmap[d.id]; if (id && !R.done.some(x => x.id === id && x.at === d.at)) R.done.push({ ...d, id, biz: bmap[d.biz] || d.biz }); });
  R.log = Array.from(new Set([...(local.log || []), ...R.log])).sort().reverse().slice(0, 200);
  R.gcal = R.gcal || {};
  Object.keys(local.gcal || {}).forEach(em => {
    if (R.gcal[em]) return;
    const map = {}; Object.keys(local.gcal[em].map || {}).forEach(id => { if (idmap[id]) map[idmap[id]] = local.gcal[em].map[id]; });
    R.gcal[em] = { on: local.gcal[em].on, map };
  });
  // Stickers: se unen por id; si se quitó uno aquí desde la última sincronización, también se quita en Drive.
  R.stickers = R.stickers || [];
  const lids = new Set((local.stickers || []).map(s => s.id)), bids = new Set(((base && base.stickers) || []).map(s => s.id));
  R.stickers = R.stickers.filter(s => !(bids.has(s.id) && !lids.has(s.id)));
  (local.stickers || []).forEach(s0 => { const s = s0.act && idmap[s0.act] ? { ...s0, act: idmap[s0.act] } : s0; const ex = R.stickers.find(x => x.id === s.id); if (ex) Object.assign(ex, s); else R.stickers.push(s); });
  // Por definir: se unen por texto; lo que se quitó aquí desde la última sincronización también se quita en Drive.
  R.backlog = R.backlog || [];
  const bkKey = x => (x.text || '').toLowerCase();
  const lk = new Set((local.backlog || []).map(bkKey)), bk0 = new Set(((base && base.backlog) || []).map(bkKey));
  R.backlog = R.backlog.filter(x => !(bk0.has(bkKey(x)) && !lk.has(bkKey(x))));
  (local.backlog || []).forEach(x => { if (!R.backlog.some(y => bkKey(y) === bkKey(x))) R.backlog.unshift({ ...x, id: R.nid++, biz: bmap[x.biz] || x.biz }); });
  // Páginas personales: cada día/mes/hoja se une por fecha de última edición (gana la más reciente).
  ['days', 'year', 'budget', 'ink', 'hlog'].forEach(n => {
    const L = local[n] || {}; R[n] = R[n] || {};
    Object.keys(L).forEach(k => { const x = L[k], y = R[n][k]; if (!y || (x.u || '') > (y.u || '')) R[n][k] = x; });
  });
  R.habits = R.habits || [];
  (local.habits || []).forEach(h => { if (!R.habits.some(x => (x.name || '').toLowerCase() === (h.name || '').toLowerCase())) R.habits.push(h); });
  R.updated = new Date().toISOString();
  return R;
}
// Lee Drive y lo junta con lo local. Si no hay archivo todavía, se creará al guardar.
async function reconcile() {
  const r = await CroniDrive.load();
  if (r) { const merged = S.dirty; D = merged ? merge(D, r.data) : r.data; localSave(); if (!merged) saveBase(); renderBg(); }
}
const isAuthErr = e => e && (e.auth || /bloque|popup|cancel|cargando/i.test(e.message || ''));
async function push(force, tries) {
  if (S.mode !== 'drive' || !S.dirty) return;
  if (typeof force !== 'boolean') force = false;
  if (!navigator.onLine) return setSync('offline');
  try {
    setSync('saving');
    if (!CroniDrive.known()) await reconcile(); // nunca crear un archivo nuevo sin antes buscar el existente
    // Se guarda una foto de lo que se sube: si mientras tanto hubo otro cambio, no se da por sincronizado.
    const rev = S.rev || 0, snap = JSON.stringify(D);
    await CroniDrive.save(D, force === true);
    try { localStorage.setItem(BK, snap); } catch (e0) {}
    needAuth(false);
    if ((S.rev || 0) === rev) { setDirty(false); setSync('ok'); } else { setSync('pending'); setTimeout(push, 300); return; }
    if (await syncCal()) { setDirty(true); localSave(); setTimeout(push, 500); }
  } catch (e) {
    if (e.conflict) {
      // Primero se intenta unir automáticamente (no se pierde nada de ninguno); solo si insiste se pregunta.
      if ((tries || 0) < 2) { try { const r = await CroniDrive.load(); if (r) { D = merge(D, r.data); localSave(); renderBg(); } return push(false, (tries || 0) + 1); } catch (e2) {} }
      setSync('conflict'); showConflict();
    }
    else if (isAuthErr(e)) needAuth(true);
    else { setSync('err'); toast('No se pudo guardar en Drive. Se reintentará.'); setTimeout(push, 15000); }
  }
}
// ---------- avisos en Google Calendar ----------
// Cada persona tiene su propio registro (D.gcal[correo]) para no duplicar eventos entre dispositivos.
const calState = () => S.user && D.gcal && D.gcal[S.user.email];
const TZ = Intl.DateTimeFormat().resolvedOptions().timeZone;
function localIso(d) { return toISO(d) + 'T' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':00'; }
function calEvent(a) {
  const start = new Date(a.s + 'T' + a.time + ':00'), end = new Date(a.s + 'T' + endOf(a) + ':00');
  const extra = [a.obs, a.e !== a.s ? 'Hasta el ' + a.e : '', 'Creado por Croni'].filter(Boolean).join('\n');
  return {
    summary: biz(a.biz).name + ': ' + a.title, description: extra,
    start: { dateTime: localIso(start), timeZone: TZ }, end: { dateTime: localIso(end), timeZone: TZ },
    reminders: { useDefault: false, overrides: [{ method: 'popup', minutes: LEADS[a.lead] }] }
  };
}
// Borra eventos repetidos que Croni creó antes (misma actividad, mismo día y hora) y deja uno solo.
async function dedupeCal(g) {
  const from = new Date(Date.now() - 60 * 864e5).toISOString();
  const items = await CroniDrive.calList('Creado por Croni', from);
  const groups = {};
  items.filter(e => e.status !== 'cancelled' && (e.description || '').includes('Creado por Croni')).forEach(e => {
    const k = (e.summary || '') + '|' + ((e.start && (e.start.dateTime || e.start.date)) || '');
    (groups[k] = groups[k] || []).push(e);
  });
  const mapped = new Set(Object.values(g.map).map(x => x.eid));
  let changed = false;
  for (const k of Object.keys(groups)) {
    const list = groups[k]; if (list.length < 2) continue;
    const keep = list.find(e => mapped.has(e.id)) || list.find(e => e.id.startsWith('croniact')) || list[0];
    for (const e of list) if (e !== keep) { await CroniDrive.calDelete(e.id); changed = true; }
    Object.keys(g.map).forEach(id => { if (list.some(e => e.id === g.map[id].eid) && g.map[id].eid !== keep.id) g.map[id].eid = keep.id; });
    groups[k] = [keep];
  }
  // Las actividades sin evento registrado adoptan el que ya existe en Calendar (mismo título y hora), en vez de crear otro.
  const when = ev => new Date(ev.start.dateTime).getTime();
  const free = Object.values(groups).flat().filter(e => !Object.values(g.map).some(x => x.eid === e.id));
  D.acts.filter(x => x.st !== 'done' && x.e >= today() && !g.map[x.id]).forEach(x => {
    const ev = calEvent(x), hit = free.find(e => e.summary === ev.summary && e.start && e.start.dateTime && when(e) === when(ev));
    if (hit) { g.map[x.id] = { eid: hit.id, h: '' }; free.splice(free.indexOf(hit), 1); changed = true; }
  });
  return changed;
}
// Devuelve true si cambió el registro (para guardarlo en Drive). Nunca corre dos veces a la vez.
let calBusy = false, calAgain = false;
async function syncCal() {
  const g = calState();
  if (!g || !g.on || S.mode !== 'drive' || !navigator.onLine) return false;
  if (calBusy) { calAgain = true; return false; }
  calBusy = true; let changed = false;
  try {
    if (!S.calDeduped) { S.calDeduped = true; changed = await dedupeCal(g); }
    const t = today(), want = {};
    D.acts.filter(a => a.st !== 'done' && a.e >= t).forEach(a => want[a.id] = a);
    for (const id of Object.keys(want)) {
      const a = want[id], h = JSON.stringify(calEvent(a)), cur = g.map[id];
      if (cur && cur.h === h) continue;
      let r = cur ? await CroniDrive.calPatch(cur.eid, calEvent(a)) : null;
      if (!r) r = await CroniDrive.calUpsert('croniact' + id, calEvent(a));
      g.map[id] = { eid: r.id, h }; changed = true;
    }
    for (const id of Object.keys(g.map)) {
      if (want[id]) continue;
      await CroniDrive.calDelete(g.map[id].eid); delete g.map[id]; changed = true;
    }
  } catch (e) { toast('No se pudo actualizar Google Calendar: ' + e.message.slice(0, 80)); }
  calBusy = false;
  if (calAgain) { calAgain = false; changed = (await syncCal()) || changed; }
  return changed;
}

function showConflict() {
  modal(`<h3 class="display">Alguien más editó estos datos</h3>
  <p class="small muted">Para no perder trabajo, elige qué versión conservar. Esta acción no se hace sola.</p>
  <button class="btn primary" data-do="useRemote">Cargar la versión de Drive (descarto mis cambios nuevos)</button>
  <button class="btn outline" data-do="useMine">Conservar la mía y sobrescribir Drive</button>`);
}
window.addEventListener('online', () => { if (S.mode === 'drive' && S.dirty) push(); else paintSync(); });
window.addEventListener('offline', () => { if (S.mode === 'drive') setSync('offline'); });

// ---------- lógica de actividades ----------
const biz = id => D.bizs.find(b => b.id === id) || { name: '—', color: '#ccc' };
function status(a) {
  if (a.st === 'done') return 'done';
  const t = today();
  if (a.e < t) return 'late';
  if (diff(a.e, t) <= 1) return 'risk';
  return 'ok';
}
const BADGE = { done: ['Hecha', '#E4DCFB'], late: ['Vencida', '#F8B9C5'], risk: ['En riesgo', '#FBE7A1'], ok: ['A tiempo', '#D9F2E3'] };
const visible = () => D.acts.filter(a => !S.biz || a.biz === S.biz).sort((x, y) => x.s.localeCompare(y.s) || x.time.localeCompare(y.time));
function setStatus(id, st) {
  const a = D.acts.find(x => x.id === id); if (!a) return;
  const was = a.st; a.st = st; a.u = new Date().toISOString();
  if (st !== 'done') D.done = D.done.filter(x => !(x.id === id && x.at === today())); // si se reabre, deja de contar como cerrada hoy
  if (st === 'done' && was !== 'done') {
    D.done.push({ id, biz: a.biz, at: today() });
    const step = { Diaria: 1, Semanal: 7, Mensual: 30 }[a.rep];
    if (step) { const len = diff(a.e, a.s); const s = addDays(a.s, step); D.acts.push({ ...a, id: D.nid++, s, e: addDays(s, len), st: 'todo', subs: (a.subs || []).map(x => ({ t: x.t, d: false })) }); }
  }
  commit('movió “' + a.title + '” a ' + SL[st]);
}
function conflicts() {
  const t = today(), list = D.acts.filter(a => a.s <= t && a.e >= t && a.st !== 'done' && (!S.biz || a.biz === S.biz)).sort((x, y) => x.time.localeCompare(y.time)), out = [];
  for (let i = 0; i < list.length; i++) for (let k = i + 1; k < list.length; k++) {
    const p = list[i], q = list[k];
    if (p.biz !== q.biz && p.time < endOf(q) && q.time < endOf(p)) out.push('⚠ Se cruzan: ' + biz(p.biz).name + ' (' + rangeOf(p) + ') y ' + biz(q.biz).name + ' (' + rangeOf(q) + ')');
  }
  return out;
}
function searchMatch(a) {
  const q = (S.q || '').toLowerCase().trim(); if (!q) return true;
  return (a.title + ' ' + (a.obs || '') + ' ' + (a.tags || []).join(' ') + ' ' + biz(a.biz).name + ' ' + (a.owner || '')).toLowerCase().includes(q);
}

function delAct(id) {
  const a = D.acts.find(x => x.id === id); if (!a) return;
  if (!confirm('¿Eliminar la actividad “' + a.title + '”? No se puede deshacer.')) return;
  D.acts = D.acts.filter(x => x.id !== id);
  D.stickers = (D.stickers || []).filter(s => s.act !== id);
  commit('eliminó “' + a.title + '”');
}
function setRange(k) {
  const t = today();
  if (k === 'month') { const d = parse(t); S.gFrom = toISO(new Date(d.getFullYear(), d.getMonth(), 1)); S.gTo = toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0)); }
  else { S.gFrom = t; S.gTo = addDays(t, +k - 1); }
}

// ---------- vistas ----------
const V = {};
function actRow(a) {
  const b = BADGE[status(a)], c = biz(a.biz).color, done = a.st === 'done';
  return `<div class="row" style="border-left-color:${c}" data-edit="${a.id}">
    <button class="check ${done ? 'on' : ''}" data-toggle="${a.id}" aria-label="Marcar">${done ? '✓' : ''}</button>
    <div class="grow"><b style="${done ? 'text-decoration:line-through' : ''}">${esc(a.title)}</b>
    <small>${esc(biz(a.biz).name)} · ${rangeOf(a)}<span class="lead-txt"> · 🔔 ${a.lead} antes</span>${a.rep !== 'No' ? ' · ↻ ' + a.rep : ''}</small>
    ${(a.tags || []).map(t => `<span class="tag">${esc(t)}</span>`).join('')}</div>
    <span class="badge" style="background:${b[1]}">${b[0]}</span>
    <button class="icon-btn" data-del="${a.id}" title="Eliminar actividad" aria-label="Eliminar actividad">🗑</button></div>`;
}
V.hoy = () => {
  const t = today(), acts = visible().filter(searchMatch);
  const backlog = (D.backlog || []).filter(b => (!S.biz || !b.biz || b.biz === S.biz) && (!S.q || b.text.toLowerCase().includes(S.q.toLowerCase())));
  // Pendientes (incluye vencidas) arriba; las atendidas/cerradas hoy abajo, tachadas, hasta que pase el día.
  const closedToday = new Set((D.done || []).filter(x => x.at === t).map(x => x.id));
  const items = acts.filter(a => a.st !== 'done' && ((a.s <= t && a.e >= t) || a.e < t));
  const closed = acts.filter(a => a.st === 'done' && ((a.s <= t && a.e >= t) || closedToday.has(a.id)));
  const cf = conflicts();
  const upcoming = acts.filter(a => a.st !== 'done' && a.e >= t).slice(0, 4);
  const range = S.digestWeek ? [t, addDays(t, 6)] : [t, t];
  const dg = acts.filter(a => a.s <= range[1] && a.e >= range[0]);
  const dgText = biz => '';
  const per = D.bizs.map(b => { const l = dg.filter(a => a.biz === b.id); return l.length ? `${b.name}: ${l.length} (${l.filter(a => a.st === 'done').length} hechas)` : ''; }).filter(Boolean).join(' · ') || 'Sin actividades en este periodo.';
  return `<div class="grid"><section class="card">
    <div><div class="display h1">Hoy</div><div class="small muted">${cap(longDate(t))} · ${items.length} pendientes · ${closed.length} cerradas · ${S.biz ? 'este negocio' : 'todos tus negocios'}</div></div>
    ${cf.map(c => `<div class="banner">${esc(c)}</div>`).join('')}
    <div class="stack">${items.map(actRow).join('') || '<div class="muted" style="text-align:center;padding:20px">Nada pendiente para hoy. ¡Disfruta!</div>'}</div>
    <div class="display" style="font-size:20px;margin-top:6px">Atendido o cerrado <span class="small muted" style="font-family:Poppins">(${closed.length})</span></div>
    <div class="stack">${closed.map(actRow).join('') || '<div class="muted small">Aún no has cerrado ninguna actividad hoy. Al marcar una con ✓ pasa aquí, tachada.</div>'}</div></section>
    <section class="stack" style="gap:20px">
      <div class="card pink" style="gap:8px"><b class="small">Alertas próximas</b>
        ${upcoming.map(a => `<div style="background:#fff;border-radius:14px;padding:10px 14px;font-size:13px;display:flex;justify-content:space-between;gap:10px"><b>${esc(a.title)}</b><span class="muted">${a.s <= t ? 'Hoy' : lbl(a.s)} · ${rangeOf(a)}</span><button class="btn small" data-snooze="${a.id}" title="Posponer 1 hora">⏰</button></div>`).join('') || '<span class="small">Sin alertas.</span>'}
        <div class="inline" style="flex-wrap:wrap"><button class="btn small outline" id="btnNotif">Avisos del navegador</button>
        <button class="btn small ${calState() && calState().on ? 'primary' : 'outline'}" data-do="gcal">${calState() && calState().on ? '✓ Avisos en Google Calendar' : 'Avisos en Google Calendar'}</button></div>
        <div class="small muted">Con Google Calendar el celular avisa aunque Croni esté cerrada.</div></div>
      <div class="card" style="gap:10px">
        <div><div class="display" style="font-size:22px">Por definir</div><div class="small muted">Actividades futuras sin fecha. Anótalas aquí y, cuando las definas, pulsa 📅 para programarlas.</div></div>
        <div class="inline" style="flex-wrap:wrap"><input class="inp" id="bkIn" placeholder="Ej: Cotizar nuevo proveedor" maxlength="120" style="flex:1;min-width:160px">
          <select class="inp" id="bkBiz" style="width:auto"><option value="">Sin negocio</option>${D.bizs.map(b => `<option value="${b.id}" ${S.biz === b.id ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select>
          <button class="btn primary small" data-do="addBk">Agregar</button></div>
        <div class="stack">${backlog.map(b => `<div class="row" style="border-left-color:${b.biz ? biz(b.biz).color : '#ccc'}"><div class="grow"><b>${esc(b.text)}</b><small>${b.biz ? esc(biz(b.biz).name) : 'Sin negocio'}</small></div><button class="icon-btn" data-bk-date="${b.id}" title="Programar con fecha" aria-label="Programar con fecha">📅</button><button class="icon-btn" data-bk-del="${b.id}" title="Quitar de la lista" aria-label="Quitar de la lista">🗑</button></div>`).join('') || '<div class="muted small">Nada pendiente por definir.</div>'}</div>
      </div>
      <div class="card lil" style="flex-direction:row;flex-wrap:wrap;align-items:center;justify-content:space-between">
        <div><div class="display" style="font-size:22px">Resumen ${S.digestWeek ? 'semanal' : 'diario'}</div><div class="small" style="margin-top:4px">${esc(per)}</div></div>
        <button class="btn small" data-do="digest">Ver ${S.digestWeek ? 'diario' : 'semanal'}</button></div>
    </section></div>`;
};
V.crono = () => {
  const t = today();
  if (!S.gFrom) setRange('14');
  const from = S.gFrom; let to = S.gTo < from ? from : S.gTo;
  if (diff(to, from) > 119) to = addDays(from, 119); // máximo 120 días para que se lea bien
  const n = diff(to, from) + 1, days = Array.from({ length: n }, (_, i) => addDays(from, i));
  const rows = visible().filter(searchMatch).filter(a => a.e >= from && a.s <= to);
  const wide = n > 31;
  const head = days.map(d => {
    const dt = parse(d), w = dt.getDay(), first = dt.getDate() === 1 || d === from;
    const bg = d === t ? 'background:rgba(247,129,216,.25);border-radius:8px;font-weight:700' : w % 6 === 0 ? 'background:rgba(180,164,249,.15)' : '';
    return `<div style="${bg}">${wide ? '' : WD[(w + 6) % 7] + '<br>'}<b>${dt.getDate()}</b>${first ? `<br><i style="font-size:9px;font-style:normal;color:#7a5de8">${MESES[dt.getMonth()].slice(0, 3)}</i>` : ''}</div>`;
  }).join('');
  const bars = rows.map(a => {
    const s = Math.max(0, diff(a.s, from)), e = Math.min(n - 1, diff(a.e, from)), len = e - s + 1;
    return `<div class="g-row" data-act="${a.id}"><button class="g-bar" data-edit="${a.id}" title="${esc(a.title)}" style="left:${s / n * 100}%;width:${len / n * 100}%;background:${biz(a.biz).color};${a.st === 'done' ? 'opacity:.55' : ''}"><span>${esc(a.title)}</span><span>${len}d</span></button>${(D.stickers || []).filter(s => s.act === a.id && s.d >= from && s.d <= to).map(s => stkOne(s, from, n, true)).join('')}</div>`;
  }).join('');
  const preset = (k, label) => `<button class="btn small outline" data-grange="${k}">${label}</button>`;
  return `<section class="card"><div class="display h1">Cronograma</div>
    <div class="inline" style="flex-wrap:wrap;align-items:flex-end">
      <label class="small" style="display:flex;flex-direction:column;gap:2px"><b>Desde</b><input type="date" class="inp" id="gFrom" value="${from}" style="width:auto"></label>
      <label class="small" style="display:flex;flex-direction:column;gap:2px"><b>Hasta</b><input type="date" class="inp" id="gTo" value="${to}" style="width:auto"></label>
      ${preset('14', '2 semanas')}${preset('month', 'Este mes')}${preset('30', '30 días')}${preset('90', '3 meses')}
    </div>
    <div class="small muted">${rows.length} actividades entre el ${lbl(from)} y el ${lbl(to)} (${n} días) · Toca ⭐ a la derecha y arrastra stickers hasta el día que quieras</div>
    <div class="scroll-x"><div class="gantt" data-from="${from}" data-n="${n}" style="min-width:${Math.max(720, n * (wide ? 26 : 44))}px">
    <div class="g-head" style="grid-template-columns:repeat(${n},1fr)">${head}</div>
    <div class="g-grid" style="grid-template-columns:repeat(${n},1fr)">${days.map(() => '<div></div>').join('')}</div>
    <div class="g-rows">${bars || '<div class="muted">Sin actividades en este rango.</div>'}</div>
    <div class="g-stk">${(D.stickers || []).filter(s => !s.act && !s.pg && s.d >= from && s.d <= to).map(s => stkOne(s, from, n, false)).join('')}</div></div></div></section>`;
};
V.cal = () => {
  const m = S.calMode, an = parse(S.calAnchor), acts = visible().filter(searchMatch);
  let start, n, title;
  if (m === 'Mes') { const f = new Date(an.getFullYear(), an.getMonth(), 1); start = addDays(toISO(f), -((f.getDay() + 6) % 7)); n = 42; title = cap(MESES[an.getMonth()]) + ' ' + an.getFullYear(); }
  else if (m === 'Semana') { start = addDays(S.calAnchor, -((an.getDay() + 6) % 7)); n = 7; title = 'Semana del ' + lbl(start); }
  else { start = S.calAnchor; n = 1; title = cap(longDate(start)); }
  const cells = Array.from({ length: n }, (_, i) => addDays(start, i)), t = today();
  const head = m === 'Día' ? '' : WD.map((w, i) => `<div class="cal-h" style="background:${i > 4 ? '#F7D981' : '#FFD6F3'}">${w}</div>`).join('');
  return `<section class="card"><div style="display:flex;flex-wrap:wrap;gap:10px;justify-content:space-between;align-items:center">
    <div class="display h1" style="font-size:30px">${esc(title)}</div>
    <div class="inline"><button class="btn small" data-cal="-1">‹</button><button class="btn small" data-cal="0">Hoy</button><button class="btn small" data-cal="1">›</button></div></div>
    <div class="seg">${['Día', 'Semana', 'Mes'].map(x => `<button class="${m === x ? 'on' : ''}" data-calmode="${x}">${x}</button>`).join('')}</div>
    <div class="cal ${m === 'Día' ? 'day' : ''}">${head}${cells.map(d => { const inM = m !== 'Mes' || parse(d).getMonth() === an.getMonth(); return `<div class="cal-c" style="background:${d === t ? '#FFD6F3' : inM ? '#F6F3FB' : '#FAF8FD'};${d === t ? 'outline:2px solid #F781D8' : ''};color:${inM ? '#111' : '#aaa'}" data-newday="${d}"><span class="n">${parse(d).getDate()}</span>${acts.filter(a => a.s <= d && a.e >= d).map(a => `<button class="ev" data-edit="${a.id}" style="background:${biz(a.biz).color}">${m === 'Mes' ? '' : rangeOf(a) + ' '}${esc(a.title)}</button>`).join('')}</div>`; }).join('')}</div></section>`;
};
V.kanban = () => {
  const acts = visible().filter(searchMatch);
  return `<div class="kan">${ST.map((st, i) => `<section class="kcol" style="background:${['#F6F3FB', '#DDD6FB', '#FFD6F3'][i]}"><b>${SL[st]} · ${acts.filter(a => a.st === st).length}</b>
    ${acts.filter(a => a.st === st).map(a => `<div class="kcard" style="border-left-color:${biz(a.biz).color}"><div class="info" data-edit="${a.id}" style="cursor:pointer"><b>${esc(a.title)}</b><small class="muted">${esc(biz(a.biz).name)} · ${lbl(a.s)}${(a.subs || []).length ? ' · ' + a.subs.filter(x => x.d).length + '/' + a.subs.length : ''}</small></div>
    <div class="acts"><button data-move="${a.id}|${ST[Math.max(0, i - 1)]}" aria-label="Atrás">←</button><button data-move="${a.id}|${ST[Math.min(2, i + 1)]}" aria-label="Adelante">→</button><button data-del="${a.id}" title="Eliminar actividad" aria-label="Eliminar actividad">🗑</button></div></div>`).join('')}</section>`).join('')}</div>`;
};
V.matriz = () => {
  const acts = visible().filter(searchMatch).filter(a => a.st !== 'done');
  const qs = ['programar', 'hacer', 'eliminar', 'delegar'], open = S.openQ;
  const box = q => { const l = acts.filter(a => a.q === q), isOpen = open === q; return `<div class="mq ${isOpen ? 'open' : ''}" style="background:${QCOL[q]}" ${isOpen ? '' : `data-q="${q}" role="button" tabindex="0"`}>
    <div class="t">${QNAME[q]} <span class="small">(${l.length})</span>${isOpen ? ' <button class="btn small" data-q="close" style="float:right">Cerrar</button>' : ''}</div>
    ${isOpen ? l.map(a => `<button class="mini" data-edit="${a.id}" style="border-left-color:${biz(a.biz).color}">${esc(a.title)} · ${lbl(a.s)}</button>`).join('') || '<span class="small">Vacío</span>' : l.slice(0, 3).map(a => `<div class="mini" style="border-left-color:${biz(a.biz).color}">${esc(a.title)}</div>`).join('')}</div>`; };
  const list = open ? [open, ...qs.filter(x => x !== open)] : qs;
  return `<section class="card"><div class="display h1">Matriz</div><div class="axis"><span>← No urgente</span><span>Urgente →</span></div>
    <div class="mx">${list.map(box).join('')}</div><div class="axis"><span>↑ Importante arriba · ↓ Poco importante abajo</span></div></section>`;
};
V.notas = () => `<section class="card"><div class="display h1">Notas</div>
  <div class="inline"><input class="inp" id="noteIn" placeholder="Captura rápida…" maxlength="300"><button class="btn primary" data-do="addNote">Guardar</button></div>
  <div class="stack">${D.notes.map(n => `<div class="row"><div class="grow">${esc(n.text)}</div><button class="btn small primary" data-note2task="${n.id}">→ Tarea</button><button class="btn small" data-delnote="${n.id}">✕</button></div>`).join('') || '<div class="muted">Sin notas.</div>'}</div></section>`;
V.insights = () => {
  const acts = D.acts.filter(a => !S.biz || a.biz === S.biz), t = today();
  const late = acts.filter(a => status(a) === 'late').length, done = acts.filter(a => a.st === 'done').length;
  const pct = acts.length ? Math.round(done / acts.length * 100) : 0;
  const week = Array.from({ length: 7 }, (_, i) => { const d = addDays(t, i); return { d, n: acts.filter(a => a.s <= d && a.e >= d && a.st !== 'done').length }; });
  const mx = Math.max(1, ...week.map(w => w.n));
  const hours = b => D.acts.filter(a => a.biz === b && a.st !== 'done').reduce((s, a) => s + (diff(a.e, a.s) + 1), 0);
  const last7 = Array.from({ length: 7 }, (_, i) => { const d = addDays(t, i - 6); return D.done.filter(x => x.at === d && (!S.biz || x.biz === S.biz)).length; });
  const m7 = Math.max(1, ...last7);
  return `<section class="card"><div class="display h1">Insights</div>
  <div class="stats"><div class="stat"><b>${late}</b>Vencidas</div><div class="stat"><b>${pct}%</b>Cumplimiento</div><div class="stat"><b>${acts.filter(a => a.st !== 'done').length}</b>Pendientes</div></div>
  <b>Cumplimiento por negocio</b>${D.bizs.map(b => { const l = D.acts.filter(a => a.biz === b.id), p = l.length ? Math.round(l.filter(a => a.st === 'done').length / l.length * 100) : 0; return `<div><div class="small">${esc(b.name)} · ${p}%</div><div class="bar"><i style="width:${p}%;background:${b.color}"></i></div></div>`; }).join('')}
  <b>Carga de los próximos 7 días</b><div class="spark">${week.map(w => `<div style="height:${w.n / mx * 100}%" title="${w.n}"></div>`).join('')}</div><div class="small muted" style="display:flex;justify-content:space-between">${week.map(w => `<span>${WD[(parse(w.d).getDay() + 6) % 7]}</span>`).join('')}</div>
  <b>Días de trabajo pendiente por negocio</b>${D.bizs.map(b => `<div class="small">${esc(b.name)}: ${hours(b.id)} días-actividad</div>`).join('')}
  <b>Tendencia: hechas en los últimos 7 días</b><div class="spark">${last7.map(n => `<div style="height:${n / m7 * 100}%;background:#9ED88E" title="${n}"></div>`).join('')}</div></section>`;
};
V.share = () => `<div class="grid"><section class="card"><div class="display h1">Compartir</div>
  <p class="small muted">${S.mode === 'drive' ? 'Se comparte el archivo de datos de tu Drive. Los permisos son los de Drive; la persona recibe un correo.' : 'Para compartir, entra con tu cuenta de Gmail (así se apoya en los permisos de Drive).'}</p>
  <div class="inline"><input class="inp" id="invMail" type="email" placeholder="correo@gmail.com"><select class="inp" id="invRole" style="width:auto"><option value="writer">Editor</option><option value="reader">Solo lectura</option></select></div>
  <button class="btn primary" data-do="invite" style="align-self:flex-start">Invitar</button><div class="err" id="invErr"></div>
  <div class="stack">${D.people.map(p => `<div class="row"><div class="grow"><b>${esc(p.mail)}</b><small>${p.role === 'reader' ? 'Solo lectura' : 'Editor'}</small></div></div>`).join('') || '<div class="muted small">Aún no has invitado a nadie.</div>'}</div></section>
  <section class="card pink"><b>Bitácora (quién hizo qué)</b><div class="stack small">${D.log.slice(0, 15).map(l => `<div>${esc(l)}</div>`).join('') || 'Sin movimientos aún.'}</div></section></div>`;

// Stickers sobre la hoja (cualquier pantalla): se guardan por hoja con posición relativa al ancho.
function pageStickersHTML() {
  const k = pageKey();
  return '<div class="pg-stk">' + (D.stickers || []).filter(s => s.pg === k).map(s => `<div class="stk ${S.stkSel === s.id ? 'sel' : ''}" data-stk-id="${s.id}" title="${esc(STKN[s.k] || '')}" style="left:${(s.x * 100).toFixed(2)}%;top:${s.y}px">${stkSvg(s.k, 46)}${S.stkSel === s.id ? `<button class="x" data-stk-del="${s.id}" aria-label="Quitar sticker">✕</button>` : ''}</div>`).join('') + '</div>';
}

// ---------- render ----------
function render() {
  if (!D) return;
  $('#bizBar').hidden = PERSONAL.has(S.tab);
  $('#bizBar').innerHTML = `<button class="chip" data-biz="" style="background:${!S.biz ? '#111' : '#fff'};color:${!S.biz ? '#fff' : '#111'}">Todos los negocios</button>` +
    D.bizs.map(b => `<button class="chip" data-biz="${b.id}" style="border-color:${b.color};background:${S.biz === b.id ? b.color : '#fff'}"><i style="background:${b.color}"></i>${esc(b.name)}</button>`).join('') +
    `<button class="chip" data-do="newBiz" style="border-style:dashed">+ Negocio</button>` +
    (S.biz && D.bizs.some(b => b.id === S.biz) ? `<button class="chip" data-do="delBiz" style="border-color:#e0386b;color:#c0264a" title="Eliminar este negocio">🗑 Eliminar “${esc(biz(S.biz).name)}”</button>` : '') +
    `<input class="inp" id="search" placeholder="Buscar…" value="${esc(S.q || '')}" style="max-width:200px;border-radius:999px;margin-left:auto">`;
  $('#tabs').innerHTML = TABS.map(t => `<button class="tab ${S.tab === t[0] ? 'on' : ''}" data-tab="${t[0]}">${t[1]}</button>`).join('');
  const v = $('#view'), f = document.activeElement && document.activeElement.id === 'search';
  v.innerHTML = (D.bizs.length || NOBIZ.has(S.tab)) && V[S.tab] ? V[S.tab]() : `<section class="card"><div class="display h1">¡Bienvenida!</div><p>Crea tu primer negocio para empezar.</p><button class="btn primary" data-do="newBiz" style="align-self:flex-start">+ Negocio</button></section>`;
  v.insertAdjacentHTML('beforeend', pageStickersHTML());
  if (f) { const i = $('#search'); i.focus(); i.setSelectionRange(i.value.length, i.value.length); }
  if (!D.stickers) D.stickers = [];
  if (!D.backlog) D.backlog = [];
  const fab = $('#stkFab'), pn = $('#stkPanel');
  fab.hidden = false; pn.hidden = !S.stkOpen;
  fab.innerHTML = stkSvg('estrella', 34);
  if (S.stkOpen) pn.innerHTML = `<div class="small muted" style="text-align:center">${S.tab === 'crono' ? 'Arrastra al día o sobre una actividad' : 'Arrastra a la hoja'}</div>` + Object.keys(STK).map(k => `<div class="stk-item" data-stk-new="${k}" title="${STKN[k]}">${stkSvg(k, 46)}</div>`).join('');
  if (CORE.afterRender) CORE.afterRender();
  const bn = $('#banner');
  bn.hidden = !S.needAuth;
  bn.innerHTML = S.needAuth ? '⚠ Tus cambios están guardados en este dispositivo pero aún no en tu Drive. <button class="btn small primary" data-do="reconnect" style="margin-left:8px">Reconectar con Google</button>' : '';
  paintSync();
}

// ---------- modales ----------
function modal(html) { const m = $('#modal'); m.innerHTML = `<div class="sheet">${html}</div>`; m.hidden = false; }
function closeModal() { $('#modal').hidden = true; $('#modal').innerHTML = ''; }
function toast(t) { const e = $('#toast'); e.textContent = t; e.hidden = false; clearTimeout(toast.t); toast.t = setTimeout(() => e.hidden = true, 3500); }
let FORM = null;
function openForm(a, day) {
  if (!D.bizs.length) return toast('Primero crea un negocio.');
  const d = day || today();
  FORM = a ? JSON.parse(JSON.stringify(a)) : { id: null, title: '', biz: S.biz || D.bizs[0].id, s: d, e: d, time: '09:00', tend: '10:00', q: 'programar', st: 'todo', lead: '1 día', rep: 'No', tags: [], subs: [], obs: '', owner: '' };
  paintForm('');
}
function paintForm(err) {
  const f = FORM, opt = (list, cur) => list.map(x => `<option ${x === cur ? 'selected' : ''}>${x}</option>`).join('');
  modal(`<h3 class="display" style="margin:0;font-size:26px">${f.id ? 'Editar' : 'Nueva'} actividad</h3>
  <label>Título<input id="f_title" value="${esc(f.title)}" maxlength="120"></label>
  <label>Negocio<select id="f_biz">${D.bizs.map(b => `<option value="${b.id}" ${b.id === f.biz ? 'selected' : ''}>${esc(b.name)}</option>`).join('')}</select></label>
  <div class="two"><label>Hora de inicio<input id="f_time" type="time" value="${f.time}"></label><label>Hora de fin<input id="f_tend" type="time" value="${endOf(f)}"></label></div>
  <div class="two"><label>Desde (fecha)<input id="f_s" type="date" value="${f.s}"></label><label>Hasta (fecha)<input id="f_e" type="date" value="${f.e}"></label></div>
  <div class="two"><label>Aviso previo<select id="f_lead">${opt(Object.keys(LEADS), f.lead)}</select></label><label>Repetir<select id="f_rep">${opt(['No', 'Diaria', 'Semanal', 'Mensual'], f.rep)}</select></label></div>
  <div class="two"><label>Cuadrante<select id="f_q">${Object.keys(QNAME).map(k => `<option value="${k}" ${k === f.q ? 'selected' : ''}>${QNAME[k]}</option>`).join('')}</select></label><label>Responsable<input id="f_owner" value="${esc(f.owner || '')}" placeholder="correo o nombre"></label></div>
  <label>Etiquetas (separadas por coma)<input id="f_tags" value="${esc((f.tags || []).join(', '))}"></label>
  <label>Observaciones<textarea id="f_obs" rows="2">${esc(f.obs || '')}</textarea></label>
  <div><b class="small">Subtareas</b>${(f.subs || []).map((s, i) => `<div class="inline" style="margin-top:6px"><input type="checkbox" data-sub="${i}" ${s.d ? 'checked' : ''}><span style="flex:1;font-size:13px">${esc(s.t)}</span><button class="btn small" data-do="delSub" data-i="${i}">✕</button></div>`).join('')}
  <div class="inline" style="margin-top:6px"><input class="inp" id="f_sub" placeholder="Nueva subtarea"><button class="btn small" data-do="addSub">+</button></div></div>
  <div class="err">${esc(err)}</div>
  <div class="inline" style="justify-content:space-between;flex-wrap:wrap">${f.id ? '<button class="btn danger" data-do="delAct">Eliminar</button>' : '<span></span>'}<span class="inline"><button class="btn" data-do="close">Cancelar</button><button class="btn primary" data-do="saveAct">Guardar</button></span></div>`);
}
function readForm() {
  const g = id => $('#' + id).value, f = FORM;
  Object.assign(f, { title: g('f_title').trim(), biz: g('f_biz'), time: g('f_time') || '09:00', tend: g('f_tend') || '', s: g('f_s'), e: g('f_e'), lead: g('f_lead'), rep: g('f_rep'), q: g('f_q'), owner: g('f_owner').trim(), obs: g('f_obs'), tags: g('f_tags').split(',').map(x => x.trim()).filter(Boolean) });
  document.querySelectorAll('[data-sub]').forEach(c => f.subs[+c.dataset.sub].d = c.checked);
}

// ---------- acciones ----------
async function doAction(el) {
  const a = el.dataset.do;
  if (a === 'close') return closeModal();
  if (a === 'toggleFont') { const nf = document.documentElement.dataset.font === 'mano' ? 'clasica' : 'mano'; document.documentElement.dataset.font = nf; try { localStorage.setItem('croni.pref.font', nf); } catch (e) {} closeModal(); return toast(nf === 'mano' ? 'Letra manuscrita activada' : 'Letra clásica activada'); }
  if (a === 'gcal') {
    if (S.mode !== 'drive') return toast('Entra con Gmail para usar Google Calendar.');
    const g = calState();
    if (g && g.on) {
      if (!confirm('¿Apagar los avisos en Google Calendar? Se borrarán de tu calendario los eventos que Croni creó.')) return;
      g.on = false; const ids = Object.values(g.map).map(x => x.eid); g.map = {};
      commit('apagó los avisos en Google Calendar');
      try { for (const id of ids) await CroniDrive.calDelete(id); toast('Eventos eliminados de tu calendario'); } catch (e) { toast('No se pudieron borrar todos los eventos'); }
      return;
    }
    try { await CroniDrive.reauth(); } catch (e) { return toast('No se activó: ' + e.message); }
    D.gcal = D.gcal || {}; D.gcal[S.user.email] = { on: true, map: {} };
    commit('activó los avisos en Google Calendar');
    toast('Listo: tus actividades se están creando en Google Calendar');
    return;
  }
  if (a === 'digest') { S.digestWeek = !S.digestWeek; return render(); }
  if (a === 'addSub') { readForm(); const v = $('#f_sub').value.trim(); if (v) FORM.subs.push({ t: v, d: false }); return paintForm(''); }
  if (a === 'delSub') { readForm(); FORM.subs.splice(+el.dataset.i, 1); return paintForm(''); }
  if (a === 'saveAct') {
    readForm(); const f = FORM;
    if (!f.title) return paintForm('Escribe un título.');
    if (!f.s || !f.e) return paintForm('Elige las fechas.');
    if (f.e < f.s) return paintForm('La fecha final no puede ser anterior.');
    if (!f.tend || f.tend <= f.time) return paintForm('La hora de fin debe ser posterior a la hora de inicio.');
    const isNew = !f.id; f.u = new Date().toISOString();
    const bk = f.bk; delete f.bk; // si venía de "Por definir", sale de esa lista al programarla
    if (f.id) D.acts = D.acts.map(x => x.id === f.id ? f : x); else { f.id = D.nid++; D.acts.push(f); }
    if (bk) D.backlog = (D.backlog || []).filter(x => x.id !== bk);
    closeModal(); return commit((isNew ? 'creó' : 'guardó') + ' “' + f.title + '”');
  }
  if (a === 'delAct') { if (!confirm('¿Eliminar esta actividad? No se puede deshacer.')) return; D.acts = D.acts.filter(x => x.id !== FORM.id); D.stickers = (D.stickers || []).filter(s => s.act !== FORM.id); closeModal(); return commit('eliminó “' + FORM.title + '”'); }
  if (a === 'addBk') {
    const v = $('#bkIn').value.trim(); if (!v) return;
    D.backlog = D.backlog || []; D.backlog.unshift({ id: D.nid++, text: v, biz: $('#bkBiz').value || '' });
    return commit('anotó en Por definir “' + v + '”');
  }
  if (a === 'addNote') { const v = $('#noteIn').value.trim(); if (!v) return; D.notes.unshift({ id: D.nid++, text: v }); return commit('añadió una nota'); }
  if (a === 'newBiz') {
    return modal(`<h3 class="display" style="margin:0">Nuevo negocio</h3><label>Nombre<input id="b_name" maxlength="40"></label>
    <div class="inline">${PALETTE.map((c, i) => `<label style="flex-direction:row;align-items:center;gap:4px"><input type="radio" name="b_col" value="${c}" ${i === D.bizs.length % PALETTE.length ? 'checked' : ''}><span style="width:22px;height:22px;border-radius:50%;background:${c};display:inline-block"></span></label>`).join('')}</div>
    <div class="inline"><button class="btn" data-do="close">Cancelar</button><button class="btn primary" data-do="saveBiz">Crear</button></div>`);
  }
  if (a === 'saveBiz') { const n = $('#b_name').value.trim(); if (!n) return; const c = document.querySelector('[name=b_col]:checked').value; D.bizs.push({ id: 'b' + D.nid++, name: n, color: c }); closeModal(); return commit('creó el negocio “' + n + '”'); }
  if (a === 'invite') {
    const mail = $('#invMail').value.trim().toLowerCase(), role = $('#invRole').value, err = $('#invErr');
    if (!/^[^\s@]+@gmail\.com$/.test(mail)) return err.textContent = 'Usa un correo Gmail válido.';
    if (S.mode !== 'drive') return err.textContent = 'Entra con Gmail para compartir.';
    if (!confirm('¿Compartir tu archivo de Croni con ' + mail + ' como ' + (role === 'reader' ? 'solo lectura' : 'editor') + '?')) return;
    try { await push(true); await CroniDrive.share(mail, role); D.people.push({ mail, role }); commit('invitó a ' + mail); toast('Invitación enviada'); } catch (e) { err.textContent = 'No se pudo compartir: ' + e.message; }
  }
  if (a === 'useRemote') { const r = await CroniDrive.load(); if (r) { D = r.data; localSave(); saveBase(); setDirty(false); setSync('ok'); } closeModal(); render(); }
  if (a === 'useMine') { closeModal(); setDirty(true); push(true); }
  if (a === 'reconnect') { // se llama directo desde un toque, para que el navegador permita la ventana de Google
    const p = CroniDrive.connect();
    try { await p; toast('Reconectado con tu Drive'); needAuth(false); reconnect(); } catch (e) { toast('No se pudo reconectar: ' + e.message.slice(0, 80)); }
    return;
  }
  if (a === 'logout') {
    closeModal();
    if (S.mode === 'drive' && S.dirty && navigator.onLine) { toast('Guardando tus cambios antes de salir…'); try { await push(); } catch (e) {} }
    if (S.mode === 'drive' && S.dirty && !confirm('Hay cambios que aún no se subieron a tu Drive y se perderán al cerrar sesión. ¿Cerrar sesión de todos modos?')) return;
    CroniDrive.signOut(); clearLocal(); location.reload(); return;
  }
  if (a === 'delBiz') {
    const b = D.bizs.find(x => x.id === S.biz); if (!b) return;
    const acts = D.acts.filter(x => x.biz === b.id), bk = (D.backlog || []).filter(x => x.biz === b.id);
    const extra = acts.length || bk.length ? '\n\nTambién se eliminarán ' + acts.length + ' actividades y ' + bk.length + ' pendientes de “Por definir” de este negocio, con sus stickers y sus eventos de Google Calendar.' : '';
    if (!confirm('¿Eliminar el negocio “' + b.name + '”?' + extra + '\n\nNo se puede deshacer.')) return;
    const ids = new Set(acts.map(x => x.id));
    D.bizs = D.bizs.filter(x => x.id !== b.id); D.acts = D.acts.filter(x => x.biz !== b.id);
    D.backlog = (D.backlog || []).filter(x => x.biz !== b.id); D.stickers = (D.stickers || []).filter(s => !ids.has(s.act));
    S.biz = null; commit('eliminó el negocio “' + b.name + '”'); return;
  }
  if (a === 'exportJson') { const b = new Blob([JSON.stringify(D, null, 2)], { type: 'application/json' }), u = document.createElement('a'); u.href = URL.createObjectURL(b); u.download = 'croni-respaldo-' + today() + '.json'; u.click(); }
  if (a === 'exportCsv') { const rows = [['Título', 'Negocio', 'Desde', 'Hasta', 'Hora inicio', 'Hora fin', 'Estado', 'Cuadrante']].concat(D.acts.map(x => [x.title, biz(x.biz).name, x.s, x.e, x.time, endOf(x), SL[x.st], QNAME[x.q]])); const b = new Blob(['﻿' + rows.map(r => r.map(c => '"' + String(c).replace(/"/g, '""') + '"').join(',')).join('\n')], { type: 'text/csv' }), u = document.createElement('a'); u.href = URL.createObjectURL(b); u.download = 'croni-' + today() + '.csv'; u.click(); }
}

document.addEventListener('click', e => {
  const t = e.target.closest('[data-toggle],[data-bk-date],[data-bk-del],[data-stk-del],#stkFab,[data-del],[data-grange],[data-edit],[data-do],[data-biz],[data-tab],[data-move],[data-q],[data-calmode],[data-cal],[data-note2task],[data-delnote],[data-snooze],[data-newday],#btnNew,#btnUser,#btnExport,#btnNotif');
  if (!t) return;
  const d = t.dataset;
  if (d.toggle) { e.stopPropagation(); const a = D.acts.find(x => x.id === +d.toggle); return setStatus(a.id, a.st === 'done' ? 'todo' : 'done'); }
  if (d.stkDel) { D.stickers = D.stickers.filter(s => s.id !== d.stkDel); S.stkSel = null; return commit(null); }
  if (t.id === 'stkFab') { S.stkOpen = !S.stkOpen; return render(); }
  if (d.bkDate) { const it = (D.backlog || []).find(x => x.id === +d.bkDate); if (!it) return; if (!D.bizs.length) return toast('Primero crea un negocio.'); openForm(null); FORM.title = it.text; if (it.biz) FORM.biz = it.biz; FORM.bk = it.id; return paintForm(''); }
  if (d.bkDel) { const it = (D.backlog || []).find(x => x.id === +d.bkDel); if (!it || !confirm('¿Quitar “' + it.text + '” de la lista?')) return; D.backlog = D.backlog.filter(x => x !== it); return commit('quitó de Por definir “' + it.text + '”'); }
  if (d.del) { e.stopPropagation(); return delAct(+d.del); }
  if (d.grange) { setRange(d.grange); return render(); }
  if (d.edit) return openForm(D.acts.find(x => x.id === +d.edit));
  if (d.do) return doAction(t);
  if (d.biz !== undefined) { S.biz = d.biz || null; return render(); }
  if (d.tab) { S.tab = d.tab; return render(); }
  if (d.move) { const [id, st] = d.move.split('|'); return setStatus(+id, st); }
  if (d.q) { S.openQ = d.q === 'close' ? null : d.q; return render(); }
  if (d.calmode) { S.calMode = d.calmode; return render(); }
  if (d.cal !== undefined) { const n = +d.cal, an = S.calAnchor; S.calAnchor = n === 0 ? today() : S.calMode === 'Mes' ? toISO(new Date(parse(an).getFullYear(), parse(an).getMonth() + n, 1)) : addDays(an, n * (S.calMode === 'Semana' ? 7 : 1)); return render(); }
  if (d.note2task) { const n = D.notes.find(x => x.id === +d.note2task); D.notes = D.notes.filter(x => x !== n); const day = today(); D.acts.push({ id: D.nid++, title: n.text.slice(0, 120), biz: S.biz || D.bizs[0].id, s: day, e: day, time: '09:00', q: 'programar', st: 'todo', lead: '1 día', rep: 'No', tags: [], subs: [], obs: '' }); return commit('convirtió una nota en tarea'); }
  if (d.delnote) { D.notes = D.notes.filter(x => x.id !== +d.delnote); return commit('borró una nota'); }
  if (d.snooze) { D.snooze[d.snooze] = Date.now() + 3600e3; localSave(); return toast('Alerta pospuesta 1 hora'); }
  if (d.newday) { if (e.target.closest('.ev')) return; return openForm(null, d.newday); }
  if (t.id === 'btnNew') return openForm(null);
  if (t.id === 'btnNotif') return enableNotif();
  if (t.id === 'btnExport') return modal('<h3 class="display" style="margin:0">Exportar y respaldar</h3><button class="btn primary" data-do="exportJson">Respaldo completo (JSON)</button><button class="btn outline" data-do="exportCsv">Actividades (CSV/Excel)</button><button class="btn" data-do="close">Cerrar</button>');
  if (t.id === 'btnUser') return modal(`<h3 class="display" style="margin:0">${esc(S.user ? S.user.name : 'Modo local')}</h3><p class="small muted">${S.user ? esc(S.user.email) : 'Tus datos están solo en este dispositivo.'}</p><button class="btn outline" data-do="toggleFont">Letra: ${document.documentElement.dataset.font === 'mano' ? 'manuscrita (cambiar a clásica)' : 'clásica (cambiar a manuscrita)'}</button><button class="btn outline" id="btnExport2" data-do="exportJson">Exportar respaldo</button><button class="btn danger" data-do="logout">Cerrar sesión</button><button class="btn" data-do="close">Cerrar</button>`);
});
$('#modal').addEventListener('click', e => { if (e.target.id === 'modal') closeModal(); });
document.addEventListener('change', e => {
  if (e.target.id === 'f_time' && e.target.value) { const te = $('#f_tend'); if (te && (!te.value || te.value <= e.target.value)) te.value = addMin(e.target.value, 60); }
  if (e.target.id === 'gFrom' && e.target.value) { S.gFrom = e.target.value; if (S.gTo < S.gFrom) S.gTo = S.gFrom; render(); }
  if (e.target.id === 'gTo' && e.target.value) { S.gTo = e.target.value; if (S.gTo < S.gFrom) S.gFrom = S.gTo; render(); }
});
document.addEventListener('input', e => { if (e.target.id === 'search') { S.q = e.target.value; render(); } });
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); if (e.key === 'Enter' && e.target.id === 'noteIn') doAction({ dataset: { do: 'addNote' } }); if (e.key === 'Enter' && e.target.id === 'bkIn') doAction({ dataset: { do: 'addBk' } }); });

// Arrastrar stickers: funciona con mouse y con el dedo. Se pegan al día (columna) donde se sueltan.
let drag = null;
document.addEventListener('pointerdown', e => {
  if (e.target.closest('[data-stk-del]')) return;
  const nw = e.target.closest('[data-stk-new]'), ex = e.target.closest('[data-stk-id]');
  if (!nw && !ex) return;
  const cur = ex && D.stickers.find(s => s.id === ex.dataset.stkId), k = nw ? nw.dataset.stkNew : cur && cur.k;
  if (!k) return;
  e.preventDefault();
  drag = { k, id: ex ? ex.dataset.stkId : null, x0: e.clientX, y0: e.clientY, moved: false, ghost: null };
});
document.addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.moved && Math.hypot(e.clientX - drag.x0, e.clientY - drag.y0) < 6) return;
  drag.moved = true;
  if (!drag.ghost) { const g = document.createElement('div'); g.className = 'stk-ghost'; g.innerHTML = stkSvg(drag.k, 56); document.body.appendChild(g); drag.ghost = g; }
  drag.ghost.style.left = e.clientX + 'px'; drag.ghost.style.top = e.clientY + 'px';
});
function endDrag(e, cancel) {
  if (!drag) return; const d = drag; drag = null; if (d.ghost) d.ghost.remove();
  if (cancel) return;
  if (!d.moved) { if (d.id) { S.stkSel = S.stkSel === d.id ? null : d.id; render(); } return; }
  const inside = (el, r = el && el.getBoundingClientRect()) => el && !el.hidden && e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
  if (d.id && inside($('#stkPanel'))) { D.stickers = D.stickers.filter(s => s.id !== d.id); S.stkSel = null; return commit(null); } // soltar sobre el panel = quitar
  const g = document.querySelector('.gantt'), nid = () => 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  const cur = d.id && D.stickers.find(s => s.id === d.id);
  if (g && inside(g)) {
    const r = g.getBoundingClientRect(), n = +g.dataset.n, idx = Math.min(n - 1, Math.floor((e.clientX - r.left) / r.width * n));
    const day = addDays(g.dataset.from, idx), y = Math.max(34, Math.min(r.height - 46, Math.round(e.clientY - r.top - 23)));
    // Si se suelta sobre una fila, el sticker queda pegado a esa actividad y se mueve con ella.
    const row = Array.from(document.querySelectorAll('.g-row[data-act]')).find(el => { const q = el.getBoundingClientRect(); return e.clientY >= q.top - 6 && e.clientY <= q.bottom + 6; });
    const act = row ? +row.dataset.act : null;
    if (cur) { cur.d = day; cur.y = y; delete cur.pg; delete cur.x; if (act) cur.act = act; else delete cur.act; }
    else { const s = { id: nid(), k: d.k, d: day, y }; if (act) s.act = act; D.stickers.push(s); }
  } else {
    // En cualquier otra pantalla el sticker queda "pegado a la hoja" en el punto donde se suelta.
    const v = $('#view'); if (!inside(v)) return;
    const vr = v.getBoundingClientRect(), x = Math.max(.02, Math.min(.98, (e.clientX - vr.left) / vr.width)), y = Math.max(0, Math.round(e.clientY - vr.top - 23));
    if (cur) { cur.pg = pageKey(); cur.x = +x.toFixed(4); cur.y = y; delete cur.act; delete cur.d; }
    else D.stickers.push({ id: nid(), k: d.k, pg: pageKey(), x: +x.toFixed(4), y });
  }
  S.stkSel = null; commit(null);
}
document.addEventListener('pointerup', e => endDrag(e, false));
document.addEventListener('pointercancel', e => endDrag(e, true));

// ---------- notificaciones (mientras la app está abierta o instalada) ----------
async function enableNotif() {
  if (!('Notification' in window)) return toast('Este navegador no soporta avisos.');
  const r = await Notification.requestPermission(); toast(r === 'granted' ? 'Avisos activados' : 'Avisos no permitidos');
}
const fired = new Set();
function checkAlerts() {
  if (!D || !('Notification' in window) || Notification.permission !== 'granted') return;
  const now = Date.now();
  D.acts.forEach(a => {
    if (a.st === 'done') return;
    const at = new Date(a.s + 'T' + a.time).getTime(), fireAt = at - LEADS[a.lead] * 60000, key = a.id + '|' + a.s;
    if (now >= fireAt && now < at + 3600e3 && !fired.has(key) && !(D.snooze[a.id] > now)) {
      fired.add(key); new Notification('Croni · ' + biz(a.biz).name, { body: a.title + ' a las ' + a.time, icon: 'icon.svg' });
    }
  });
}
setInterval(checkAlerts, 30000);

// ---------- arranque ----------
async function enter(mode, user) {
  S.mode = mode; S.user = user || null;
  $('#login').hidden = true; $('#app').hidden = false;
  if (user) $('#btnUser').textContent = (user.name || 'M').charAt(0).toUpperCase();
  render(); checkAlerts();
}
async function boot() {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  const saved = localStorage.getItem(LS + '.session');
  if (saved === 'demo') { D = localLoad() || demo(); return enter('local'); }
  $('#login').hidden = false;
  if (!CroniDrive.configured()) $('#loginMsg').textContent = 'Falta configurar el ID de cliente de Google (ver LEEME.md). Mientras tanto puedes probar en modo local.';
  const cached = localLoad();
  if (saved === 'drive' && cached) {
    // La primera vez con esta versión se asume que lo guardado en el dispositivo puede estar sin subir.
    let first = false; try { first = !localStorage.getItem(LS + '.v2'); localStorage.setItem(LS + '.v2', '1'); } catch (e) {}
    D = cached; S.user = JSON.parse(localStorage.getItem(LS + '.user') || 'null');
    setDirty(first || localStorage.getItem(DK) === '1');
    enter('drive', S.user); setSync(navigator.onLine ? 'pending' : 'offline'); reconnect();
  }
}
async function reconnect() {
  if (!navigator.onLine) return setSync('offline');
  try {
    await reconcile();
    setSync('ok'); needAuth(false);
    if (S.dirty) push(); else if (await syncCal()) { setDirty(true); localSave(); push(); } // al abrir: limpia repetidos en Calendar y deja todo al día
  } catch (e) { if (isAuthErr(e)) needAuth(true); else setSync('pending'); }
}
$('#btnDemo').onclick = () => { localStorage.setItem(LS + '.session', 'demo'); D = localLoad() || demo(); localSave(); enter('local'); };
$('#btnLogin').onclick = async () => {
  if (!CroniDrive.configured()) return $('#loginMsg').textContent = 'Falta configurar GOOGLE_CLIENT_ID en config.js (ver LEEME.md).';
  try {
    $('#loginMsg').textContent = 'Conectando con Google…';
    const u = await CroniDrive.signIn(); const r = await CroniDrive.load();
    // Lo guardado en este navegador solo se reutiliza si es de la MISMA cuenta; si entra otra persona (o venía de la
    // prueba sin conectar) se descarta, para que cada quien vea únicamente su propio Drive.
    let prev = null; try { prev = JSON.parse(localStorage.getItem(LS + '.user')); } catch (e3) {}
    const same = !!(prev && prev.email === u.email && localStorage.getItem(LS + '.session') === 'drive');
    if (!same) clearLocal();
    const cached = same ? localLoad() : null, hadDirty = same && localStorage.getItem(DK) === '1';
    D = r ? (cached && hadDirty ? merge(cached, r.data) : r.data) : (cached || blank());
    localStorage.setItem(LS + '.session', 'drive'); localStorage.setItem(LS + '.user', JSON.stringify(u)); try { localStorage.setItem(LS + '.v2', '1'); } catch (e2) {}
    enter('drive', u); localSave();
    if (!r || (cached && hadDirty)) { setDirty(true); push(); } else setSync('ok');
  } catch (e) { $('#loginMsg').textContent = 'No se pudo entrar: ' + e.message; }
};
Object.defineProperty(CORE, 'D', { get() { return D; }, set(v) { D = v; }, enumerable: true });
Object.assign(CORE, { rangeOf, endOf, V, TABS, S, commit, render, esc, toISO, parse, addDays, diff, today, lbl, longDate, cap, MESES, WD, DIAS, biz, STK, STKN, stkSvg, visible, localSave, pageKey, weekStartOf, toast, openForm, pad2 });
window.CroniCore = CORE;
window.addEventListener('load', boot); // arranca cuando ya cargaron todos los scripts (planner.js incluido)
})();
