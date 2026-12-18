import { initKit } from '../kit/kit.js?v=1';

const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const desk = () => innerWidth >= 1024;
const pesos = n => n == null ? 'Consultar' : '$ ' + Number(n).toLocaleString('es-AR');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const WA = '5491130771959';

const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
$$('.wow-cab, .fichas, .sec-cab, .hojas, .bolsas, .tips, .com-txt, .galeria, .resenas, .lle-info, .lle-mapa').forEach(e => { e.classList.add('rv'); io.observe(e); });
$$('.comunidad').forEach(e => io.observe(e));

/* ---------- menú ---------- */
const menu = $('#menu'), bMenu = $('.banda-menu');
let scrollY0 = 0;
function bloquear(on) {
  if (on) { scrollY0 = scrollY; document.body.style.position = 'fixed'; document.body.style.top = -scrollY0 + 'px'; document.body.style.width = '100%'; }
  else { document.body.style.position = ''; document.body.style.top = ''; document.body.style.width = ''; html.style.scrollBehavior = 'auto'; scrollTo(0, scrollY0); html.style.scrollBehavior = ''; }
}
function abrirMenu() { menu.hidden = false; requestAnimationFrame(() => menu.classList.add('abierto')); bMenu.setAttribute('aria-expanded', 'true'); bloquear(true); $('.menu-cerrar').focus(); }
function cerrarMenu(destino) {
  menu.classList.remove('abierto'); bMenu.setAttribute('aria-expanded', 'false'); bloquear(false);
  setTimeout(() => { menu.hidden = true; }, 500);
  if (destino) { const t = $(destino); t && t.scrollIntoView({ behavior: 'smooth' }); }
}
bMenu.addEventListener('click', abrirMenu);
$('.menu-cerrar').addEventListener('click', () => cerrarMenu());
$$('.menu-links a').forEach(a => a.addEventListener('click', e => { e.preventDefault(); cerrarMenu(a.getAttribute('href')); }));
addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) cerrarMenu(); });

/* ---------- arrastre con mouse en filas deslizables ---------- */
function arrastre(el) {
  let x0, s0, on = false, movio = false;
  el.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' || el.scrollWidth <= el.clientWidth + 2) return; on = true; movio = false; x0 = e.clientX; s0 = el.scrollLeft; el.style.scrollSnapType = 'none'; el.style.cursor = 'grabbing'; });
  addEventListener('pointermove', e => { if (!on) return; const d = e.clientX - x0; if (Math.abs(d) > 4) movio = true; el.scrollLeft = s0 - d; });
  addEventListener('pointerup', () => {
    if (!on) return; on = false; el.style.cursor = '';
    const s = el.scrollLeft; el.style.scrollSnapType = ''; el.scrollLeft = s;
  });
  el.addEventListener('click', e => { if (movio) { e.preventDefault(); e.stopPropagation(); movio = false; } }, true);
  el.addEventListener('dragstart', e => e.preventDefault());
}
$$('[data-arrastre]').forEach(arrastre);

/* ---------- hojas de la carta (celu: una por vez) ---------- */
$$('.hoja-tab').forEach(b => b.addEventListener('click', () => {
  $$('.hoja-tab').forEach(x => { const on = x === b; x.classList.toggle('is-on', on); x.setAttribute('aria-selected', on); });
  $$('.hoja').forEach(h => h.classList.toggle('is-on', h.dataset.hoja === b.dataset.hoja));
}));

/* ================= KIT ================= */
const ETQ = { imperdible: '¡imperdible!', sintacc: 'sin TACC', vegano: 'vegano' };
let PRODS = {}, CATS = {};
const tieneOpciones = p => (p.variantes && p.variantes.length > 1) || (p.opciones && p.opciones.length);

