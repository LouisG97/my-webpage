// Perro despeinado: cada mechón guarda su raíz, su dirección y su largo. La tijera lo acorta.
(() => {
  const lienzo = document.getElementById('perro'), c = lienzo.getContext('2d');
  const aviso = document.getElementById('avance'), CORTO = 20;
  const TONOS = ['#c98a4b', '#b87536', '#d9a066', '#a9662b'];
  const azar = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(77);
  // zonas de pelo: x, y, radio x, radio y, cuántos mechones, largo
  const ZONAS = [[500, 610, 215, 190, 620, 105], [500, 300, 178, 158, 520, 92], [306, 330, 56, 118, 210, 100], [694, 330, 56, 118, 210, 100]];
  let pelo = [], recortes = [], tijera = null, abre = 0, activo = false, visible = false, tocado = false, t = 0;

  function despeinar() {
    pelo = ZONAS.flatMap(([x, y, rx, ry, n, l], z) => Array.from({ length: n }, () => {
      const a = azar() * 6.283, r = Math.sqrt(azar()), px = Math.cos(a) * r, py = Math.sin(a) * r;
      return { z, x: x + px * rx, y: y + py * ry, a: Math.atan2(py * .8 + .75, px * 1.3) + (azar() - .5) * .7, l: l * (.65 + azar() * .6), f: azar() * 6, k: TONOS[Math.floor(azar() * 4)] };
    })).filter(p => !(p.z === 1 && Math.hypot((p.x - 500) / 82, (p.y - 372) / 62) < 1));
    pelo.sort((a, b) => a.z === b.z ? a.y - b.y : [0, 2, 3, 1].indexOf(a.z) - [0, 2, 3, 1].indexOf(b.z));
    pelo.forEach(p => { p.l0 = p.l; });
    recortes = []; aviso.textContent = 'Pásale la tijera para cortarle el pelo';
  }
  const elipse = (x, y, rx, ry, k, g = 0) => { c.fillStyle = k; c.beginPath(); c.ellipse(x, y, rx, ry, g, 0, 7); c.fill(); };

  function dibujar() {
    c.clearRect(0, 0, 1000, 820);
    elipse(500, 660, 226, 196, '#b87536');
    elipse(392, 800, 74, 44, '#d9a066'); elipse(608, 800, 74, 44, '#d9a066');
    const mechon = p => {
      const v = Math.sin(t / 34 + p.f) * .05 * (p.l / 60), x2 = p.x + Math.cos(p.a + v) * p.l, y2 = p.y + Math.sin(p.a + v) * p.l;
      c.strokeStyle = p.k; c.lineWidth = 9; c.beginPath(); c.moveTo(p.x, p.y);
      c.quadraticCurveTo(p.x + Math.cos(p.a - .35) * p.l * .55, p.y + Math.sin(p.a - .35) * p.l * .55, x2, y2); c.stroke();
    };
    c.lineCap = 'round';
    pelo.filter(p => p.z === 0).forEach(mechon);
    elipse(306, 340, 60, 122, '#8d5423', .12); elipse(694, 340, 60, 122, '#8d5423', -.12);
    pelo.filter(p => p.z > 1).forEach(mechon);
    elipse(500, 306, 184, 164, '#c98a4b');
    pelo.filter(p => p.z === 1).forEach(mechon);
    // cara
    elipse(500, 384, 88, 66, '#f0d2a8'); elipse(500, 352, 34, 24, '#17301c');
    c.strokeStyle = '#17301c'; c.lineWidth = 7; c.beginPath(); c.moveTo(500, 374); c.lineTo(500, 394); c.moveTo(462, 398); c.quadraticCurveTo(482, 416, 500, 394); c.quadraticCurveTo(518, 416, 538, 398); c.stroke();
    // los ojos aparecen cuando le quitas el fleco
    const fleco = pelo.filter(p => p.z === 1 && p.y < 300), libre = 1 - fleco.reduce((s, p) => s + (p.l - CORTO) / (p.l0 - CORTO), 0) / fleco.length;
    [430, 570].forEach(x => { c.globalAlpha = .15 + libre * .85; elipse(x, 286, 21, 24, '#17301c'); elipse(x + 7, 278, 7, 8, '#fff'); c.globalAlpha = 1; });
    recortes.forEach(r => { c.strokeStyle = r.k; c.lineWidth = 8; c.globalAlpha = Math.min(1, r.v / 20); c.beginPath(); c.moveTo(r.x, r.y); c.lineTo(r.x + Math.cos(r.a) * r.l, r.y + Math.sin(r.a) * r.l); c.stroke(); });
    c.globalAlpha = 1;
    if (tijera) {
      const g = .16 + Math.abs(Math.sin(abre)) * .3;
      c.save(); c.translate(tijera.x, tijera.y); c.rotate(-.6);
      [1, -1].forEach(s => {
        c.save(); c.rotate(s * g); c.strokeStyle = '#eef3f5'; c.lineWidth = 15; c.beginPath(); c.moveTo(0, 0); c.lineTo(82, 0); c.stroke();
        c.strokeStyle = '#c8202f'; c.lineWidth = 12; c.beginPath(); c.moveTo(0, 0); c.lineTo(-40, 0); c.stroke(); c.beginPath(); c.arc(-64, 0, 22, 0, 7); c.stroke(); c.restore();
      });
      c.restore();
    }
  }
  function cortar(x, y) {
    tijera = { x, y }; abre += .5;
    pelo.forEach(p => {
      const mx = p.x + Math.cos(p.a) * p.l * .5, my = p.y + Math.sin(p.a) * p.l * .5;
      if (p.l > CORTO + 4 && Math.min(Math.hypot(mx - x, my - y), Math.hypot(p.x - x, p.y - y)) < 66) {
        if (recortes.length < 140) recortes.push({ x: mx, y: my, a: p.a, l: Math.min(34, p.l - CORTO), k: p.k, vx: (azar() - .5) * 5, vy: -2, v: 60 });
        p.l = CORTO + azar() * 4;
      }
    });
    const pct = Math.round(pelo.filter(p => p.l <= CORTO + 4).length / pelo.length * 100);
    aviso.textContent = pct >= 96 ? 'Listo, quedó guapísimo' : `Llevas ${pct} % del corte`;
    if (!activo) dibujar();
  }
  function ciclo() {
    if (!visible) { activo = false; return; }
    t++;
    // Muestra sola el primer corte, hasta que alguien la use
    if (!tocado && t > 60 && t < 170) cortar(330 + (t - 60) * 3, 215 + Math.sin(t / 9) * 26);
    if (!tocado && t === 175) { tijera = null; aviso.textContent = 'Ahora tú: pásale la tijera'; }
    recortes = recortes.filter(r => { r.x += r.vx; r.y += r.vy; r.vy += .5; r.a += .1; return --r.v > 0; });
    dibujar(); requestAnimationFrame(ciclo);
  }
  const punto = e => { const r = lienzo.getBoundingClientRect(); return [(e.clientX - r.left) / r.width * 1000, (e.clientY - r.top) / r.height * 820]; };
  lienzo.addEventListener('pointerdown', e => { tocado = true; cortar(...punto(e)); });
  lienzo.addEventListener('pointermove', e => { if (e.pointerType === 'mouse' || e.pressure > 0) { tocado = true; cortar(...punto(e)); } });
  lienzo.addEventListener('pointerleave', () => { tijera = null; if (!activo) dibujar(); });
  document.getElementById('otra').addEventListener('click', () => { tocado = true; despeinar(); dibujar(); });
  despeinar(); dibujar();
  if (!QUIETO) new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !activo) { activo = true; ciclo(); } }).observe(lienzo);
})();

