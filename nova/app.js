// Arranque, sesión, navegación y clics.
import { sb, S, hoy, cargar, tienePermiso, mensajeError } from './datos.js';
import { mesDe } from './logica.js';
import { $, $$, esc, ico, toast, dialogo, descargaCSV } from './ui.js';
import * as fo from './formas.js';
import * as vi from './vistas.js';

const { F } = vi;
const SEC = [
  ['inicio', 'Inicio', vi.inicio], ['alumnos', 'Alumnos', vi.alumnos], ['cobros', 'Cobros', vi.cobros], ['calendario', 'Calendario', vi.calendario],
  ['gastos', 'Gastos', vi.gastos, 'Dinero'], ['colaboradores', 'Colaboradores', vi.colaboradores], ['subrentas', 'Subrentas', vi.subrentas], ['reportes', 'Reportes', vi.reportes],
  ['servicios', 'Servicios y precios', vi.servicios, 'Ajustes'], ['promociones', 'Promociones', vi.promociones], ['avisos', 'Avisos', vi.avisosV],
];
const enlace = ([id, t, , g]) => `${g ? `<h2>${g}</h2>` : ''}<a href="#/${id}" data-sec="${id}">${ico(id)}<span>${t}</span></a>`;
$('#menu').innerHTML = SEC.map(enlace).join('');
$('#barra').innerHTML = `${SEC.slice(0, 2).map(enlace).join('')}<button class="mas" data-do="rapido" aria-label="Registrar">${ico('mas')}</button>${enlace(SEC[2])}<a href="#/mas" data-sec="mas">${ico('menu')}<span>Más</span></a>`;

const mas = () => `<header class="cab"><h1>Más</h1></header><div class="tj lista">${SEC.slice(3).map(([id, t]) => `<a class="fila" href="#/${id}"><span class="cara">${ico(id)}</span><span class="q"><strong>${t}</strong></span>${ico('der')}</a>`).join('')}</div><p class="nota">${esc(S.usuario?.email)}</p><button class="b" data-do="salir">${ico('salir')}Cerrar sesión</button>`;

