// Acuario de la sala de espera: toca el agua y los peces van por la comida
(() => {
  const lienzo = document.getElementById('acuario'), hero = lienzo.parentElement, c = lienzo.getContext('2d');
  let W = 0, H = 0, peces = [], comida = [], burbujas = [], corales = [], t = 0, activo = false, visible = false;
  const TIPOS = [['#ff7a2e', '#fff', '#1b1147'], ['#2f8bff', '#f4bd24', '#0b1c4d'], ['#f4bd24', '#fff', '#8a5a00'], ['#ea4a2c', '#ffd354', '#5a1206'], ['#a77bff', '#f4bd24', '#34156e']];
  function medir() {
    const d = Math.min(2, devicePixelRatio || 1); W = hero.clientWidth; H = hero.clientHeight;
    lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
    const n = W < 700 ? 6 : 12;
    if (peces.length !== n) peces = Array.from({ length: n }, (_, i) => ({ x: W * (.45 + (i * .37) % .55), y: H * (.2 + (i * .29) % .6), vx: i % 2 ? 1 : -1, vy: 0, s: (W < 700 ? 15 : 22) + (i % 4) * 6, k: TIPOS[i % 5], f: i * 1.7 }));
    corales = Array.from({ length: Math.ceil(W / 74) }, (_, i) => ({ x: i * 74 + (i * 31) % 40, h: 50 + (i * 47) % 100, k: ['#d92f52', '#ea4a2c', '#7a4bd0', '#f4bd24', '#c94fa0'][i % 5], n: 3 + i % 3 }));
    if (!activo) dibujar();
  }
  function pez(p) {
    const s = p.s, cola = Math.sin(t / 7 + p.f) * .35 * Math.min(1.6, Math.hypot(p.vx, p.vy) * .7 + .4);
    c.save(); c.translate(p.x, p.y); if (p.vx < 0) c.scale(-1, 1); c.rotate(Math.max(-.5, Math.min(.5, p.vy * .3)));
    c.fillStyle = p.k[0];
    c.beginPath(); c.moveTo(-s * .8, 0); c.quadraticCurveTo(-s * 1.4, -s * .75 + cola * s, -s * 1.75, -s * .6 + cola * s); c.quadraticCurveTo(-s * 1.4, cola * s, -s * 1.75, s * .6 + cola * s); c.quadraticCurveTo(-s * 1.4, s * .75 + cola * s, -s * .8, 0); c.fill();
    c.beginPath(); c.moveTo(-s * .5, -s * .5); c.quadraticCurveTo(0, -s * 1.15, s * .5, -s * .45); c.fill();
    c.beginPath(); c.ellipse(0, 0, s * 1.08, s * .66, 0, 0, 7); c.fill();
    c.save(); c.clip(); c.fillStyle = p.k[1]; c.fillRect(s * .2, -s, s * .22, s * 2); c.fillRect(-s * .55, -s, s * .22, s * 2); c.restore();
    c.fillStyle = '#fff'; c.beginPath(); c.arc(s * .68, -s * .14, s * .17, 0, 7); c.fill();
    c.fillStyle = p.k[2]; c.beginPath(); c.arc(s * .72, -s * .14, s * .09, 0, 7); c.fill(); c.restore();
  }
  function dibujar() {
    const a = c.createLinearGradient(0, 0, 0, H); a.addColorStop(0, '#3d2a9e'); a.addColorStop(.6, '#281a78'); a.addColorStop(1, '#1b1147');
    c.fillStyle = a; c.fillRect(0, 0, W, H);
    c.fillStyle = 'rgba(160,150,255,.09)';
    for (let i = 0; i < 5; i++) { const x = W * (.12 + i * .22) + Math.sin(t / 130 + i) * 40; c.beginPath(); c.moveTo(x, 0); c.lineTo(x + 70, 0); c.lineTo(x + 230, H); c.lineTo(x + 20, H); c.fill(); }
    corales.forEach((o, i) => {
      c.strokeStyle = o.k; c.lineCap = 'round'; c.lineWidth = 13; c.globalAlpha = .85;
      for (let j = 0; j < o.n; j++) { const dx = (j - (o.n - 1) / 2) * 22, v = Math.sin(t / 60 + i + j) * 7; c.beginPath(); c.moveTo(o.x, H); c.quadraticCurveTo(o.x + dx * .3, H - o.h * .6, o.x + dx + v, H - o.h + Math.abs(dx) * .5); c.stroke(); }
    });
    c.globalAlpha = 1;
    c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 1.5; burbujas.forEach(b => { c.beginPath(); c.arc(b.x, b.y, b.r, 0, 7); c.stroke(); });
    c.fillStyle = '#ffd354'; comida.forEach(m => { c.beginPath(); c.arc(m.x, m.y, 4.5, 0, 7); c.fill(); });
    peces.forEach(pez);
  }
  function mover() {
    t++;
    if (t % 26 === 0) burbujas.push({ x: W * .9 + Math.random() * 30, y: H - 20, r: 2 + Math.random() * 6 });
    burbujas = burbujas.filter(b => { b.y -= 1.1 + b.r * .12; b.x += Math.sin((b.y + b.r * 9) / 22) * .5; return b.y > -10; });
    comida.forEach(m => { m.y += .65; m.x += Math.sin(m.y / 18) * .4; });
    peces.forEach(p => {
      const meta = comida.reduce((b, m) => { const d = Math.hypot(m.x - p.x, m.y - p.y); return !b || d < b.d ? { m, d } : b; }, null);
      if (meta) {
        p.vx += (meta.m.x - p.x) / meta.d * .16; p.vy += (meta.m.y - p.y) / meta.d * .16;
        if (meta.d < p.s) { comida = comida.filter(m => m !== meta.m); p.s = Math.min(p.s + .6, 48); }
      } else { p.vx += (Math.sign(p.vx || 1) * 1 - p.vx) * .03; p.vy += Math.sin(t / 60 + p.f) * .012 - p.vy * .04; }
      const v = Math.hypot(p.vx, p.vy), tope = meta ? 3.6 : 1.4; if (v > tope) { p.vx *= tope / v; p.vy *= tope / v; }
      // en pantalla ancha los peces se quedan del lado del texto libre
      const izq = W < 700 ? 30 : W * .42;
      if (p.x < izq && !meta) p.vx += .09; if (p.x > W - 40) p.vx -= .09;
      if (p.y < 50) p.vy += .06; if (p.y > H - 90) p.vy -= .06;
      p.x += p.vx; p.y += p.vy;
    });
    comida = comida.filter(m => m.y < H - 12);
  }
  function ciclo() { if (!visible) { activo = false; return; } mover(); dibujar(); requestAnimationFrame(ciclo); }
  lienzo.addEventListener('click', e => {
    const r = lienzo.getBoundingClientRect();
    for (let i = 0; i < 6 && comida.length < 60; i++) comida.push({ x: e.clientX - r.left + (i - 2.5) * 13, y: e.clientY - r.top + (i % 3) * 9 });
    if (QUIETO) dibujar();
  });
  medir(); addEventListener('resize', medir);
  if (!QUIETO) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !activo) { activo = true; ciclo(); } }).observe(lienzo);
})();

