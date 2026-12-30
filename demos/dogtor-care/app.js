// El cielo cambia con la hora; el hospital siempre está encendido
const CIELOS = [
  [0, '#071d38', '#1c4a78'], [300, '#0c2748', '#3a5f8a'], [390, '#3f6fa3', '#f3b48a'], [480, '#4fa6d8', '#cdeaf6'],
  [1020, '#4fa6d8', '#d8eff8'], [1130, '#35619a', '#f29b6d'], [1210, '#122c50', '#50618f'], [1440, '#071d38', '#1c4a78'],
];
const mezcla = (a, b, t) => '#' + [1, 3, 5].map(i => {
  const x = parseInt(a.slice(i, i + 2), 16), y = parseInt(b.slice(i, i + 2), 16);
  return Math.round(x + (y - x) * t).toString(16).padStart(2, '0');
}).join('');
const $ = id => document.getElementById(id);

$('estrellas').innerHTML = Array.from({ length: 46 }, (_, i) =>
  `<circle cx="${(i * 197) % 800}" cy="${(i * 83) % 260}" r="${1 + (i % 3) * .7}"/>`).join('');

function pintarHora(min) {
  const h = Math.floor(min / 60) % 24, m = min % 60;
  $('hora').textContent = `${h % 12 || 12}:${String(m).padStart(2, '0')} ${h < 12 ? 'a.m.' : 'p.m.'}`;
  const i = Math.max(1, CIELOS.findIndex(c => c[0] > min)), [a, b] = [CIELOS[i - 1], CIELOS[i]];
  const t = (min - a[0]) / (b[0] - a[0]);
  $('c1').setAttribute('stop-color', mezcla(a[1], b[1], t));
  $('c2').setAttribute('stop-color', mezcla(a[2], b[2], t));
  const dia = min >= 390 && min < 1170;
  const avance = dia ? (min - 390) / 780 : ((min + 1440 - 1170) % 1440) / 660;
  $('astro').setAttribute('cx', 60 + avance * 680);
  $('astro').setAttribute('cy', 230 - Math.sin(avance * Math.PI) * 160);
  $('astro').setAttribute('fill', dia ? '#ffd866' : '#eef4fa');
  $('estrellas').style.opacity = dia ? 0 : .8;
  $('ciudad').setAttribute('fill', dia ? '#7fa9c9' : '#0a2442');
  $('reloj').setAttribute('aria-valuetext', $('hora').textContent);
}
$('reloj').addEventListener('input', e => pintarHora(Number(e.target.value)));
const inicio = Math.floor(ahoraGdl().hora * 60 + .001);
$('reloj').step = 1; $('reloj').value = inicio; pintarHora(inicio);

// Guía de urgencias
const SIGNOS = [
  ['Respira con dificultad', 'Ven ahora', 'Que viaje como esté más cómodo', 'No lo acuestes a la fuerza ni le cubras el hocico. Lleva las ventanas abiertas y avisa por teléfono que vas en camino.'],
  ['Comió veneno o algo tóxico', 'Ven ahora', 'No le provoques el vómito', 'Algunas sustancias queman otra vez al salir. Trae el empaque o una foto de lo que comió y la hora aproximada.'],
  ['Intenta orinar y no puede', 'Ven ahora', 'No le aprietes el vientre', 'En los gatos machos puede ser una obstrucción, y se complica en cuestión de horas. No esperes a mañana.'],
  ['Está convulsionando', 'Ven ahora', 'No metas la mano en su hocico', 'Retira lo que pueda golpearlo, baja la luz y toma el tiempo que dura. Si puedes, grábalo para el médico.'],
  ['Lo atropellaron o se cayó', 'Ven ahora', 'Muévelo lo menos posible', 'Súbelo a una tabla o cobija firme entre dos personas. Aunque camine, puede tener lesiones por dentro.'],
  ['Tiene vómito o diarrea', 'Llama primero', 'Cuéntanos cómo está', 'Si hay sangre, es cachorro, está muy decaído o no retiene el agua, no esperes: tráelo.'],
];
const signos = document.querySelector('.signos'), caja = document.querySelector('.indicacion');
signos.innerHTML = SIGNOS.map(s => `<button type="button" aria-pressed="false">${s[0]}</button>`).join('');
function elegir(i) {
  [...signos.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
  const [, nivel, titulo, texto] = SIGNOS[i];
  caja.querySelector('.nivel').textContent = nivel;
  caja.querySelector('.nivel').classList.toggle('llama', nivel !== 'Ven ahora');
  caja.querySelector('h3').textContent = titulo;
  caja.querySelector('.grande').textContent = texto;
}
signos.addEventListener('click', e => { const i = [...signos.children].indexOf(e.target); if (i >= 0) elegir(i); });
elegir(0);