let ruta = '';
function pinta() {
  if (!S.X) return;
  const [sec = 'inicio', id] = (location.hash.replace(/^#\/?/, '') || 'inicio').split('/');
  const def = SEC.find(([k]) => k === sec), act = document.activeElement, foco = act?.id?.startsWith('f-') ? act.id : '', pos = foco && act.selectionStart;
  $('#vista').innerHTML = sec === 'alumno' ? vi.alumno(id) : sec === 'mas' ? mas() : (def || SEC[0])[2]();
  const marca = sec === 'alumno' ? 'alumnos' : def || sec === 'mas' ? sec : 'inicio';
  $$('[data-sec]').forEach((a) => { const si = a.dataset.sec === marca || (a.dataset.sec === 'mas' && SEC.findIndex(([k]) => k === marca) > 2); a.toggleAttribute('aria-current', si); if (si) a.setAttribute('aria-current', 'page'); });
  document.title = `${sec === 'alumno' ? 'Alumno' : def?.[1] || (sec === 'mas' ? 'Más' : 'Inicio')} | Nova Space`;
  if (foco) { const e = document.getElementById(foco); e?.focus(); if (e?.type === 'search') e.setSelectionRange(pos, pos); }
  if (ruta !== location.hash) { ruta = location.hash; scrollTo(0, 0); }
}
S.pinta = pinta;
addEventListener('hashchange', () => { $$('dialog[open]').forEach((d) => d.close()); pinta(); });

const HAZ = {
  ir: (v) => { location.hash = `#/${v}`; }, mes: (v) => { F.mes = v; pinta(); }, dia: (v) => { F.cal.dia = v; pinta(); },
  f: (v) => { const [r, k, x] = v.split('.'); F[r][k] = x; pinta(); },
  cobrar: (v) => fo.cobrar(v || undefined), cargo: fo.verCargo, pago: fo.verPago, nuevoCargo: (v) => fo.editarCargo(v), preparar: fo.prepararMes,
  nuevoAlumno: fo.nuevoAlumno, editarAlumno: fo.editarAlumno, darBaja: fo.darBaja, reactivar: fo.reactivar, editarClase: (v) => { const [a, i] = v.split('|'); fo.editarClase(a, i); },
  gasto: fo.gasto, pagarGasto: fo.pagarGasto, colaborador: fo.colaborador, pagoColaborador: () => fo.pagoColaborador(), pagocol: (v) => fo.pagoColaborador(v),
  ingreso: (v) => fo.ingreso(v), repite: (v) => fo.ingreso('', v), promocion: fo.promocion, servicio: fo.servicio, precio: (v) => fo.precio(v), nuevoPrecio: (v) => fo.precio('', v),
  nota: fo.recordatorio, resolver: fo.resolver, verServicio: (v) => { Object.assign(F.alumnos, { q: '', servicio: v, estado: 'activo' }); location.hash = '#/alumnos'; pinta(); },
  buscar() {
    const d = dialogo('Buscar', `<div class="busca">${ico('buscar')}<input type="search" placeholder="Alumno, teléfono, servicio, pago o gasto" aria-label="Buscar en todo el sistema" autofocus></div><div id="res">${vi.resultados('')}</div>`);
    $('input', d).addEventListener('input', (e) => { $('#res', d).innerHTML = vi.resultados(e.target.value); });
  },
  rapido() {
    const o = [['cobrar', 'cobros', 'Registrar pago'], ['nuevoAlumno', 'alumnos', 'Nuevo alumno'], ['gasto', 'gastos', 'Nuevo gasto'], ['pagoColaborador', 'colaboradores', 'Pago a colaborador'], ['ingreso', 'subrentas', 'Subrenta u otro ingreso'], ['nota', 'avisos', 'Nuevo recordatorio']];
    dialogo('Registrar', `<div class="lista">${o.map(([a, i, t]) => `<button class="fila" data-do="${a}" data-v=""><span class="cara">${ico(i)}</span><span class="q"><strong>${t}</strong></span></button>`).join('')}</div>`, { ancho: 'chico' });
  },
  csv() {
    const d = vi.datosReporte();
    descargaCSV(`nova-space-${F.rep.tipo}-${d.de}.csv`, [['Nova Space', d.nombre], [], ['Ingresos'], ...d.ingresos, ['Total de ingresos', d.R.total], [], ['Gastos'], ...d.gastos, ['Total de gastos', d.R.salidas], [], ['Ganancia', d.R.ganancia], ['Pendiente de cobrar del periodo', d.R.pendiente], ['Gastos por pagar', d.R.porPagar], [],
      ['Alumnos activos', d.activos], ['Nuevos', d.nuevos.length], ['Bajas', d.bajas.length], [], ['Alumnos por servicio'], ...d.servicio, [], ['Alumnos por horario'], ...d.horario, [], ['Con adeudo'], ...d.deudores.map(([a, n]) => [a.nombre_completo, n])]);
  },
  imprimir: () => print(),
  async salir() { await sb.auth.signOut({ scope: 'local' }); },
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('[data-do]'); if (!b) return;
  const d = b.closest('dialog'); if (d) d.close();
  HAZ[b.dataset.do]?.(b.dataset.v || '');
});
const filtra = (e) => {
  const t = e.target;
  if (t.matches('[data-mes]') && t.value) { F.mes = t.value; pinta(); }
  if (t.dataset?.f) { const [r, k] = t.dataset.f.split('.'); F[r][k] = t.value; pinta(); }
};
document.addEventListener('input', (e) => { if (e.target.type === 'search') filtra(e); });
document.addEventListener('change', (e) => { if (e.target.type !== 'search') filtra(e); });
document.addEventListener('keydown', (e) => { if (e.key === '/' && S.X && !e.target.closest('input,textarea,select,dialog')) { e.preventDefault(); HAZ.buscar(); } });

/* ---------- Sesión ---------- */
const pantalla = (p) => { document.body.dataset.p = p; };
const err = $('#entrar .error');
async function abre(usuario) {
  S.usuario = usuario; $('#quien').textContent = usuario.email; pantalla('carga'); $('#carga p').textContent = 'Cargando la información…'; $('#carga button').hidden = true;
  try {
    if (!await tienePermiso()) throw new Error('Tu usuario existe, pero todavía no tiene permiso para ver Nova Space. Pide que te agreguen como administrador.');
    await cargar();
    F.mes = mesDe(S.X.hoy); F.cal.dia = S.X.hoy;
    await fo.prepararSolo().catch((e) => toast(`No se pudo preparar el mes: ${e.message}`, true));
    pantalla('app'); ruta = ''; pinta();
  } catch (e) { $('#carga p').textContent = e.message; $('#carga button').hidden = false; }
}
$('#carga button').onclick = () => abre(S.usuario);
$('#entrar').addEventListener('submit', async (e) => {
  e.preventDefault();
  const f = e.target, b = $('button.p', f); err.hidden = true;
  if (!f.correo.value.trim() || !f.clave.value) { err.textContent = 'Escribe tu correo y tu contraseña.'; err.hidden = false; return; }
  b.disabled = true; b.textContent = 'Entrando…';
  try {
    const { data, error } = await sb.auth.signInWithPassword({ email: f.correo.value.trim(), password: f.clave.value });
    if (error) throw error;
    f.clave.value = ''; await abre(data.user);
  } catch (x) { err.textContent = mensajeError(x); err.hidden = false; }
  b.disabled = false; b.textContent = 'Entrar';
});
$('#ver').onclick = (e) => { const c = $('#clave'), v = c.type === 'password'; c.type = v ? 'text' : 'password'; e.currentTarget.textContent = v ? 'Ocultar' : 'Mostrar'; };
$$('[data-salir]').forEach((b) => { b.onclick = HAZ.salir; });

// Al volver después de un rato se actualiza todo, por si se capturó algo en otro dispositivo
document.addEventListener('visibilitychange', async () => {
  if (document.hidden || document.body.dataset.p !== 'app' || $('dialog[open]')) return;
  if (Date.now() - S.leido < 3e5 && S.X.hoy === hoy()) return;
  try { await cargar(); await fo.prepararSolo(); if (!$('dialog[open]')) pinta(); } catch (e) { toast(e.message, true); }
});

if (!sb) { pantalla('entrar'); err.textContent = 'No se pudo cargar un componente. Revisa tu internet y vuelve a abrir la página.'; err.hidden = false; }
else {
  sb.auth.onAuthStateChange((ev) => { if (ev === 'SIGNED_OUT') { S.X = null; S.usuario = null; $('#vista').innerHTML = ''; $$('dialog[open]').forEach((d) => d.close()); pantalla('entrar'); } });
  const { data } = await sb.auth.getSession().catch(() => ({ data: {} }));
  if (data?.session) abre(data.session.user); else pantalla('entrar');
}
