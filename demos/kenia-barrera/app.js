// Corte de un diente: la profundidad de la bolsa (mm) mueve encía, hueso y sonda
const ESTADOS = [
  { max: 3, titulo: 'Encía sana', texto: 'De 1 a 3 mm, la encía abraza al diente y se limpia bien con cepillo e hilo.', encia: '#f7a8a0' },
  { max: 5, titulo: 'Ya hay una bolsa', texto: 'Desde 4 mm se acumulan bacterias donde el cepillo no llega. Conviene valorarlo.', encia: '#ec6f69' },
  { max: 8, titulo: 'Bolsa profunda', texto: 'Con 6 mm o más, el hueso que sostiene al diente puede estar perdiéndose.', encia: '#d2403f' },
];
const MM = 20, MARGEN = 172, C = 200;
const raiz = y => 66 - (y - MARGEN) * .155; // medio ancho de la raíz a la altura y

function pintarEncia(mm) {
  const e = ESTADOS.find(x => mm <= x.max);
  const fondo = MARGEN + mm * MM, hueso = fondo + 2 * MM;
  const lado = s => {
    const x = (d, y) => C + s * (raiz(y) + d), borde = s < 0 ? -600 : 1040;
    return `<path d="M${borde} ${hueso + 6}C${x(60, hueso)} ${hueso + 4} ${x(30, hueso)} ${hueso} ${x(3, hueso)} ${hueso}L${x(3, 440)} 470H${borde}Z" fill="#f3dfbd"/>
      <path d="M${x(3 + mm * 1.6, MARGEN)} ${MARGEN}Q${x(34, MARGEN)} ${MARGEN - 6} ${x(52, MARGEN)} ${MARGEN + 40}Q${x(70, MARGEN)} ${MARGEN + 74} ${borde} ${MARGEN + 78}V${hueso + 8}C${x(60, hueso)} ${hueso + 5} ${x(30, hueso)} ${hueso + 1} ${x(2, hueso)} ${hueso + 1}L${x(1, fondo)} ${fondo}Z" fill="${e.encia}"/>`;
  };
  const sx = y => C + raiz(y) + 4 + mm * .5;
  const marcas = Array.from({ length: mm }, (_, i) => `<line x1="${sx(MARGEN) - 6}" x2="${sx(MARGEN) + 6}" y1="${MARGEN + i * MM}" y2="${MARGEN + i * MM}" stroke="#0b2c4a" stroke-width="2.5"/>`).join('');
  document.getElementById('encia').innerHTML = `<rect x="100" y="436" width="200" height="40" fill="#f3dfbd"/>${lado(-1)}${lado(1)}
    <path d="M${C - 66} ${MARGEN}C${C - 92} 118 ${C - 90} 50 ${C - 58} 34C${C - 32} 24 ${C - 18} 46 ${C} 46C${C + 18} 46 ${C + 32} 24 ${C + 58} 34C${C + 90} 50 ${C + 92} 118 ${C + 66} ${MARGEN}Q${C} ${MARGEN + 16} ${C - 66} ${MARGEN}Z" fill="#fff" stroke="#cfe0e4" stroke-width="2"/>
    <path d="M${C - 66} ${MARGEN}Q${C} ${MARGEN + 16} ${C + 66} ${MARGEN}L${C + raiz(420)} 420Q${C} 466 ${C - raiz(420)} 420Z" fill="#ffeecb" stroke="#ead7ae" stroke-width="2"/>
    <path d="M${sx(MARGEN) + 70} 4L${sx(MARGEN)} 92L${sx(fondo)} ${fondo - 2}" fill="none" stroke="#5d7488" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"/>${marcas}
    <text x="${sx(MARGEN) + 24}" y="${MARGEN - 22}" font-size="19" font-weight="700" fill="#0b2c4a">sonda</text>
    <text x="352" y="455" font-size="19" font-weight="700" fill="#6b5327">hueso</text>`;
  document.getElementById('mm').textContent = mm;
  document.getElementById('titulo-mm').textContent = e.titulo;
  document.getElementById('texto-mm').textContent = e.texto;
}
const nivel = document.getElementById('nivel');
nivel.addEventListener('input', () => pintarEncia(Number(nivel.value)));
pintarEncia(2);

