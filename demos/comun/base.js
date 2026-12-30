// Horario en <body data-horario>: 7 lugares, 0 = lunes, [abre, cierra] en 24 h o null si cierra ese día.
const HORARIO = JSON.parse(document.body.dataset.horario);
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
const horaTexto = h => `${h > 12 ? h - 12 : h} ${h < 12 ? 'a.m.' : 'p.m.'}`;

// Hora de Guadalajara, sin importar dónde esté quien visita
function ahoraGdl(fecha = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', {
    timeZone: 'America/Mexico_City', weekday: 'short', hour: 'numeric', minute: 'numeric', hourCycle: 'h23',
  }).formatToParts(fecha).map(x => [x.type, x.value]));
  return {
    dia: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].indexOf(p.weekday),
    hora: Number(p.hour) + Number(p.minute) / 60,
  };
}

function textoEstado({ dia, hora }, horario = HORARIO) {
  const hoy = horario[dia];
  if (hoy && hora >= hoy[0] && hora < hoy[1]) return `Abierto ahora, hasta las ${horaTexto(hoy[1])}`;
  if (hoy && hora < hoy[0]) return `Hoy abre a las ${horaTexto(hoy[0])}`;
  for (let n = 1; n <= 7; n++) {
    const d = (dia + n) % 7;
    if (horario[d]) return `Cerrado ahora. Abre ${n === 1 ? 'mañana' : `el ${DIAS[d]}`} a las ${horaTexto(horario[d][0])}`;
  }
  return '';
}

function pintarEstado() {
  const ahora = ahoraGdl();
  document.querySelectorAll('.estado').forEach(e => { e.textContent = textoEstado(ahora); });
  document.querySelectorAll('.horas [data-dias]').forEach(e =>
    e.classList.toggle('hoy', e.dataset.dias.includes(ahora.dia)));
}
pintarEstado();
setInterval(pintarEstado, 60000);

const QUIETO = matchMedia('(prefers-reduced-motion: reduce)').matches;