const VISITAS = [
  ['Un perro', 'Tráelo con correa, aunque sea tranquilo', 'En la sala puede haber otros perros. Si ya tiene cartilla o estudios, tráelos: ahorran preguntas y tiempo.'],
  ['Un gato', 'Tráelo en transportadora, con una cobija de casa', 'El olor conocido lo calma. Si no quiere salir, no lo saques: el médico puede empezar por la parte de arriba.'],
  ['Un conejo', 'No lo dejes en ayuno', 'A los conejos les hace daño dejar de comer. Trae su heno, y si lleva horas sin comer dilo al llegar, porque es urgente.'],
  ['Un ave', 'Tapa la jaula y evita las corrientes de aire', 'No laves la jaula antes de venir: sus heces le dicen mucho al médico.'],
];
const visitas = document.querySelector('.visitas'), consejo = document.querySelector('.consejo');
visitas.innerHTML = VISITAS.map(v => `<button type="button">${v[0]}</button>`).join('');
function visita(i) {
  [...visitas.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  consejo.querySelector('h3').textContent = VISITAS[i][1];
  consejo.querySelector('p').textContent = VISITAS[i][2];
}
visitas.addEventListener('click', e => { const i = [...visitas.children].indexOf(e.target); if (i >= 0) visita(i); });
visita(0);
