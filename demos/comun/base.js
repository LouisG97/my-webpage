// Horario en <body data-horario>: 7 lugares, 0 = lunes, [abre, cierra] en 24 h o null si cierra ese día.
// Con pausa: [abre, cierra, abre, cierra]. Siempre abierto: [0, 24]. Sin confirmar: null en lugar de la lista.
const HORARIO = JSON.parse(document.body.dataset.horario);
const DIAS = ['lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado', 'domingo'];
// 18.5 = 6:30 p.m.
const horaTexto = h => {
  const e = Math.floor(h), m = Math.round((h - e) * 60);
  return `${e > 12 ? e - 12 : e}${m ? `:${String(m).padStart(2, '0')}` : ''} ${e < 12 ? 'a.m.' : 'p.m.'}`;
};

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

const tramos = d => (!d ? [] : d.length === 4 ? [d.slice(0, 2), d.slice(2)] : [d]);

function textoEstado({ dia, hora }, horario = HORARIO) {
  if (!horario) return '';
  if (horario.every(d => d && d[0] === 0 && d[1] === 24)) return 'Abierto ahora. Atiende las 24 horas';
  for (const [abre, cierra] of tramos(horario[dia])) {
    if (hora < abre) return `Hoy abre a las ${horaTexto(abre)}`;
    if (hora < cierra) return `Abierto ahora, hasta las ${horaTexto(cierra)}`;
  }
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