// Semana en barras, de 9 a.m. a 8 p.m.
(() => {
  const DE = 9, A = 20, pos = h => (h - DE) / (A - DE) * 100, caja = document.querySelector('.semana');
  function pintar() {
    const { dia, hora } = ahoraGdl(), chico = innerWidth <= 860;
    caja.innerHTML = DIAS.map((d, i) => {
      const nombre = chico ? d.slice(0, 3) : d;
      const linea = i === dia && hora >= DE && hora <= A ? `<b style="left:${pos(hora)}%"></b>` : '';
      return `<div class="dia${i === dia ? ' hoy' : ''}"><span>${nombre[0].toUpperCase() + nombre.slice(1)}</span><div class="pista">${tramos(HORARIO[i]).map(([a, b]) => `<i style="left:${pos(a)}%;width:${pos(b) - pos(a)}%"></i>`).join('')}${linea}</div></div>`;
    }).join('') + `<div class="marcas"><span></span><div>${[10, 14, 16, 19].map(h => `<em style="left:${pos(h)}%">${h > 12 ? h - 12 : h}${chico ? '' : h < 12 ? ' a.m.' : ' p.m.'}</em>`).join('')}</div></div>`;
  }
  pintar(); setInterval(pintar, 60000); addEventListener('resize', pintar);
})();
