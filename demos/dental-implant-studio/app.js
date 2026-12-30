// Corona sobre implante en malla 3D: un plano de escaneo baja y va revelando el modelo.
const lienzo = document.getElementById('molar'), ctx = lienzo.getContext('2d');
const U = 44, V = 26, LUZ = [-.45, .75, .5];
const cuspides = [[.46, .4], [-.46, .42], [.44, -.42], [-.46, -.4]];

function superficie(i, j) {
  const u = (i / U) * Math.PI * 2, v = j / V;
  const c = Math.cos(u), s = Math.sin(u);
  const cuadro = 1 / Math.pow(Math.abs(c) ** 3.2 + Math.abs(s / .9) ** 3.2, 1 / 3.2);
  if (v < .56) { // pared, del cuello al borde
    const k = v / .56, r = .7 + .34 * Math.sin(k * 1.9) - .06 * k;
    return [c * cuadro * r, -.62 + 1.12 * k, s * cuadro * r];
  }
  const k = 1 - (v - .56) / .44, r = .96 * Math.pow(k, .8); // cara que mastica
  const x = c * cuadro * r, z = s * cuadro * r;
  const picos = cuspides.reduce((h, [a, b]) => h + .34 * Math.exp(-((x - a) ** 2 + (z - b) ** 2) / .085), 0);
  return [x, .5 + picos * Math.min(1, (1 - k) * 5 + .15), z];
}
const caras = [];
for (let j = 0; j < V; j++) for (let i = 0; i < U; i++)
  caras.push([superficie(i, j), superficie(i + 1, j), superficie(i + 1, j + 1), superficie(i, j + 1)]);

const tornillo = [];
for (let i = 0; i <= 420; i++) {
  const k = i / 420, a = k * Math.PI * 2 * 9, r = .4 - .16 * k * k;
  tornillo.push([Math.cos(a) * r, -.86 - 1.5 * k, Math.sin(a) * r]);
}
const aro = (y, r) => Array.from({ length: 37 }, (_, i) => [Math.cos(i / 18 * Math.PI) * r, y, Math.sin(i / 18 * Math.PI) * r]);
const aros = [aro(-.64, .34), aro(-.74, .34), aro(-.84, .42)];

let giro = .6, inclina = .42, ancho = 0, alto = 0, escala = 1, plano = 1.1, arrastre = null, visible = true, activo = false;

function girar([x, y, z]) {
  const X = x * Math.cos(giro) + z * Math.sin(giro), Z = -x * Math.sin(giro) + z * Math.cos(giro);
  const yy = y + .62;
  return [X, yy * Math.cos(inclina) - Z * Math.sin(inclina), yy * Math.sin(inclina) + Z * Math.cos(inclina)];
}
const pantalla = ([x, y, z]) => { const p = 6 / (6 - z); return [ancho / 2 + x * escala * p, alto * .5 - y * escala * p]; };
function trazo(puntos, estilo, grosor) {
  ctx.strokeStyle = estilo; ctx.lineWidth = grosor; ctx.beginPath();
  puntos.forEach((q, i) => ctx[i ? 'lineTo' : 'moveTo'](...pantalla(q)));
  ctx.stroke();
}

