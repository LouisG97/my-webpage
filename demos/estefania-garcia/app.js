// Pétalos que se abren al cargar y siguen un poco al puntero
const flor = document.getElementById('flor'), PETALOS = 14;
flor.innerHTML = Array.from({ length: PETALOS }, (_, i) => `<path d="M0 0C-${70 + i % 2 * 14}-90-${62 - i % 2 * 12}-${215 + i % 3 * 18} 0-${270 + i % 3 * 12}C${62 - i % 2 * 12}-${215 + i % 3 * 18} ${70 + i % 2 * 14}-90 0 0Z"/>`).join('');
const petalos = [...flor.children];
const abrir = (a, giro = 0) => petalos.forEach((p, i) => { p.style.transform = `rotate(${(i - (PETALOS - 1) / 2) * a + giro}deg)`; });
const LLENO = 360 / PETALOS;
if (QUIETO) abrir(LLENO);
else {
  abrir(3);
  setTimeout(() => abrir(LLENO), 250);
  document.querySelector('.hero').addEventListener('pointermove', e => {
    const r = flor.getBoundingClientRect(); abrir(LLENO, (e.clientX - r.left - r.width / 2) / r.width * 26);
  });
}

// Plan de fechas hacia atrás desde el día elegido
const dia = document.getElementById('dia'), plan = document.getElementById('plan'), resumen = document.getElementById('resumen');
const DIA = 864e5, f = d => new Intl.DateTimeFormat('es-MX', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d).replaceAll('.', '');
const iso = d => d.toISOString().slice(0, 10);
const hoy = new Date(`${new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Mexico_City' }).format(new Date())}T00:00:00Z`);
const PASOS = [[18, 'Primera valoración', 'Cuentas lo que buscas y resuelves dudas.'], [15, 'Estudios y fecha', 'Se revisa que estés sana para operarte.'], [12, 'Cirugía', 'Con tres meses de margen antes de tu fecha.'], [11, 'Primeras revisiones', 'La doctora sigue de cerca tus primeros días.'], [4, 'Revisión de avance', 'Se confirma qué actividades puedes retomar.'], [0, 'Tu fecha', '']];
dia.min = iso(new Date(+hoy + DIA)); dia.value = iso(new Date(+hoy + 182 * DIA));
function planear() {
  const m = new Date(`${dia.value}T00:00:00Z`);
  if (!dia.value || isNaN(m) || m <= hoy) { resumen.textContent = 'Elige una fecha a partir de mañana.'; plan.innerHTML = ''; return; }
  const sem = Math.floor((m - hoy) / DIA / 7);
  if (sem < 18) {
    resumen.textContent = `Faltan ${sem === 1 ? '1 semana' : `${sem} semanas`}. Es poco margen para una cirugía. En la valoración puedes ver otras opciones o mover la fecha.`;
    plan.innerHTML = [[hoy, 'Hoy', 'Llama y cuenta para cuándo lo necesitas.'], [m, 'Tu fecha', '']].map(([d, a, b]) => `<li><time datetime="${iso(d)}">${f(d)}</time><div><b>${a}</b>${b}</div></li>`).join('');
    return;
  }
  resumen.textContent = `Faltan ${sem} semanas. Hay tiempo para planearlo con calma.`;
  plan.innerHTML = PASOS.map(([s, a, b]) => { const d = new Date(+m - s * 7 * DIA); return `<li><time datetime="${iso(d)}">${f(d)}</time><div><b>${a}</b>${b}</div></li>`; }).join('');
}
dia.addEventListener('input', planear); planear();
