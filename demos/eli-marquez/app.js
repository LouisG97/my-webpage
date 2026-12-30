// Una sola línea con grosor de pluma: más delgada cuando va rápido
const papel = document.getElementById('papel'), c = papel.getContext('2d');
let W, H, puntos = [], dibuja = false, propio = false;

function pintar(hasta = puntos.length) {
  c.clearRect(0, 0, W, H); c.lineCap = 'round';
  for (let i = 2; i < hasta; i++) {
    const [a, b, d] = [puntos[i - 2], puntos[i - 1], puntos[i]];
    c.strokeStyle = i > hasta - 14 ? '#d6a53a' : '#fff'; c.lineWidth = b[2];
    c.beginPath(); c.moveTo((a[0] + b[0]) / 2, (a[1] + b[1]) / 2);
    c.quadraticCurveTo(b[0], b[1], (b[0] + d[0]) / 2, (b[1] + d[1]) / 2); c.stroke();
  }
}
function agrega(x, y) {
  const u = puntos.at(-1);
  if (!u) { puntos.push([x, y, 3]); return; }
  const nx = u[0] + (x - u[0]) * 0.55, ny = u[1] + (y - u[1]) * 0.55, v = Math.hypot(nx - u[0], ny - u[1]);
  if (v > 0.6) puntos.push([nx, ny, u[2] + (Math.max(1.4, 6.5 - v * 0.28) - u[2]) * 0.2]);
}
// Ejemplo de entrada: un perfil de un solo trazo
const PERFIL = [[.2, .9], [.3, .74], [.36, .6], [.3, .5], [.27, .34], [.36, .16], [.52, .1], [.64, .18], [.67, .32], [.665, .4], [.73, .5], [.69, .535], [.7, .58], [.68, .605], [.69, .645], [.66, .72], [.57, .72], [.545, .8], [.62, .87], [.82, .92]];
function ejemplo() {
  const q = PERFIL.map(([x, y]) => [W / 2 + (x - .5) * H * 1.02, y * H]); puntos = [];
  for (let i = 0; i < q.length - 1; i++) {
    const [p0, p1, p2, p3] = [q[i - 1] || q[i], q[i], q[i + 1], q[i + 2] || q[i + 1]];
    for (let s = 0; s < 14; s++) {
      const t = s / 14, f = k => .5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t * t + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t ** 3);
      puntos.push([f(0), f(1), 3 + 1.6 * Math.sin((i + t) * 1.1)]);
    }
  }
}
function medir() {
  const r = papel.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  if (r.width === W) return;
  W = r.width; H = r.height; papel.width = W * d; papel.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  if (!propio) ejemplo();
  pintar();
}
addEventListener('resize', medir); medir();
const pos = e => { const r = papel.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
papel.addEventListener('pointerdown', e => { dibuja = propio = true; puntos = []; papel.setPointerCapture(e.pointerId); agrega(...pos(e)); });
papel.addEventListener('pointermove', e => { if (dibuja) { agrega(...pos(e)); pintar(); } });
for (const f of ['pointerup', 'pointercancel']) papel.addEventListener(f, () => { dibuja = false; });
document.getElementById('borrar').addEventListener('click', () => { propio = true; puntos = []; pintar(); });

if (!QUIETO) {
  pintar(0);
  new IntersectionObserver(([e], o) => {
    if (!e.isIntersecting) return; o.disconnect();
    const t0 = performance.now(), n = puntos.length;
    const paso = t => { if (propio) return; const k = Math.min(1, (t - t0) / 2600); pintar(Math.ceil(k * n)); if (k < 1) requestAnimationFrame(paso); };
    requestAnimationFrame(paso);
  }, { threshold: 0.4 }).observe(papel);
}

const OPCIONES = {
  con: [['Lifting facial', 'Para la piel y los tejidos que han perdido firmeza en rostro y cuello.'], ['Blefaroplastia', 'Cirugía de párpados, superiores o inferiores.'], ['Rinoplastia', 'Cambia la forma de la nariz y cuida que respires bien.'], ['Cirugía de mama', 'Aumento, levantamiento o reducción.'], ['Lipoescultura', 'Retira grasa de zonas específicas para definir la silueta.']],
  sin: [['Toxina botulínica', 'Suaviza las líneas de expresión. El efecto es temporal.'], ['Ácido hialurónico', 'Da soporte o volumen en puntos concretos del rostro.'], ['Rinomodelación', 'Corrige detalles de la nariz con relleno, sin operar.'], ['Morpheus8', 'Microagujas con radiofrecuencia para la textura y firmeza de la piel.']],
};
const lista = document.getElementById('opciones'), modos = [...document.querySelectorAll('.modo button')];
function modo(m) {
  modos.forEach(b => b.setAttribute('aria-pressed', b.dataset.m === m));
  lista.innerHTML = OPCIONES[m].map(([a, b]) => `<li><b>${a}</b><span>${b}</span></li>`).join('');
}
modos.forEach(b => b.addEventListener('click', () => modo(b.dataset.m))); modo('con');
