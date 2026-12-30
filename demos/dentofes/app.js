// Horario tomado de Google Maps (diciembre de 2026). Índice 0 = lunes. [abre, cierra] en 24 h.
const HORARIO = [[11, 20], [11, 20], [11, 20], [11, 20], [11, 20], [9, 19], [9, 15]];
const NOMBRES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

const hora12 = h => (h > 12 ? h - 12 : h);
const horaTexto = h => `${hora12(h)} ${h < 12 ? 'a.m.' : 'p.m.'}`;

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

function textoEstado({ dia, hora }) {
  const [abre, cierra] = HORARIO[dia];
  if (hora >= abre && hora < cierra) return { abierto: true, texto: `Abierto ahora, hasta las ${horaTexto(cierra)}` };
  if (hora < abre) return { abierto: false, texto: `Hoy abre a las ${horaTexto(abre)}` };
  return { abierto: false, texto: `Mañana abre a las ${horaTexto(HORARIO[(dia + 1) % 7][0])}` };
}

function pintarSemana() {
  const ahora = ahoraGdl();
  const min = Math.min(...HORARIO.map(h => h[0]));
  const max = Math.max(...HORARIO.map(h => h[1]));
  const pct = h => ((h - min) / (max - min)) * 100;
  document.getElementById('dias').innerHTML = HORARIO.map(([a, c], i) => {
    const hoy = i === ahora.dia;
    const linea = hoy && ahora.hora >= min && ahora.hora <= max
      ? `<i class="ahora" style="top:${pct(ahora.hora)}%"></i>` : '';
    return `<li class="dia${hoy ? ' hoy' : ''}">
      <span class="carril" aria-hidden="true"><span class="tramo" style="top:${pct(a)}%;height:${pct(c) - pct(a)}%"><span>${hora12(a)}</span><span>${hora12(c)}</span></span>${linea}</span>
      <span aria-hidden="true">${hoy ? 'Hoy' : NOMBRES[i].slice(0, 3)}</span>
      <span class="oculto">${NOMBRES[i]}: de ${horaTexto(a)} a ${horaTexto(c)}</span></li>`;
  }).join('');
  const { abierto, texto } = textoEstado(ahora);
  const estado = document.getElementById('estado');
  estado.textContent = texto;
  estado.classList.toggle('cerrado', !abierto);
}

// Arcada superior: 16 dientes repartidos sobre una elipse según su ancho
const ZONAS = {
  juicio: { dientes: [0, 15], pie: 'Las muelas del juicio, al fondo' },
  frente: { dientes: [5, 6, 7, 8, 9, 10], pie: 'Los dientes que se ven al sonreír' },
  implante: { dientes: [4], pie: 'Un implante ocupa el lugar del diente que falta' },
  todos: { dientes: [...Array(16).keys()], pie: 'Toda la arcada' },
  ninguno: { dientes: [], pie: 'Lo vemos en la valoración' },
};

function pintarArcada() {
  const lado = [[42, 42], [46, 46], [48, 48], [34, 40], [34, 40], [36, 34], [30, 28], [38, 28]]; // ancho, fondo
  const dientes = [...lado, ...[...lado].reverse()];
  const punto = t => [230 + 160 * Math.sin(t), 240 - 185 * Math.cos(t)];
  const T = 1.95, N = 800, camino = [[-T, 0, ...punto(-T)]];
  for (let i = 1; i <= N; i++) {
    const t = -T + (2 * T * i) / N, [x, y] = punto(t), prev = camino[i - 1];
    camino.push([t, prev[1] + Math.hypot(x - prev[2], y - prev[3]), x, y]);
  }
  const total = camino[N][1];
  const escala = total / dientes.reduce((s, d) => s + d[0], 0);
  let s = 0, formas = '', tornillo = '';
  dientes.forEach(([w, d], i) => {
    const ancho = w * escala, centro = s + ancho / 2;
    s += ancho;
    const [t, , x, y] = camino.find(p => p[1] >= centro);
    const giro = (Math.atan2(185 * Math.sin(t), 160 * Math.cos(t)) * 180) / Math.PI;
    const tr = `translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${giro.toFixed(1)})`;
    const a = ancho - 3;
    formas += `<rect class="diente" data-i="${i}" transform="${tr}" x="${-a / 2}" y="${-d / 2}" width="${a}" height="${d}" rx="${Math.min(a, d) * 0.36}"/>`;
    if (i === 4) tornillo = `<circle class="tornillo" transform="${tr}" r="7"/>`;
  });
  const linea = camino.filter((_, i) => i % 20 === 0).map(p => `${p[2].toFixed(1)},${p[3].toFixed(1)}`).join(' ');
  document.getElementById('arcada').innerHTML = `<polyline class="encia" points="${linea}"/>${formas}${tornillo}`;
}

function marcarZona(zona) {
  const { dientes, pie } = ZONAS[zona];
  document.querySelectorAll('.diente').forEach(d => d.classList.toggle('activo', dientes.includes(Number(d.dataset.i))));
  document.querySelector('.tornillo').classList.toggle('activo', zona === 'implante');
  document.getElementById('pie').textContent = pie;
}

pintarSemana();
setInterval(pintarSemana, 60000);
pintarArcada();
marcarZona('juicio');
document.querySelectorAll('#opciones details').forEach(d =>
  d.addEventListener('toggle', () => { if (d.open) marcarZona(d.dataset.zona); }));
