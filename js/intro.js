(() => {
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const html = document.documentElement;
const desk = () => innerWidth >= 1024;
/* ---------- estado abierto / cerrado (hora de Buenos Aires) ---------- */
const HORARIO = { 1: [[450, 750], [930, 1170]], 2: [[450, 750], [930, 1170]], 3: [[450, 750], [930, 1170]], 4: [[450, 750], [930, 1170]], 5: [[450, 750], [930, 1170]], 6: [[540, 1080]], 0: [] };
const hhmm = m => Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0') + ' hs';
function estado() {
  const p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Argentina/Buenos_Aires', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23' }).formatToParts(new Date());
  const g = t => p.find(x => x.type === t).value;
  const dia = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(g('weekday'));
  const min = +g('hour') * 60 + +g('minute');
  const hoy = HORARIO[dia];
  const ab = hoy.find(([a, c]) => min >= a && min < c);
  let txt;
  if (ab) txt = 'Abierto hasta las ' + hhmm(ab[1]);
  else {
    const prox = hoy.find(([a]) => a > min);
    if (prox) txt = 'Abre hoy a las ' + hhmm(prox[0]);
    else {
      let d = (dia + 1) % 7, k = 1; while (!HORARIO[d].length) { d = (d + 1) % 7; k++; }
      const nom = ['el domingo', 'el lunes', 'el martes', 'el miércoles', 'el jueves', 'el viernes', 'el sábado'][d];
      txt = 'Abre ' + (k === 1 ? 'mañana' : nom) + ' a las ' + hhmm(HORARIO[d][0][0]);
    }
  }
  $$('[data-estado]').forEach(e => { e.textContent = txt; e.classList.toggle('abierto', !!ab); });
}
estado(); setInterval(estado, 60000);

/* ---------- entradas ---------- */
const io = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visto'); io.unobserve(e.target); } }), { threshold: .18 });
const heroVisible = () => $$('.hero').forEach(h => h.classList.add('visto'));
$$('.wow-cab, .fichas, .sec-cab, .hojas, .bolsas, .tips, .com-txt, .galeria, .resenas, .lle-info, .lle-mapa').forEach(e => { e.classList.add('rv'); io.observe(e); });
$$('.comunidad').forEach(e => io.observe(e));

/* ---------- intro: la banda de la carta ocupa todo y se recoge ---------- */
const intro = $('#intro');
if (html.classList.contains('con-intro')) {
  const celu = !desk();
  const heroImg = $('.hero-a img');
  const listo = Promise.race([
    Promise.all([document.fonts.ready, heroImg.decode ? heroImg.decode().catch(() => {}) : 0]),
    new Promise(r => setTimeout(r, celu ? 250 : 600))
  ]);
  listo.then(() => {
    intro.classList.add('va');
    setTimeout(() => {
      const b = $('.banda-logo').getBoundingClientRect();
      const m = $('.intro-logo').getBoundingClientRect();
      const dx = (b.left + b.width / 2) - (m.left + m.width / 2);
      const dy = (b.top + b.height / 2) - (m.top + m.height / 2);
      const esc_ = desk() ? b.height / m.width : $('.banda-logo .logo').getBoundingClientRect().width / m.width;
      intro.style.setProperty('--viaje', `translate(${dx}px, ${dy}px) scale(${esc_}) ${desk() ? 'rotate(-90deg)' : ''}`);
      intro.style.setProperty('--recoge', desk() ? `inset(0 calc(100% - ${$('.banda').offsetWidth}px) 0 0)` : `inset(0 0 calc(100% - ${$('.banda').offsetHeight}px) 0)`);
      intro.classList.add('recoge');
      setTimeout(heroVisible, celu ? 200 : 300);
      setTimeout(() => { html.classList.remove('con-intro'); intro.remove(); }, celu ? 620 : 780);
    }, celu ? 900 : 1300);
  });
} else { intro && intro.remove(); heroVisible(); }

})();
