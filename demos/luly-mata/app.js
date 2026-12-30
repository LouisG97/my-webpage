// Sonrisa dibujada: cada caso va de t = 0 (antes) a t = 1 (después)
const CASOS = {
  espacio: ['Hay un espacio entre los dientes de enfrente.', 'Las carillas de Emax cierran el espacio.'],
  desgaste: ['Los bordes están gastados y disparejos.', 'La forma y el largo se reconstruyen con carillas.'],
  color: ['El esmalte se ve manchado u oscuro.', 'Resinas o carillas igualan el color.'],
};
const BOCA = 'M34 122C150 74 240 92 300 104C360 92 450 74 566 122C505 285 405 330 300 330C195 330 95 285 34 122Z';
const mezcla = (a, b, t) => a + (b - a) * t;
const color = (a, b, t) => `rgb(${a.map((v, i) => Math.round(mezcla(v, b[i], t))).join(' ')})`;

function diente(cx, top, w, h) {
  const x = k => (cx + k * w).toFixed(1), y = k => (top + k * h).toFixed(1);
  return `M${x(-.35)} ${y(.18)}C${x(-.28)} ${y(-.03)} ${x(.28)} ${y(-.03)} ${x(.35)} ${y(.18)}`
    + `C${x(.44)} ${y(.3)} ${x(.51)} ${y(.45)} ${x(.5)} ${y(.88)}Q${x(.48)} ${y(1)} ${x(.36)} ${y(1)}`
    + `L${x(-.36)} ${y(1)}Q${x(-.48)} ${y(1)} ${x(-.5)} ${y(.88)}C${x(-.51)} ${y(.45)} ${x(-.44)} ${y(.3)} ${x(-.35)} ${y(.18)}Z`;
}

function pintarSonrisa(caso, t) {
  const esp = caso === 'espacio' ? t : 1, des = caso === 'desgaste' ? t : 1, col = caso === 'color' ? t : 1;
  const hueco = mezcla(34, 2, esp);
  const anchos = [mezcla(70, 86, esp), 64, 66, 56, 50], altos = [122, 106, 112, 98, 84], arriba = [122, 126, 116, 112, 110];
  const gasto = [[.7, .82], [.86, .76], [.84, .9], [1, 1], [1, 1]];
  const tono = color([214, 183, 122], [250, 246, 236], col);
  let formas = '';
  [-1, 1].forEach((lado, k) => {
    let x = hueco / 2;
    anchos.forEach((w, i) => {
      const cx = 300 + lado * (x + w / 2);
      formas += `<path d="${diente(cx, arriba[i], w, altos[i] * mezcla(gasto[i][k], 1, des))}" fill="${tono}" stroke="#0002" stroke-width="1"/>`;
      if (col < 1 && i < 3) formas += `<ellipse cx="${cx + 8 * lado}" cy="${arriba[i] + 62}" rx="${w * .2}" ry="17" fill="#9a6a2c" opacity="${(.4 * (1 - col)).toFixed(2)}"/>`;
      x += w + 1;
    });
  });
  document.getElementById('sonrisa').innerHTML = `<defs><clipPath id="boca"><path d="${BOCA}"/></clipPath></defs>
    <path d="${BOCA}" fill="#c9574f" stroke="#c9574f" stroke-width="44" stroke-linejoin="round"/>
    <g clip-path="url(#boca)"><rect width="600" height="400" fill="#4a1519"/>
      <ellipse cx="300" cy="345" rx="150" ry="62" fill="#b84d4d"/>
      <path d="M0 0H600V160Q300 188 0 160Z" fill="#ef9f97"/>${formas}</g>`;
  document.getElementById('nota').textContent = CASOS[caso][t < .5 ? 0 : 1];
}

const avance = document.getElementById('avance');
let caso = 'espacio', animacion;
const pintar = () => pintarSonrisa(caso, avance.value / 100);

// Al abrir y al cambiar de caso, el control recorre solo una vez del antes al después
function recorrer() {
  cancelAnimationFrame(animacion);
  if (QUIETO) { avance.value = 100; pintar(); return; }
  const inicio = performance.now();
  const paso = ahora => {
    const p = Math.min(1, Math.max(0, ahora - inicio - 900) / 1500);
    avance.value = 100 * p * p * (3 - 2 * p);
    pintar();
    if (p < 1) animacion = requestAnimationFrame(paso);
  };
  animacion = requestAnimationFrame(paso);
}
avance.addEventListener('pointerdown', () => cancelAnimationFrame(animacion));
avance.addEventListener('keydown', () => cancelAnimationFrame(animacion));
avance.addEventListener('input', pintar);
document.querySelectorAll('[data-caso]').forEach(b => b.addEventListener('click', () => {
  caso = b.dataset.caso;
  document.querySelectorAll('[data-caso]').forEach(o => o.setAttribute('aria-pressed', o === b));
  recorrer();
}));
pintar();
recorrer();
