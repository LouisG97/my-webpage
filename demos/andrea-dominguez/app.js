// Globo de líneas: solo muestra de dónde a dónde, sin dibujar costas
const lienzo = document.getElementById('globo'), c = lienzo.getContext('2d');
const RAD = Math.PI / 180, GDL = [20.67, -103.35];
const PAISES = [['Colombia', 4.6, -74.1], ['Brasil', -22.9, -43.2], ['Argentina', -34.6, -58.4], ['Estados Unidos', 38.9, -92]];
const botones = [...document.querySelectorAll('.paises button')];
let W, H, R, giro = -78, inclina = 2, meta = -78, metaI = 2, elegido = -1, arrastra = null;

const vec = (la, lo) => [Math.cos(la * RAD) * Math.sin(lo * RAD), Math.sin(la * RAD), Math.cos(la * RAD) * Math.cos(lo * RAD)];
function pantalla([x, y, z], r = 1) {
  const a = -giro * RAD, b = inclina * RAD;
  const x1 = x * Math.cos(a) + z * Math.sin(a), z1 = -x * Math.sin(a) + z * Math.cos(a);
  const y1 = y * Math.cos(b) - z1 * Math.sin(b), z2 = y * Math.sin(b) + z1 * Math.cos(b);
  return [W / 2 + x1 * R * r, H / 2 - y1 * R * r, z2];
}
function trazo(puntos, frente, atras) {
  for (let i = 1; i < puntos.length; i++) {
    const [a, b] = [puntos[i - 1], puntos[i]];
    c.strokeStyle = a[2] + b[2] > 0 ? frente : atras;
    if (c.strokeStyle === 'rgba(0, 0, 0, 0)') continue;
    c.beginPath(); c.moveTo(a[0], a[1]); c.lineTo(b[0], b[1]); c.stroke();
  }
}
function pintar(t) {
  c.clearRect(0, 0, W, H);
  c.lineWidth = 1;
  for (let lo = -180; lo < 180; lo += 20) trazo(Array.from({ length: 37 }, (_, i) => pantalla(vec(i * 5 - 90, lo))), '#cbbd9d', 'rgba(203,189,157,.25)');
  for (let la = -60; la <= 60; la += 20) trazo(Array.from({ length: 73 }, (_, i) => pantalla(vec(la, i * 5 - 180))), '#cbbd9d', 'rgba(203,189,157,.25)');
  c.strokeStyle = '#c9983f'; c.lineWidth = 2; c.beginPath(); c.arc(W / 2, H / 2, R, 0, 7); c.stroke();
  // los dos rombos del logo
  c.fillStyle = '#c9983f';
  for (const s of [-1, 1]) { const x = W / 2 + s * (R + 20); c.beginPath(); c.moveTo(x, H / 2 - 8); c.lineTo(x + 8, H / 2); c.lineTo(x, H / 2 + 8); c.lineTo(x - 8, H / 2); c.fill(); }
  const g = vec(...GDL);
  PAISES.forEach(([n, la, lo], k) => {
    const p = vec(la, lo), ang = Math.acos(g[0] * p[0] + g[1] * p[1] + g[2] * p[2]);
    const pts = Array.from({ length: 41 }, (_, i) => {
      const f = i / 40, a = Math.sin((1 - f) * ang) / Math.sin(ang), b = Math.sin(f * ang) / Math.sin(ang);
      return pantalla(g.map((q, j) => q * a + p[j] * b), 1 + 0.16 * Math.sin(f * Math.PI) * Math.min(1, ang));
    });
    const activo = k === elegido;
    c.lineWidth = activo ? 4 : 2;
    trazo(pts, activo ? '#1c1a17' : '#c9983f', 'transparent');
    const f = pts[40];
    if (f[2] > 0) {
      c.fillStyle = activo ? '#1c1a17' : '#c9983f'; c.beginPath(); c.arc(f[0], f[1], activo ? 8 : 5, 0, 7); c.fill();
      if (activo && !QUIETO) { const q = pts[Math.floor(t / 45) % 41]; c.beginPath(); c.arc(q[0], q[1], 6, 0, 7); c.fill(); }
    }
  });
  const q = pantalla(g);
  if (q[2] > 0) {
    c.fillStyle = '#1c1a17'; c.beginPath(); c.arc(q[0], q[1], 7, 0, 7); c.fill();
    c.font = '500 17px Jost, sans-serif'; c.textAlign = 'right'; c.lineWidth = 5; c.strokeStyle = '#f1efe9'; c.lineJoin = 'round';
    c.strokeText('Guadalajara', q[0] - 13, q[1] + 6); c.fillText('Guadalajara', q[0] - 13, q[1] + 6);
  }
}
function medir() {
  const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; R = Math.min(W / 2 - 34, H / 2 - 24);
  lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0); pintar(0);
}
function ir(k) {
  elegido = k; botones.forEach((b, i) => b.setAttribute('aria-pressed', i === k));
  meta = (GDL[1] + PAISES[k][2]) / 2; metaI = (GDL[0] + PAISES[k][1]) / 2;
  if (QUIETO) { giro = meta; inclina = metaI; pintar(0); }
}
botones.forEach((b, k) => b.addEventListener('click', () => ir(k)));
lienzo.addEventListener('pointerdown', e => { arrastra = [e.clientX, meta]; });
addEventListener('pointermove', e => { if (arrastra) { meta = arrastra[1] - (e.clientX - arrastra[0]) * 0.35; if (QUIETO) { giro = meta; pintar(0); } } });
for (const f of ['pointerup', 'pointercancel']) addEventListener(f, () => { arrastra = null; });
addEventListener('resize', medir); medir(); ir(0);
document.fonts?.ready.then(() => pintar(0));

if (!QUIETO) {
  let visible = true;
  const ciclo = t => {
    if (!visible) return;
    giro += (meta - giro) * 0.06; inclina += (metaI - inclina) * 0.06; pintar(t); requestAnimationFrame(ciclo);
  };
  new IntersectionObserver(([e]) => { const a = visible; visible = e.isIntersecting; if (visible && !a) requestAnimationFrame(ciclo); }).observe(lienzo);
  requestAnimationFrame(ciclo);
}

// Preguntas para la valoración
const PREGUNTAS = ['¿Soy buena candidata para lo que busco?', '¿Qué opciones tengo además de operarme?', '¿En qué hospital sería la cirugía?', '¿Quién aplica la anestesia?', '¿Qué estudios necesito antes?', '¿Cuánto tiempo debo dejar de trabajar?', '¿Cómo son las revisiones después?', '¿Qué incluye el costo?'];
const form = document.getElementById('lista'), msj = document.getElementById('mensaje'), enviar = document.getElementById('enviar');
form.innerHTML = PREGUNTAS.map((p, i) => `<label><input type="checkbox" value="${i}"${i === 0 || i === 6 ? ' checked' : ''}>${p}</label>`).join('');
const base = enviar.href;
function armar() {
  const e = [...form.querySelectorAll(':checked')].map(i => PREGUNTAS[i.value]);
  const t = e.length ? `Hola, me gustaría una valoración con la Dra. Andrea Domínguez. Quiero preguntarle:\n${e.map(p => `- ${p}`).join('\n')}` : 'Hola, me gustaría una valoración con la Dra. Andrea Domínguez.';
  msj.textContent = t; enviar.href = `${base}?text=${encodeURIComponent(t)}`;
}
form.addEventListener('change', armar); armar();
