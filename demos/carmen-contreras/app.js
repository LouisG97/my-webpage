// Líneas que siguen un contorno. El puntero las separa con suavidad.
const lienzo = document.getElementById('contorno'), c = lienzo.getContext('2d');
let W, H, px = -999, py = -999, sx = -999, sy = -999;
const N = 34;
// ancho relativo del contorno a cada altura (0 arriba, 1 abajo)
const perfil = y => 0.27 + 0.075 * Math.cos((y - 0.12) * 7.4) + 0.05 * y;

function pintar(t) {
  c.clearRect(0, 0, W, H);
  c.lineWidth = 1.1;
  for (let i = 0; i <= N; i++) {
    const k = i / N * 2 - 1;
    c.strokeStyle = `rgba(22,32,42,${0.2 + 0.65 * Math.abs(k) ** 3})`;
    c.beginPath();
    for (let j = 0; j <= 70; j++) {
      const v = j / 70, y = v * H;
      const vuelta = Math.sin(k * Math.PI / 2);
      let x = W * (0.55 + vuelta * perfil(v) + 0.035 * Math.sin(v * 5 + t / 2600) + 0.012 * Math.sin(v * 9 + k * 3 + t / 1900));
      const d = Math.hypot(x - sx, y - sy);
      x += (x < sx ? -1 : 1) * 26 * Math.exp(-((d / 95) ** 2));
      j ? c.lineTo(x, y) : c.moveTo(x, y);
    }
    c.stroke();
  }
}
function medir() {
  const r = lienzo.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2);
  W = r.width; H = r.height; lienzo.width = W * d; lienzo.height = H * d; c.setTransform(d, 0, 0, d, 0, 0);
  pintar(0);
}
addEventListener('resize', medir); medir();

if (!QUIETO) {
  let visible = true;
  document.querySelector('.hero').addEventListener('pointermove', e => {
    const r = lienzo.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top;
    if (sx < -900) { sx = px; sy = py; }
  });
  const ciclo = t => {
    if (!visible) return;
    sx += (px - sx) * 0.09; sy += (py - sy) * 0.09;
    pintar(t); requestAnimationFrame(ciclo);
  };
  new IntersectionObserver(([e]) => {
    const antes = visible; visible = e.isIntersecting;
    if (visible && !antes) requestAnimationFrame(ciclo);
  }).observe(lienzo);
  requestAnimationFrame(ciclo);
}