function precioHTML(p) {
  if (p.variantes && p.variantes.length) {
    const c = p.variantes.find(v => v.id === 'caliente'), f = p.variantes.find(v => v.id === 'frio');
    if (c || f) return `<span>${c ? pesos(c.precio) : '—'}</span><span>${f ? pesos(f.precio) : '—'}</span>`;
    return `<span>${pesos(Math.min(...p.variantes.map(v => v.precio)))}</span>`;
  }
  const frioSolo = /^Frío/.test(p.descripcion || '');
  if (['cafeteria','con-leche','sabor','infusiones','bebidas'].includes(p.categoria)) {
    return frioSolo ? `<span>—</span><span>${pesos(p.precio)}</span>` : `<span>${pesos(p.precio)}</span><span></span>`;
  }
  return `<span>${pesos(p.precio)}</span>`;
}
function plantilla(p, ctx) {
  const tags = (p.etiquetas || []).map(t => `<span class="it-tag">${esc(ETQ[t] || t)}</span>`).join('');
  const pedible = p.precio != null || (p.variantes && p.variantes.length);
  const boton = !pedible ? '' : `<button class="btn-mas" type="button" ${tieneOpciones(p) ? 'data-calib' : 'data-mas'}="${esc(p.id)}" aria-label="Sumar ${esc(p.nombre)}">+<b data-n="${esc(p.id)}"></b></button>`;
  return `<h4 class="it-nom">${p.foto ? '<i class="punto" aria-hidden="true"></i>' : ''}${esc(p.nombre)} ${tags}</h4>
    <div class="it-der"><div class="it-pre">${precioHTML(p)}</div>${boton}</div>${p.descripcion ? `<p class="it-desc">${esc(p.descripcion)}</p>` : ''}`;
}

const kit = await initKit({
  config: 'cliente.json',
  carta: { template: plantilla, itemClass: 'it' },
  carrito: { label: 'Tu pedido', fab: false },
  imagenes: { lqip: 'img/lqip.json' },
});

/* píldora del panel: fuera del hero y del juego en el celu */
const zonas = new Set();
const ioPill = new IntersectionObserver(es => { es.forEach(e => e.isIntersecting ? zonas.add(e.target) : zonas.delete(e.target)); document.body.classList.toggle('pill-off', zonas.size > 0 && !desk()); }, { threshold: .05 });
$$('.hero, .wow').forEach(z => ioPill.observe(z));

/* contador de la banda */
function contar(lineas) {
  const n = (lineas || []).reduce((s, l) => s + (l.cant || 0), 0);
  $('#cuenta').textContent = n;
  const porId = {}; (lineas || []).forEach(l => { porId[l.id] = (porId[l.id] || 0) + (l.cant || 0); });
  $$('[data-n]').forEach(b => { b.textContent = porId[b.dataset.n] || ''; });
}
document.addEventListener('kit:carrito', e => { contar(e.detail.lineas); const b = $('.banda-pedido'); b.classList.remove('salta'); void b.offsetWidth; b.classList.add('salta'); });
try { contar(kit.carrito.lineas ? kit.carrito.lineas() : []); } catch (_) {}