document.querySelector('.puntos').innerHTML = '<i></i>'.repeat(40);

// Chorro de aire, agua y polvo que va limpiando un diente
(() => {
  const lienzo = document.getElementById('chorro'), c = lienzo.getContext('2d');
  const diente = new Path2D('M330 470C290 380 300 320 282 250C262 170 300 96 372 104C402 108 416 124 440 124C464 124 478 108 508 104C580 96 618 170 598 250C580 320 590 380 550 470Z');
  const manchas = Array.from({ length: 70 }, (_, i) => ({ x: 292 + ((i * 83) % 300), y: 130 + ((i * 131) % 320), r: 9 + (i % 5) * 4, v: 1 }));
  let gotas = [], t = 0, visible = false, activo = false;
  const boca = () => ({ x: 120, y: 260 + Math.sin(t / 95) * 165 });
  function cuadro() {
    t++;
    const b = boca();
    for (let i = 0; i < 5; i++) gotas.push({ x: b.x, y: b.y, vx: 8 + Math.random() * 4, vy: (Math.random() - .5) * 2.2, k: Math.random(), n: 0 });
    gotas = gotas.filter(g => {
      g.x += g.vx; g.y += g.vy; g.n++;
      if (g.vx > 0 && g.x > 290 + g.k * 240) { g.vx = -2 - Math.random() * 3; g.vy = (Math.random() - .5) * 8; g.n = 60; }
      return g.n < 84 && g.x < 640;
    });
    manchas.forEach(m => { if (Math.abs(m.y - b.y) < 34) m.v = Math.max(0, m.v - .03); });
    if (manchas.every(m => m.v === 0) && t % 600 === 0) manchas.forEach(m => { m.v = 1; });
    dibujar(b);
  }
  function dibujar(b) {
    c.clearRect(0, 0, 640, 520);
    c.fillStyle = '#fff'; c.fill(diente);
    c.save(); c.clip(diente);
    c.fillStyle = '#e3eef2'; c.fillRect(520, 90, 90, 390);
    manchas.forEach(m => { c.globalAlpha = m.v * .75; c.fillStyle = '#c79a4e'; c.beginPath(); c.arc(m.x, m.y, m.r, 0, 7); c.fill(); });
    c.restore(); c.globalAlpha = 1;
    gotas.forEach(g => {
      c.globalAlpha = g.n >= 60 ? (84 - g.n) / 24 : .9;
      c.fillStyle = g.k < .4 ? '#7fe3e4' : g.k < .75 ? '#fff' : '#19b5b9';
      c.beginPath(); c.arc(g.x, g.y, 1.6 + g.k * 3, 0, 7); c.fill();
    });
    c.globalAlpha = 1;
    c.strokeStyle = '#9fc3d6'; c.lineCap = 'round'; c.lineJoin = 'round';
    c.lineWidth = 15; c.beginPath(); c.moveTo(-20, b.y + 96); c.lineTo(58, b.y + 12); c.lineTo(84, b.y); c.stroke();
    c.lineWidth = 8; c.beginPath(); c.moveTo(84, b.y); c.lineTo(b.x - 6, b.y); c.stroke();
  }
  function ciclo() { if (!visible) { activo = false; return; } cuadro(); requestAnimationFrame(ciclo); }
  if (QUIETO) { for (let i = 0; i < 150; i++) cuadro(); return; }
  dibujar(boca());
  new IntersectionObserver(([e]) => {
    visible = e.isIntersecting;
    if (visible && !activo) { activo = true; ciclo(); }
  }).observe(lienzo);
})();
