// El punto del logo recorre la ola: un lugar por cada paso
const PASOS = [
  ['Valoración', 'Cuentas qué te gustaría cambiar y por qué. La doctora te revisa y te dice qué es posible y qué no.'],
  ['Estudios', 'Análisis y revisión de tu salud para saber si es seguro que te operes.'],
  ['Cirugía', 'Sabes de antemano dónde es, quién está en el quirófano y cuánto dura.'],
  ['Recuperación', 'Te vas a casa con indicaciones claras y sabes a quién llamar si algo te preocupa.'],
  ['Seguimiento', 'Regresas a revisión para ver cómo vas sanando.'],
];
const ruta = document.getElementById('ruta'), punto = document.getElementById('punto'), avance = document.getElementById('avance');
const titulo = document.getElementById('paso'), detalle = document.getElementById('detalle'), L = ruta.getTotalLength();
const lugar = i => ruta.getPointAtLength(L * (0.04 + 0.92 * i / 4));
document.getElementById('marcas').innerHTML = PASOS.map((_, i) => { const p = lugar(i); return `<circle cx="${p.x}" cy="${p.y}" r="7"/>`; }).join('');
let va = 0, corre = false;
function poner() { const p = lugar(va); punto.setAttribute('cx', p.x); punto.setAttribute('cy', p.y); }
function mover() {
  const m = +avance.value; va += (m - va) * 0.12;
  if (Math.abs(m - va) < 0.004) { va = m; corre = false; }
  poner(); if (corre) requestAnimationFrame(mover);
}
function paso() {
  const i = +avance.value; [titulo.textContent, detalle.textContent] = PASOS[i];
  avance.setAttribute('aria-valuetext', PASOS[i][0]);
  if (QUIETO) { va = i; poner(); } else if (!corre) { corre = true; requestAnimationFrame(mover); }
}
avance.addEventListener('input', paso); poner(); paso();

// Horario dibujado: de 9 a 19 h
const [INI, FIN] = [9, 19], pct = h => (h - INI) / (FIN - INI) * 100;
document.getElementById('semana').innerHTML = HORARIO.map((d, i) => {
  const n = DIAS[i][0].toUpperCase() + DIAS[i].slice(1);
  const b = d ? `<span class="rato" style="left:${pct(d[0])}%;right:${100 - pct(d[1])}%"><span>${horaTexto(d[0])}</span><span>${horaTexto(d[1])}</span></span>` : '<span class="cerrado">Cerrado</span>';
  return `<li${ahoraGdl().dia === i ? ' class="hoy"' : ''}><span>${n}</span><div class="pista">${b}</div></li>`;
}).join('');