/* la carta: bajada de la sección, alto fijo por hoja y foto al pasar el mouse */
const flota = document.createElement('div'); flota.className = 'foto-flota'; flota.innerHTML = '<img alt="">'; document.body.appendChild(flota);
document.addEventListener('kit:carta', e => {
  const el = e.detail.el;
  e.detail.productos.forEach(p => { PRODS[p.id] = p; });
  e.detail.categorias.forEach(c => { CATS[c.id] = c; });
  $$('.kit-carta__panel', el).forEach(pn => {
    const cat = CATS[pn.querySelector('.kit-item')?.dataset.cat];
    if (cat && !pn.querySelector('.bajada-cat')) {
      const tomar = !!pn.closest('#carta-tomar');
      pn.insertAdjacentHTML('afterbegin', `<div class="bajada-cat"><span>${esc(cat.bajada || '')}</span>${tomar ? '<span class="cols" aria-hidden="true"><span>Caliente</span><span>Frío</span></span>' : ''}</div>`);
    }
  });
  // alto fijo: la sección más larga manda, así cambiar de pestaña no mueve la página
  requestAnimationFrame(() => {
    let max = 0;
    $$('.kit-carta__panel', el).forEach(pn => { const h = pn.hidden; pn.hidden = false; max = Math.max(max, pn.offsetHeight); pn.hidden = h; });
    el.style.setProperty('--alto-hoja', max + 'px');
  });
  if (WOW.listo) WOW.refrescar();
  pintarBolsas(); pintarCompartir();
  try { contar(kit.carrito.lineas ? kit.carrito.lineas() : []); } catch (_) {}
});
document.addEventListener('pointerover', e => {
  if (!desk()) return;
  const it = e.target.closest('.hoja-carta .kit-item[data-photo]');
  if (!it) { flota.classList.remove('on'); return; }
  const img = flota.querySelector('img'); if (img.getAttribute('src') !== it.dataset.photo) img.src = it.dataset.photo;
  const r = it.getBoundingClientRect(), hoja = it.closest('.hoja').getBoundingClientRect();
  const izq = it.closest('.hoja-tomar') ? hoja.right + 16 : hoja.left - 236;
  flota.style.left = Math.max(8, Math.min(innerWidth - 228, izq)) + 'px';
  flota.style.top = Math.max(12, Math.min(innerHeight - 232, r.top + r.height / 2 - 110)) + 'px';
  flota.classList.add('on');
});
addEventListener('scroll', () => flota.classList.remove('on'), { passive: true });

/* ---------- calibrador: caliente/frío, leche, sabor, molienda ---------- */
const calib = $('#calib');
let cal = null, calOrigen = null;
function abrirCalib(id, origen, preset = {}) {
  const p = PRODS[id]; if (!p) return;
  calOrigen = origen;
  cal = { p, variante: preset.variante || p.variantes?.[0]?.id, opc: {} };
  (p.opciones || []).forEach(o => { cal.opc[o.id] = preset.opc?.[o.id] || o.valores[0].id; });
  $('#calib-tit').textContent = p.nombre;
  $('#calib-desc').textContent = p.descripcion || '';
  const grupos = [];
  if (p.variantes && p.variantes.length > 1) grupos.push({ id: '_v', nombre: 'Cómo lo querés', valores: p.variantes.map(v => ({ id: v.id, nombre: `${v.nombre} · ${pesos(v.precio)}` })) });
  (p.opciones || []).forEach(o => grupos.push(o));
  $('#calib-grupos').innerHTML = grupos.map(g => `<fieldset class="grupo"><legend>${esc(g.nombre)}</legend><div class="chips" role="radiogroup">${g.valores.map(v => `<button type="button" class="chip" role="radio" data-g="${esc(g.id)}" data-v="${esc(v.id)}" aria-checked="${(g.id === '_v' ? cal.variante : cal.opc[g.id]) === v.id}">${esc(v.nombre)}</button>`).join('')}</div></fieldset>`).join('');
  calPrecio();
  calib.hidden = false; bloquear(true);
  setTimeout(() => $('#calib-ok').focus(), 50);
}
function calPrecio() { const v = cal.p.variantes?.find(x => x.id === cal.variante); $('#calib-precio').textContent = pesos(v ? v.precio : cal.p.precio); }
function cerrarPop(el) { if (el.hidden) return; el.hidden = true; bloquear(false); }
$('#calib-grupos').addEventListener('click', e => {
  const c = e.target.closest('.chip'); if (!c) return;
  if (c.dataset.g === '_v') cal.variante = c.dataset.v; else cal.opc[c.dataset.g] = c.dataset.v;
  $$(`.chip[data-g="${c.dataset.g}"]`, calib).forEach(x => x.setAttribute('aria-checked', x === c));
  calPrecio();
});
$('#calib-ok').addEventListener('click', () => {
  kit.carrito.agregar(cal.p.id, 1, { variante: cal.variante, opc: Object.keys(cal.opc).length ? cal.opc : undefined, origen: calOrigen || $('#calib-ok') });
  cerrarPop(calib);
});
document.addEventListener('click', e => {
  const b = e.target.closest('[data-calib]'); if (b) { abrirCalib(b.dataset.calib, b); return; }
  const m = e.target.closest('[data-mas]'); if (m) { kit.carrito.agregar(m.dataset.mas, 1, { origen: m }); return; }
  if (e.target.closest('[data-cerrar]')) cerrarPop(e.target.closest('.calib'));
});
addEventListener('keydown', e => { if (e.key === 'Escape') $$('.calib').forEach(cerrarPop); });