function dibujar() {
  ctx.clearRect(0, 0, ancho, alto);
  ctx.lineJoin = 'round';
  // Implante
  const eje = Array.from({ length: 25 }, (_, i) => i / 24).filter(k => -.6 - 1.74 * k > plano)
    .map(k => ({ p: pantalla(girar([0, -.6 - 1.74 * k, 0])), r: (.35 - .15 * k * k) * escala }));
  if (eje.length > 1) {
    ctx.fillStyle = '#7d6136'; ctx.beginPath();
    eje.forEach(({ p, r }) => ctx.lineTo(p[0] - r, p[1]));
    eje.reverse().forEach(({ p, r }) => ctx.lineTo(p[0] + r, p[1]));
    ctx.fill();
  }
  const t = tornillo.map(girar);
  for (let i = 0; i < t.length - 6; i += 6) {
    const revelado = tornillo[i][1] > plano;
    if (!revelado) continue;
    const frente = (t[i][2] + .6) / 1.2;
    trazo(t.slice(i, i + 7), `rgb(227 181 107 / ${(.18 + .82 * Math.max(0, Math.min(1, frente))).toFixed(2)})`, 4);
  }
  aros.forEach((a, i) => { if (a[0][1] > plano) trazo(a.map(girar), i === 2 ? '#e3b56b' : 'rgb(227 181 107 / .6)', 2.5); });
  // Corona: caras ordenadas de atrás hacia adelante
  caras.map(c => {
    const q = c.map(girar), a = q[0], b = q[1], d = q[3];
    const e = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], f = [d[0] - a[0], d[1] - a[1], d[2] - a[2]];
    let n = [f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]];
    const m = Math.hypot(...n) || 1; n = n.map(k => k / m);
    return { q, n, z: (q[0][2] + q[2][2]) / 2, y: (c[0][1] + c[2][1]) / 2 };
  }).sort((a, b) => a.z - b.z).forEach(({ q, n, y }) => {
    ctx.beginPath();
    q.forEach((k, i) => ctx[i ? 'lineTo' : 'moveTo'](...pantalla(k)));
    ctx.closePath();
    if (y > plano) {
      if (n[2] < -.05) return;
      const luz = Math.max(0, n[0] * LUZ[0] + n[1] * LUZ[1] + n[2] * LUZ[2]);
      const g = k => Math.round(k * (.6 + .42 * luz));
      ctx.fillStyle = `rgb(${g(250)} ${g(243)} ${g(226)})`; ctx.fill();
      ctx.strokeStyle = 'rgb(47 68 54 / .38)'; ctx.lineWidth = .8; ctx.stroke();
    } else if (n[2] > 0) { ctx.strokeStyle = 'rgb(223 231 221 / .16)'; ctx.lineWidth = .8; ctx.stroke(); }
  });
  // Luz del escáner
  if (plano > -2.4 && plano < 1.05) {
    const l = aro(plano, 1.45).map(girar);
    ctx.beginPath(); l.forEach((k, i) => ctx[i ? 'lineTo' : 'moveTo'](...pantalla(k)));
    ctx.fillStyle = 'rgb(227 181 107 / .13)'; ctx.fill();
    ctx.strokeStyle = '#f3cd8d'; ctx.lineWidth = 2; ctx.stroke();
  }
}

function medir() {
  const d = Math.min(2, devicePixelRatio || 1);
  ancho = lienzo.clientWidth; alto = lienzo.clientHeight;
  lienzo.width = ancho * d; lienzo.height = alto * d;
  ctx.setTransform(d, 0, 0, d, 0, 0);
  escala = Math.min(ancho / 3.1, alto / 4);
  dibujar();
}
function ciclo() {
  if (!visible) { activo = false; return; }
  if (!arrastre) giro += .005;
  if (plano > -2.5) plano -= .016;
  dibujar();
  requestAnimationFrame(ciclo);
}
lienzo.addEventListener('pointerdown', e => { arrastre = [e.clientX, e.clientY]; lienzo.setPointerCapture(e.pointerId); });
lienzo.addEventListener('pointermove', e => {
  if (!arrastre) return;
  giro += (e.clientX - arrastre[0]) * .01;
  inclina = Math.max(-.2, Math.min(1.2, inclina + (e.clientY - arrastre[1]) * .006));
  arrastre = [e.clientX, e.clientY];
  if (QUIETO) dibujar();
});
['pointerup', 'pointercancel'].forEach(t => lienzo.addEventListener(t, () => { arrastre = null; }));

if (QUIETO) plano = -3;
new ResizeObserver(medir).observe(lienzo);
medir();
if (!QUIETO) new IntersectionObserver(([e]) => {
  visible = e.isIntersecting;
  if (visible && !activo) { activo = true; ciclo(); }
}).observe(lienzo);
