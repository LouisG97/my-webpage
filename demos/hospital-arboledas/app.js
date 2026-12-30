// Tomógrafo ilustrado: el corte cambia según el punto del cuerpo
(() => {
  const c = document.getElementById('corte').getContext('2d'), mesa = document.getElementById('mesa'), haz = document.getElementById('haz');
  const ZONAS = [
    [22, 'Cabeza', 'Cráneo, oídos y nariz, sin huesos encimados como en una radiografía.'],
    [35, 'Cuello', 'Vértebras y médula, cuando hay dolor o le fallan las patas.'],
    [60, 'Tórax', 'Pulmones y corazón, con detalle de unos milímetros.'],
    [82, 'Abdomen', 'Hígado, riñones e intestino, para planear una cirugía.'],
    [101, 'Cadera', 'Pelvis y articulaciones, después de un golpe o por displasia.'],
  ];
  // ancho y alto del cuerpo en cada punto
  const PERFIL = [[0, 70, 62], [10, 125, 118], [20, 118, 112], [28, 92, 98], [36, 122, 140], [48, 172, 196], [60, 176, 178], [74, 160, 152], [84, 156, 146], [100, 128, 118]];
  const entre = (p, k) => { const i = Math.max(1, PERFIL.findIndex(x => x[0] >= p)), [a, b] = [PERFIL[i - 1], PERFIL[i]]; return a[k] + (b[k] - a[k]) * (p - a[0]) / (b[0] - a[0]); };
  const o = (x, y, rx, ry, v, g = 0) => { c.fillStyle = `rgb(${v},${v},${Math.min(255, v + 7)})`; c.beginPath(); c.ellipse(320 + x, 230 + y, Math.max(0, rx), Math.max(0, ry), g, 0, 7); c.fill(); };
  // cuánto se nota una estructura centrada en m, con alcance s
  const cerca = (p, m, s) => Math.max(0, 1 - ((p - m) / s) ** 2);
  function vertebra(y, e = 1) { o(0, y, 24 * e, 19 * e, 238); o(0, y - 27 * e, 15 * e, 12 * e, 238); o(0, y - 26 * e, 8 * e, 7 * e, 120); o(0, y - 45 * e, 5 * e, 14 * e, 232); o(-26 * e, y - 12 * e, 15 * e, 5 * e, 225, .5); o(26 * e, y - 12 * e, 15 * e, 5 * e, 225, -.5); }
  function pintar(p) {
    const w = entre(p, 1), h = entre(p, 2);
    c.clearRect(0, 0, 640, 460);
    c.strokeStyle = '#2b4675'; c.lineWidth = 14; c.beginPath(); c.arc(320, 230, 220, 0, 7); c.stroke();
    c.strokeStyle = '#ffb43a'; c.beginPath(); c.arc(320, 230, 220, p / 100 * 12.56 - .35, p / 100 * 12.56 + .35); c.stroke();
    o(0, 0, w, h, 92); o(0, 0, w - 9, h - 9, 132);
    if (p < 22) {
      o(0, -4, w - 22, h - 20, 244); const cer = cerca(p, 15, 9);
      o(0, -4, w - 34, h - 32, 60 + cer * 78);
      if (cer) { c.globalAlpha = cer; o(-26, -14, 24, 34, 160); o(26, -14, 24, 34, 160); o(0, 38, 26, 14, 172); c.globalAlpha = 1; }
      if (p < 11) { o(-18, 6, 13, 26, 18); o(18, 6, 13, 26, 18); o(0, 6, 3, 34, 225); }
      o(-w + 28, h * .45, 10, 20, 240, .5); o(w - 28, h * .45, 10, 20, 240, -.5);
    } else if (p < 35) {
      vertebra(-22); o(0, 42, 17, 16, 205); o(0, 42, 12, 11, 12); o(-30, 42, 8, 8, 190); o(30, 42, 8, 8, 190); o(-46, -34, 24, 34, 150, .4); o(46, -34, 24, 34, 150, -.4);
    } else if (p < 60) {
      const a = cerca(p, 48, 14); for (let i = 0; i < 9; i++) { const g = .55 + i * .255; [1, -1].forEach(s => o(s * Math.sin(g) * (w - 20), -Math.cos(g) * (h - 20), 15, 6, 236, s * g)); }
      o(-w * .42, 0, w * .4, h * .66, 26); o(w * .42, 0, w * .4, h * .66, 26);
      for (let i = 0; i < 16; i++) o((i % 2 ? 1 : -1) * (36 + (i * 37) % (w * .5)), -h * .4 + (i * 53) % (h * .8), 3 + i % 3, 3 + i % 3, 118);
      o(-10, h * .3, 34 + a * 34, 28 + a * 40, 158, .3); o(-20, h * .3, a * 26, a * 28, 192, .3); o(26, h * .34, a * 17, a * 24, 186, .2);
      o(0, -34, 12, 12, 200); o(0, -34, 7, 7, 12); vertebra(-h * .62);
    } else if (p < 82) {
      const hig = cerca(p, 62, 13), rin = cerca(p, 74, 10);
      o(0, 10, w - 26, h - 40, 104); vertebra(-h * .56); o(-42, -h * .52, 26, 20, 156); o(42, -h * .52, 26, 20, 156);
      if (hig) { c.globalAlpha = Math.min(1, hig * 1.6); o(-36, 24, 84, 62, 170, -.3); o(64, 30, 42, 38, 40); o(64, 40, 40, 26, 146); c.globalAlpha = 1; }
      if (rin) [-1, 1].forEach(s => { o(s * 72, -20, 28 * rin, 36 * rin, 196); o(s * 64, -20, 11 * rin, 15 * rin, 120); });
      [[-54, 62], [-8, 74], [40, 66], [-24, 30], [22, 34], [72, 40]].forEach(([x, y], i) => { const r = (18 + i % 3 * 4) * Math.min(1, Math.max(0, (p - 64) / 8)); o(x, y, r, r * .8, 164); o(x, y, r * .5, r * .4, i % 2 ? 34 : 112); });
    } else {
      vertebra(-h * .5, .9); [-1, 1].forEach(s => { o(s * 62, -18, 15, 46, 240, s * -.45); o(s * 84, 34, 26, 26, 240); o(s * 84, 34, 17, 17, 206); o(s * 58, 30, 9, 30, 232); o(s * 104, 2, 16, 40, 156, s * .2); });
      o(0, 34, 32, 25, 176); o(0, 34, 26, 19, 88); o(0, -12, 15, 13, 60);
    }
    const z = ZONAS.find(x => p < x[0]);
    if (document.getElementById('zona').textContent !== z[1]) { document.getElementById('zona').textContent = z[1]; document.getElementById('zona-texto').textContent = z[2]; }
    haz.setAttribute('x', 48 + p * 4.12); mesa.setAttribute('aria-valuetext', z[1]);
  }
  let tocado = false, t0 = 0;
  mesa.addEventListener('input', () => { tocado = true; pintar(Number(mesa.value)); });
  pintar(46);
  // Un recorrido de muestra al cargar, hasta que alguien toque el control
  if (!QUIETO) requestAnimationFrame(function barrer(t) {
    t0 ||= t; const s = (t - t0) / 1000; if (tocado || s > 9) return;
    const p = 46 + Math.sin(s / 9 * 6.283) * 44; mesa.value = p; pintar(p); requestAnimationFrame(barrer);
  });
})();