/* ---------- comunidad ---------- */
const comu = $('#comu');
$('#abrir-comunidad').addEventListener('click', () => { comu.hidden = false; bloquear(true); setTimeout(() => $('#comu-nombre').focus(), 50); });
$('#comu-form').addEventListener('submit', e => {
  e.preventDefault();
  const txt = `¡Hola Kuarto! Quiero sumarme a la comunidad Kuarto. Soy ${$('#comu-nombre').value.trim()}, mi WhatsApp es ${$('#comu-tel').value.trim()}.${$('#comu-est').checked ? ' Soy estudiante / comercio vecino.' : ''}`;
  window.open(`https://wa.me/${WA}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  e.target.reset(); cerrarPop(comu);
});
(function disco() {
  const s = $('#com-disco'); if (!s) return;
  const NS = 'http://www.w3.org/2000/svg';
  const pt = (r, a) => [r * Math.cos(a * Math.PI / 180), r * Math.sin(a * Math.PI / 180)];
  let h = '<circle r="99" fill="var(--pastina)"/>';
  for (let i = 0; i < 40; i++) { const a0 = i * 9 + .8, a1 = (i + 1) * 9 - .8; const [x0, y0] = pt(97, a0), [x1, y1] = pt(97, a1), [x2, y2] = pt(86, a1), [x3, y3] = pt(86, a0);
    h += `<path d="M${x0},${y0} A97,97 0 0 1 ${x1},${y1} L${x2},${y2} A86,86 0 0 0 ${x3},${y3}Z" fill="${i % 2 ? 'var(--papel)' : 'var(--tinta)'}"/>`; }
  const fotos = ['071', '109', '101', '021'];
  [180, 270, 0, 90].forEach((a, i) => {
    const [x0, y0] = pt(82, a), [x1, y1] = pt(82, a + 90);
    const sx = Math.cos((a + 45) * Math.PI / 180) < 0 ? -82 : 0, sy = Math.sin((a + 45) * Math.PI / 180) < 0 ? -82 : 0;
    const d = `M0,0 L${x0},${y0} A82,82 0 0 1 ${x1},${y1}Z`;
    h += `<clipPath id="cc${i}"><path d="${d}"/></clipPath>`;
    h += i < 3 ? `<g class="cq" style="transition-delay:${.15 + i * .25}s"><image href="img/c/${fotos[i]}.webp" x="${sx}" y="${sy}" width="82" height="82" preserveAspectRatio="xMidYMid slice" clip-path="url(#cc${i})"/><path d="${d}" fill="none" stroke="var(--pastina)" stroke-width="2"/></g>`
      : `<path d="${d}" fill="var(--papel)" stroke="var(--terra)" stroke-width="1.6" stroke-dasharray="4 3"/>`;
  });
  h += '<circle r="30" fill="var(--papel)" stroke="var(--pastina)" stroke-width="1.5"/><text y="-2" text-anchor="middle" style="font:700 18px Ubuntu;fill:var(--terra)">¾</text><text y="15" text-anchor="middle" style="font:400 9px \'Patrick Hand\';fill:var(--oliva)">de tu Kuarto</text>';
  s.innerHTML = h;
})();

function pintarCompartir() {
  const el = $('#compartir'), p = PRODS.experiencia; if (!el || !p) return;
  el.innerHTML = `<div><b>${esc(p.nombre)}</b><span>${esc(p.descripcion || '')}</span></div><div class="it-der"><b class="cp-pre">${pesos(p.precio)}</b><button class="btn-mas" type="button" data-mas="experiencia" aria-label="Sumar ${esc(p.nombre)}">+<b data-n="experiencia"></b></button></div>`;
}

/* ---------- café en grano: bolsas ---------- */
const COLOR_LINEA = { tolva: '#4E4A24', especiales: '#A3482A', 'fuera-serie': '#2F2C15', cosecha: '#C97B5A', limitada: '#1F1D16' };
const LINEA = { tolva: 'La de la casa', especiales: 'Especiales', 'fuera-serie': 'Fuera de serie', cosecha: 'Cosecha especial', limitada: 'Edición limitada' };
function pintarBolsas() {
  const el = $('#bolsas'); if (!el) return;
  const ps = Object.values(PRODS).filter(p => p.categoria === 'grano');
  if (!ps.length || el.dataset.firma === String(ps.map(p => p.id + p.precio).join())) return;
  el.dataset.firma = ps.map(p => p.id + p.precio).join();
  el.innerHTML = ps.map(p => {
    const desc = (p.descripcion || '').replace(/\s*\$ [\d.]+ por transferencia\.?/, '');
    const tr = (p.descripcion || '').match(/\$ [\d.]+ por transferencia/);
    return `<article class="bolsa">
      <div class="bolsa-foto">${p.foto ? `<img src="${esc(p.foto)}" alt="" width="360" height="360" loading="lazy" decoding="async">` : `<span class="sin">${esc(p.nombre)}</span>`}</div>
      <span class="bolsa-linea" style="--c:${COLOR_LINEA[p.id] || '#A3482A'}"><i></i>${esc(LINEA[p.id] || 'Puerto Blest')}</span>
      <h3>${esc(p.nombre)}</h3><p>${esc(desc)}</p>
      <div class="bolsa-pie"><div><b>${pesos(p.precio)}</b><small>250 g${tr ? ' · ' + esc(tr[0]) : ''}</small></div>
      <button class="btn-mas" type="button" data-calib="${esc(p.id)}" aria-label="Sumar ${esc(p.nombre)}">+<b data-n="${esc(p.id)}"></b></button></div>
    </article>`;
  }).join('');
}

/* ================= WOW · Completá tu Kuarto ================= */
const PASOS = [
  { id: 'cafe', frac: '¼', nom: 'tu café', titulo: 'Tu café', a0: 180, items: [
    { id: 'latte', c: 'Latte', f: '071' }, { id: 'cortado', c: 'Capuccino', f: '031' },
    { id: 'latte-doble', c: 'Latte doble', f: '070' }, { id: 'filtrado', c: 'Filtrado', f: '014' }] },
  { id: 'dulce', frac: '2/4', nom: 'algo dulce', titulo: 'Algo dulce', a0: 270, items: [
    { id: 'roll-canela', c: 'Roll de canela', f: '109' }, { id: 'medialuna', c: 'Medialuna', f: '088', al: 'xMidYMax' },
    { id: 'cookie-ny', c: 'Cookie NY', f: '083', al: 'xMidYMax' }, { id: 'croissant', c: 'Croissant', f: '036' }] },
  { id: 'salado', frac: '¾', nom: 'algo salado', titulo: 'Algo salado', a0: 0, items: [
    { id: 'chipa', c: 'Chipá x2', f: '101' }, { id: 'chipa-sand', c: 'Chipá sándwich', f: '069' }] },
  { id: 'grano', frac: '4/4', nom: 'para casa', titulo: '¼ kg para casa', a0: 90, molienda: true, items: [
    { id: 'tolva', c: 'Nuestra Tolva', f: '021' }, { id: 'fuera-serie', c: 'Fuera de serie', f: '054' }, { id: 'cosecha', c: 'Cosecha especial', f: '040' }] }
];
const WOW = { listo: false, refrescar() {} };
(function wow() {
  const svg = $('#mesa-svg'); if (!svg) return;
  const NS = 'http://www.w3.org/2000/svg';
  const el = (t, a = {}, p) => { const e = document.createElementNS(NS, t); for (const k in a) e.setAttribute(k, a[k]); p && p.appendChild(e); return e; };
  const R = 84, RP = 46, rad = a => a * Math.PI / 180;
  const pt = (r, a) => [+(r * Math.cos(rad(a))).toFixed(2), +(r * Math.sin(rad(a))).toFixed(2)];
  const info = it => { const p = PRODS[it.id] || {}; const v = p.variantes?.[0]; return { n: p.nombre || it.c, d: p.descripcion || '', p: v ? v.precio : p.precio, variante: v?.id }; };

  const defs = el('defs', {}, svg);
  el('circle', { r: 99.5, fill: 'var(--pastina)' }, svg);
  for (let i = 0; i < 48; i++) {
    const a0 = i * 7.5 + .7, a1 = (i + 1) * 7.5 - .7;
    const [x0, y0] = pt(98, a0), [x1, y1] = pt(98, a1), [x2, y2] = pt(87, a1), [x3, y3] = pt(87, a0);
    el('path', { d: `M${x0},${y0} A98,98 0 0 1 ${x1},${y1} L${x2},${y2} A87,87 0 0 0 ${x3},${y3}Z`, fill: i % 2 ? 'var(--papel)' : 'var(--tinta)' }, svg);
  }
  const quads = PASOS.map((p, qi) => {
    const a0 = p.a0, a1 = p.a0 + 90;
    const [x0, y0] = pt(R, a0), [x1, y1] = pt(R, a1);
    const cuña = `M0,0 L${x0},${y0} A${R},${R} 0 0 1 ${x1},${y1}Z`;
    const cp = el('clipPath', { id: 'cq' + qi }, defs); el('path', { d: cuña }, cp);
    const g = el('g', { class: 'q', 'data-q': qi, role: 'button', tabindex: 0, 'aria-label': `Cuarto ${qi + 1}: ${p.titulo}` }, svg);
    el('path', { d: cuña, fill: 'var(--pastina)' }, g);
    const sx = Math.cos(rad(a0 + 45)) < 0 ? -R : 0, sy = Math.sin(rad(a0 + 45)) < 0 ? -R : 0;
    const img = el('image', { x: sx, y: sy, width: R, height: R, preserveAspectRatio: 'xMidYMid slice', 'clip-path': `url(#cq${qi})` }, g);
    const tg = el('g', { 'clip-path': `url(#cq${qi})` }, g);
    [[47, 56.5, 7], [57.5, 66.5, 8], [67.5, 75.5, 10], [76.5, 84, 11]].forEach(([r0, r1, n], ai) => {
      for (let k = 0; k < n; k++) {
        const b0 = a0 + k * 90 / n + .9, b1 = a0 + (k + 1) * 90 / n - .9;
        const [p0x, p0y] = pt(r1, b0), [p1x, p1y] = pt(r1, b1), [p2x, p2y] = pt(r0, b1), [p3x, p3y] = pt(r0, b0);
        const negra = (ai === 1 && k % 2 === 1) || (ai === 3 && k % 3 === 1);
        el('path', { d: `M${p0x},${p0y} A${r1},${r1} 0 0 1 ${p1x},${p1y} L${p2x},${p2y} A${r0},${r0} 0 0 0 ${p3x},${p3y}Z`, fill: negra ? 'var(--tinta)' : 'var(--papel)', class: 'tes', style: `--d:${ai * 90 + k * 25}` }, tg);
      }
    });
    const [tx, ty] = pt(65, a0 + 45);
    const vg = el('g', { class: 'vacio-g' }, g);
    el('rect', { x: tx - 19, y: ty - 13, width: 38, height: 26, rx: 5, fill: 'var(--papel)', stroke: 'var(--oliva)', 'stroke-width': 1 }, vg);
    el('text', { x: tx, y: ty - 1, 'text-anchor': 'middle', class: 'vacio-num' }, vg).textContent = p.frac;
    el('text', { x: tx, y: ty + 8.5, 'text-anchor': 'middle', class: 'vacio-txt' }, vg).textContent = p.nom;
    el('path', { d: cuña, fill: 'none', stroke: 'var(--pastina)', 'stroke-width': 1.6, class: 'borde' }, g);
    return { g, img };
  });
  el('circle', { r: RP, fill: 'var(--papel)', stroke: 'var(--pastina)', 'stroke-width': 1.5 }, svg);
  for (let i = 0; i < 28; i++) { const [x, y] = pt(RP - 2.6, i * 360 / 28); el('rect', { x: x - 1.3, y: y - 1.3, width: 2.6, height: 2.6, fill: 'var(--tinta)', transform: `rotate(${i * 360 / 28 + 45} ${x} ${y})` }, svg); }

  const plato = $('#plato'), fila = $('#fichas-fila'), pasoTxt = $('#fichas-paso'), mol = $('#molienda');
  const eleg = [null, null, null, null];
  let activo = 0, molienda = 'grano', avance;
  const MOL = [['grano', 'En grano'], ['fina', 'Fina'], ['media', 'Media'], ['gruesa', 'Gruesa']];
  const opts = (qi) => qi === 3 ? { opc: { molienda } } : (eleg[qi] && info(eleg[qi]).variante ? { variante: info(eleg[qi]).variante } : {});

  const pintar = h => { plato.innerHTML = `<div class="p-in">${h}</div>`; };
  function platoItem(qi) {
    const it = eleg[qi], p = PASOS[qi], f = info(it);
    pintar(`<span class="p-paso">${p.frac} · ${p.nom}</span><span class="p-nom">${esc(f.n)}</span><span class="p-desc">${esc(f.d)}</span><span class="p-pre">${pesos(f.p)}</span><button class="p-btn" type="button" data-sumar="${qi}">Sumar +</button>`);
  }
  const platoInicio = () => pintar(`<span class="p-ini">Elegí<b>${PASOS[activo].titulo.toLowerCase()}</b></span>`);
  function platoCompleto() {
    const tot = eleg.reduce((s, i) => s + (info(i).p || 0), 0);
    pintar(`<span class="p-paso">¡Kuarto completo!</span><span class="p-pre p-tot">${pesos(tot)}</span><button class="p-btn" type="button" data-sumar="todo">Sumar los 4</button><button class="p-btn sec" type="button" data-otro>Armar otro</button>`);
  }
  function fichas() {
    const p = PASOS[activo];
    pasoTxt.innerHTML = `<b>${p.frac}</b> · ${p.titulo}${eleg[activo] ? '' : ' · tocá o arrastrá a la mesa'}`;
    fila.style.setProperty('--n', p.items.length);
    fila.innerHTML = p.items.map((it, i) => `<button class="ficha${eleg[activo] && eleg[activo].id === it.id ? ' elegida' : ''}" type="button" data-i="${i}" style="--i:${i}"><img src="img/c/${it.f}.webp" alt="" width="62" height="62" loading="lazy" decoding="async"><span>${esc(it.c)}</span><small>${pesos(info(it).p)}</small></button>`).join('');
    mol.innerHTML = p.molienda ? `<span class="sr-only">Molienda:</span>` + MOL.map(([id, n]) => `<button type="button" class="chip" role="radio" data-mol="${id}" aria-checked="${id === molienda}">${n}</button>`).join('') : '';
    quads.forEach((q, i) => q.g.classList.toggle('activo', i === activo));
  }
  mol.addEventListener('click', e => { const c = e.target.closest('[data-mol]'); if (!c) return; molienda = c.dataset.mol; $$('[data-mol]', mol).forEach(x => x.setAttribute('aria-checked', x === c)); });
  function llenar(qi, it) {
    const q = quads[qi];
    q.img.setAttribute('preserveAspectRatio', (it.al || 'xMidYMid') + ' slice');
    q.img.setAttribute('href', `img/${it.f}-s.webp`);
    q.g.classList.remove('lleno'); void q.g.getBBox();
    requestAnimationFrame(() => q.g.classList.add('lleno'));
  }
  function elegir(i) {
    const it = PASOS[activo].items[i]; const qi = activo;
    eleg[qi] = it; llenar(qi, it); platoItem(qi); fichas();
    clearTimeout(avance);
    const sig = [1, 2, 3, 0].map(k => (qi + k) % 4).find(k => !eleg[k]);
    if (sig === undefined) { avance = setTimeout(platoCompleto, 1300); return; }
    avance = setTimeout(() => { activo = sig; fichas(); }, 900);
  }
  quads.forEach((q, i) => {
    const ir = () => { clearTimeout(avance); activo = i; fichas(); eleg[i] ? platoItem(i) : platoInicio(); };
    q.g.addEventListener('click', ir);
    q.g.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); ir(); } });
  });
  plato.addEventListener('click', e => {
    const s = e.target.closest('[data-sumar]');
    if (s) {
      const qs = s.dataset.sumar === 'todo' ? [0, 1, 2, 3] : [+s.dataset.sumar];
      qs.forEach(qi => eleg[qi] && kit.carrito.agregar(eleg[qi].id, 1, { ...opts(qi), origen: s }));
      s.textContent = '¡Sumado!'; return;
    }
    if (e.target.closest('[data-otro]')) { eleg.fill(null); quads.forEach(q => q.g.classList.remove('lleno')); activo = 0; fichas(); platoInicio(); }
  });
  const mesa = $('#mesa'); let drag = null;
  fila.addEventListener('pointerdown', e => { const f = e.target.closest('.ficha'); if (!f) return; drag = { f, x: e.clientX, y: e.clientY, mov: false, id: e.pointerId }; f.setPointerCapture(e.pointerId); });
  fila.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    if (!drag.mov && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) > 8) {
      drag.mov = true; const g = document.createElement('img'); g.className = 'fantasma'; g.src = drag.f.querySelector('img').src; g.alt = ''; document.body.appendChild(g); drag.g = g;
    }
    if (drag.mov) {
      drag.g.style.left = e.clientX + 'px'; drag.g.style.top = e.clientY + 'px';
      const r = mesa.getBoundingClientRect();
      drag.sobre = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2)) < r.width / 2;
      mesa.classList.toggle('apunta', drag.sobre);
    }
  });
  const soltar = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const d = drag; drag = null; mesa.classList.remove('apunta'); if (d.g) d.g.remove();
    if (e.type === 'pointercancel') return;
    if (!d.mov || d.sobre) elegir(+d.f.dataset.i);
  };
  fila.addEventListener('pointerup', soltar); fila.addEventListener('pointercancel', soltar);
  fila.addEventListener('keydown', e => { const f = e.target.closest('.ficha'); if (f && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); elegir(+f.dataset.i); } });
  WOW.listo = true;
  WOW.refrescar = () => { fichas(); const qi = eleg.findIndex((x, i) => x && i === activo); if (eleg.every(Boolean)) platoCompleto(); else if (eleg[activo]) platoItem(activo); else platoInicio(); };
  fichas(); platoInicio();
})();
pintarBolsas();