// Lista de precios de la recepción
const PRECIOS = [
  ['Consulta general', 450], ['Consulta con especialista', 600], ['Consulta nocturna, hasta las 6 a.m.', 600], ['Consulta en domingo', 600],
  ['Consulta con radiografía', 700], ['Revisión', 300], ['Radiografía', 450], ['Ultrasonido', 800], ['Tomografía', 4500], ['Resonancia magnética', 6500],
  ['Hospitalización, 24 horas', 1300], ['Vacuna múltiple', 300], ['Vacuna puppy', 300], ['Vacuna antirrábica', 280], ['Vacuna triple felina', 320], ['Vacuna de leucemia', 350], ['Desparasitación', 100, 300],
];
const pesos = n => '$' + n.toLocaleString('es-MX'), lista = document.getElementById('lista');
lista.innerHTML = PRECIOS.map(([n, a, b], i) => `<label><input type="checkbox" value="${i}"${i ? '' : ' checked'}>${n}<span>${pesos(a)}${b ? ` a ${pesos(b)}` : ''}</span></label>`).join('');
function sumar() {
  const m = [...lista.querySelectorAll(':checked')].map(x => PRECIOS[x.value]);
  const de = m.reduce((s, x) => s + x[1], 0), a = m.reduce((s, x) => s + (x[2] || x[1]), 0);
  document.getElementById('total').textContent = pesos(de);
  document.getElementById('detalle').textContent = !m.length ? 'Marca al menos un servicio' : a > de ? `Hasta ${pesos(a)}, según el peso de tu mascota` : m.length === 1 ? '1 servicio' : `${m.length} servicios`;
}
lista.addEventListener('change', sumar);
sumar();
