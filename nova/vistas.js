// Pantallas. Cada función devuelve HTML a partir de lo que hay en memoria.
import { S } from './datos.js';
import { r2, n0, resumen, activosAl, avisos, planMes, rango, sumaMes, finMes, mesDe, dia, edad, esMensualidad, fechaGasto, rubroExterno, claseViva, normaliza, sumaDias, aFecha, REGLAS } from './logica.js';
import { esc, $$$, cuantos, fechaCorta, fechaLarga, fechaDia, mesLargo, mesSolo, mesCorto, Mayus, codigo, forma, FORMAS, ico, pill, cara, vacio, wa } from './ui.js';
import { opServicios, concepto, waCobro, promoDisponible, CATEGORIAS, PERIODOS } from './formas.js';

// Filtros de cada pantalla. "mes" se comparte para no perder el contexto al cambiar de sección.
export const F = {
  mes: '', alumnos: { q: '', estado: 'activo', servicio: '', orden: 'nombre' }, cobros: { ver: 'cargos', q: '', servicio: '', est: '', forma: '', promo: '' },
  gastos: { q: '', tipo: '', cat: '', forma: '' }, col: { quien: '' }, cal: { modo: 'mes', dia: '' }, rep: { tipo: 'mes' },
};
const srv = (id) => S.X.servicio.get(id)?.nombre || '';
const al = (id) => S.X.alumno.get(id);
const suma = (L, k) => r2(L.reduce((s, x) => s + n0(typeof k === 'function' ? k(x) : x[k]), 0));

/* ---------- Piezas ---------- */
const cab = (t, sub, bot = '') => `<header class="cab"><div><h1>${t}</h1>${sub ? `<p>${sub}</p>` : ''}</div><div class="bots">${bot}</div></header>`;
const nuevo = (acc, t, v = '') => `<button class="b p" data-do="${acc}" data-v="${v}">${ico('mas')}${t}</button>`;
export const selMes = (paso = 1, texto = Mayus(mesLargo(F.mes))) => `<div class="mes"><button class="redondo" data-do="mes" data-v="${sumaMes(F.mes, -paso)}" aria-label="Anterior">${ico('izq')}</button><label><span>${texto}</span><input type="month" value="${F.mes}" data-mes aria-label="Elegir mes"></label><button class="redondo" data-do="mes" data-v="${sumaMes(F.mes, paso)}" aria-label="Siguiente">${ico('der')}</button></div>`;
const filtro = (r, k, o, todos) => `<select data-f="${r}.${k}" id="f-${k}" aria-label="${todos}" class="${F[r][k] ? 'on' : ''}"><option value="">${todos}</option>${o.map(([v, t]) => `<option value="${esc(v)}"${F[r][k] === v ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`;
const busca = (r, p) => `<div class="busca">${ico('buscar')}<input type="search" id="f-q" data-f="${r}.q" value="${esc(F[r].q)}" placeholder="${p}" aria-label="${p}"></div>`;
const seg = (r, k, o) => `<div class="seg" role="group">${o.map(([v, t]) => `<button data-do="f" data-v="${r}.${k}.${v}" aria-pressed="${F[r][k] === v}">${t}</button>`).join('')}</div>`;
const fila = (acc, v, { img = '', t, s = '', m = '', n = '', e = '' }) => `<button class="fila" data-do="${acc}" data-v="${v}">${img}<span class="q"><strong>${t}</strong><small>${s}</small></span>${m ? `<span class="m">${m}</span>` : ''}<span class="n">${n}${e}</span></button>`;
const tarjeta = (t, h, extra = '', c = '') => `<section class="tj ${c}"><div class="tj-t"><h2>${t}</h2>${extra}</div>${h}</section>`;

const filaCargo = (c, conNombre = true) => { const a = al(c.alumno_id); return fila('cargo', c.id, {
  img: conNombre ? cara(a) : '', t: esc(conNombre ? a?.nombre_completo : Mayus(concepto(c))), s: `${conNombre ? `${esc(concepto(c))}, ` : ''}${esc(srv(c.servicio_id))}`,
  m: c.est === 'pagado' || c.est === 'cancelado' ? '' : `Límite ${fechaCorta(c.fecha_limite)}`, n: $$$(c.saldo || c.total), e: pill(c.est, c.est === 'vencido' && c.pagado ? 'Vencido, abonó' : ''),
}); };
const filaPago = (p, conNombre = true) => { const a = al(p.alumno_id), P = (S.X.partesPago.get(p.id) || []).map((x) => S.X.cargo.get(x.cargo_id)); return fila('pago', p.id, {
  img: conNombre ? cara(a) : '', t: esc(conNombre ? a?.nombre_completo || 'Sin alumno' : Mayus([...new Set(P.map(concepto))].join(', ') || 'Pago')),
  s: conNombre ? esc([...new Set(P.map((c) => `${concepto(c)}, ${srv(c.servicio_id)}`))].join('; ')) || 'Sin asignar a un cargo' : forma(p.forma_pago),
  m: `${fechaCorta(p.dia)}${conNombre ? `, ${forma(p.forma_pago).toLowerCase()}` : ''}`, n: $$$(p.cantidad_recibida), e: p.libre > 0 ? pill('parcial', `${$$$(p.libre)} sin asignar`) : '',
}); };
const ICO_AV = { cobro: 'cobros', promo: 'promociones', gasto: 'gastos', colaborador: 'colaboradores', nota: 'avisos', subrenta: 'subrentas' };
const filaAviso = (x) => { const [acc, v] = x.ref.split(':'); return fila(acc, v, { img: `<span class="cara av${x.nivel}">${ico(ICO_AV[x.tipo])}</span>`, t: esc(x.titulo), s: `${x.nivel === 0 ? 'Era para el' : x.nivel === 2 ? 'Terminó el' : 'Para el'} ${fechaCorta(x.fecha)}${x.texto.nota ? `. ${esc(x.texto.nota)}` : ''}`, n: x.texto.monto ? $$$(x.texto.monto) : '' }); };

// Órbita de cobro: el planeta avanza conforme se cobra el mes
function orbita(p) {
  const r = 84, c = 2 * Math.PI * r, a = 2 * Math.PI * p - Math.PI / 2, x = 110 + r * Math.cos(a), y = 110 + r * Math.sin(a);
  return `<svg class="orbita" viewBox="0 0 220 220" role="img" aria-label="${Math.round(p * 100)}% cobrado">
    <g fill="none" stroke-linecap="round"><path d="M22 74a96 96 0 0 1 72-59M196 152a96 96 0 0 1-58 50" stroke="#5ce1e6" stroke-width="2"/><path d="M40 176a96 96 0 0 0 44 27M178 42a96 96 0 0 1 24 40" stroke="#004aad" stroke-width="1.500"/>
    <circle cx="110" cy="110" r="${r}" stroke="#e4e2fb" stroke-width="9"/>${p > 0 ? `<circle cx="110" cy="110" r="${r}" stroke="#4b3cf0" stroke-width="9" stroke-dasharray="${c * p} ${c}" transform="rotate(-90 110 110)"/>` : ''}</g>
    <circle cx="94" cy="15" r="4" fill="#0097b2"/><circle cx="196" cy="152" r="4" fill="#5ce1e6"/><circle cx="40" cy="176" r="3.500" fill="#0097b2"/>
    <g transform="translate(${x} ${y}) rotate(-18)"><circle r="13" fill="#ffbd59" stroke="#fff" stroke-width="3"/><path d="M-10-3H10M-9 4H9" stroke="#fff4de" stroke-width="2.500"/><ellipse rx="20" ry="5" fill="none" stroke="#e08a1e" stroke-width="2" stroke-dasharray="58 26" stroke-dashoffset="-1"/></g>
    <text x="110" y="114" text-anchor="middle" class="pct">${Math.round(p * 100)}%</text><text x="110" y="134" text-anchor="middle" class="pt">cobrado</text></svg>`;
}

function barras(hasta, n) {
  const M = Array.from({ length: n }, (_, i) => sumaMes(hasta, i - n + 1)).map((ym) => ({ ym, ...resumen(S.X, `${ym}-01`, finMes(ym)) }));
  const top = Math.max(...M.flatMap((m) => [m.total, m.salidas]), 1), e = 10 ** Math.floor(Math.log10(top)), tope = [1, 2, 4, 5, 10].map((k) => k * e).find((k) => k >= top);
  const eje = (v) => (v && tope >= 10000 ? `$${r2(v / 1000)}K` : $$$(v));
  return `<div class="ley"><span><i class="k1"></i>Ingresos</span><span><i class="k2"></i>Gastos</span></div>
  <div class="graf"><div class="ejes">${[1, 0.5, 0].map((k) => `<span style="bottom:${k * 100}%">${eje(tope * k)}</span>`).join('')}</div><div class="cols">${M.map((m) => `<div class="col" tabindex="0" aria-label="${Mayus(mesLargo(m.ym))}: ingresos ${$$$(m.total)}, gastos ${$$$(m.salidas)}, ganancia ${$$$(m.ganancia)}"><i class="k1" style="height:${100 * m.total / tope}%"></i><i class="k2" style="height:${100 * m.salidas / tope}%"></i><b>${mesCorto(m.ym)}</b><div class="tip"><strong>${Mayus(mesLargo(m.ym))}</strong><p><span>Ingresos</span>${$$$(m.total)}</p><p><span>Gastos</span>${$$$(m.salidas)}</p><p><span>Ganancia</span>${$$$(m.ganancia)}</p></div></div>`).join('')}</div></div>`;
}
const ledger = (R) => `<div class="cuenta libro"><p><span>Ingresos cobrados</span><b>${$$$(R.total)}</b></p><p><span>Gastos</span><b>−${$$$(R.pagadoGastos)}</b></p><p><span>Pagos a colaboradores</span><b>−${$$$(R.colaboradores)}</b></p>${R.comisiones ? `<p><span>Comisiones de tarjeta</span><b>−${$$$(R.comisiones)}</b></p>` : ''}<p class="tot${R.ganancia < 0 ? ' neg' : ''}"><span>Ganancia</span><b>${$$$(R.ganancia)}</b></p></div>${R.porPagar ? `<p class="nota">Faltan ${$$$(R.porPagar)} por pagar. Con eso, la ganancia quedaría en ${$$$(r2(R.ganancia - R.porPagar))}.</p>` : ''}`;

/* ---------- Inicio ---------- */
export function inicio() {
  const X = S.X, hoyM = mesDe(X.hoy), ym = F.mes, actual = ym === hoyM, R = resumen(X, `${ym}-01`, finMes(ym));
  const deben = X.cargos.filter((c) => c.saldo > 0 && (actual ? c.ym <= ym || c.fecha_limite <= finMes(ym) : c.ym === ym));
  const quienes = new Set(deben.map((c) => c.alumno_id)).size, venc = deben.filter((c) => c.est === 'vencido'), antes = suma(deben.filter((c) => c.ym < ym), 'saldo');
  const plan = planMes(X, ym), falta = [plan.cargos.length && cuantos(plan.cargos.length, 'mensualidad', 'mensualidades'), plan.gastos.length && cuantos(plan.gastos.length, 'gasto fijo', 'gastos fijos')].filter(Boolean).join(' y ');
  const A = actual ? avisos(X).filter((a) => a.tipo !== 'cobro') : [];
  const frase = quienes ? `${actual ? 'Hoy tienes' : `En ${mesSolo(ym)} quedaron`} <b>${cuantos(quienes, 'alumno pendiente', 'alumnos pendientes')}</b> de pago por un total de <b>${$$$(suma(deben, 'saldo'))}</b>.` : R.esperado ? `Todos los alumnos están al corriente${actual ? '' : ` en ${mesSolo(ym)}`}.` : `No hay cargos en ${mesSolo(ym)}.`;
  if (!S.D.alumnos.length) return `${cab('Te damos la bienvenida', 'Empieza por revisar los precios e inscribir a tu primer alumno.', nuevo('nuevoAlumno', 'Nuevo alumno'))}${tarjeta('Primeros pasos', `<div class="lista">${fila('ir', 'servicios', { t: '1. Revisa servicios y precios', s: 'Son los que se usan al inscribir' })}${fila('ir', 'colaboradores', { t: '2. Agrega a los maestros', s: 'Para asignarlos a cada clase' })}${fila('nuevoAlumno', '', { t: '3. Inscribe a los alumnos', s: 'Cada uno con su clase y su precio' })}${fila('gasto', '', { t: '4. Registra los gastos fijos', s: 'Marca "Se repite cada mes" y se crean solos' })}</div>`)}`;
  return `${cab('Inicio', actual ? Mayus(fechaDia(X.hoy)) : 'Información histórica', `${selMes()}${nuevo('cobrar', 'Registrar pago')}`)}
  ${falta && (actual || ym === sumaMes(hoyM, 1)) ? `<div class="banda"><p><b>Falta preparar ${mesLargo(ym)}.</b> Hay ${falta} por crear.</p><button class="b" data-do="preparar" data-v="${ym}">Revisar y crear</button></div>` : ''}
  <div class="hero"><section class="tj cobro">${orbita(R.esperado ? Math.min(1, (R.esperado - R.pendiente) / R.esperado) : 0)}<div><p class="frase">${frase}</p>
    <dl><div><dt>Toca cobrar en ${mesSolo(ym)}</dt><dd>${$$$(R.esperado)}</dd></div><div><dt>Falta de este mes</dt><dd>${$$$(R.pendiente)}</dd></div>${antes ? `<div><dt>Falta de meses anteriores</dt><dd>${$$$(antes)}</dd></div>` : ''}<div><dt>Vencido</dt><dd class="${venc.length ? 'mal' : ''}">${$$$(suma(venc, 'saldo'))}</dd></div><div><dt>Alumnos activos</dt><dd>${activosAl(X, actual ? X.hoy : finMes(ym)).length}</dd></div></dl></div></section>
  ${tarjeta(`Resultado de ${mesSolo(ym)}`, ledger(R))}</div>
  <div class="dos">${tarjeta('Por cobrar', deben.length ? `<div class="lista">${deben.slice(0, 7).map((c) => filaCargo(c)).join('')}</div>` : vacio('Nada pendiente', 'Los cargos sin pagar aparecen aquí, primero los vencidos.'), deben.length ? `<a href="#/cobros">Ver todos (${deben.length})</a>` : '')}
  <div>${actual ? tarjeta('Avisos', A.length ? `<div class="lista">${A.slice(0, 5).map(filaAviso).join('')}</div>` : vacio('Sin avisos', 'Aquí aparecen gastos, promociones y recordatorios próximos.'), '<a href="#/avisos">Ver todos</a>') : ''}
  ${tarjeta('Últimos 6 meses', barras(ym, 6), '<a href="#/reportes">Reportes</a>')}</div></div>`;
}

/* ---------- Alumnos ---------- */
export function alumnos() {
  const f = F.alumnos, q = normaliza(f.q), X = S.X;
  let L = S.D.alumnos.filter((a) => (f.estado === 'debe' ? X.deuda.has(a.id) : !f.estado || a.estado === f.estado) && normaliza(`${a.nombre_completo} ${a.nombre_tutor} ${a.telefono_tutor} ${a.telefono_alternativo} ${codigo(a.codigo_alumno)}`).includes(q)
    && (!f.servicio || (X.clases.get(a.id) || []).some((i) => i.servicio_id === f.servicio && i.estado !== 'terminada')));
  L.sort((a, b) => (f.orden === 'deuda' ? (X.deuda.get(b.id) || 0) - (X.deuda.get(a.id) || 0) : f.orden === 'nuevo' ? b.fecha_ingreso.localeCompare(a.fecha_ingreso) : 0) || a.nombre_completo.localeCompare(b.nombre_completo, 'es'));
  return `${cab('Alumnos', `${cuantos(S.D.alumnos.filter((a) => a.estado === 'activo').length, 'activo', 'activos')}`, nuevo('nuevoAlumno', 'Nuevo alumno'))}
  <div class="filtros">${busca('alumnos', 'Nombre, tutor, teléfono o código')}${filtro('alumnos', 'estado', [['activo', 'Activos'], ['debe', 'Con adeudo'], ['baja', 'Bajas']], 'Todos los estados')}${filtro('alumnos', 'servicio', opServicios(), 'Todos los servicios')}<select data-f="alumnos.orden" id="f-orden" aria-label="Ordenar">${[['nombre', 'Por nombre'], ['deuda', 'Por adeudo'], ['nuevo', 'Más recientes']].map(([v, t]) => `<option value="${v}"${f.orden === v ? ' selected' : ''}>${t}</option>`).join('')}</select></div>
  <div class="tj lista">${L.map((a) => { const C = (X.clases.get(a.id) || []).filter((i) => i.estado !== 'terminada'); return fila('ir', `alumno/${a.id}`, { img: cara(a), t: esc(a.nombre_completo), s: esc(C.map((i) => srv(i.servicio_id)).join(', ') || 'Sin clase'), m: esc([C[0]?.dias_clase, C[0]?.horario].filter(Boolean).join(', ')), n: X.deuda.has(a.id) ? $$$(X.deuda.get(a.id)) : '', e: a.estado === 'baja' ? pill('cancelado', 'Baja') : X.deuda.has(a.id) ? pill(X.cargos.some((c) => c.alumno_id === a.id && c.est === 'vencido') ? 'vencido' : 'pendiente') : pill('pagado', 'Al corriente') }); }).join('')
    || vacio(S.D.alumnos.length ? 'Nadie coincide' : 'Todavía no hay alumnos', S.D.alumnos.length ? 'Prueba con otro nombre o quita filtros.' : 'Inscribe al primero con su clase y su precio.')}</div>`;
}
export function alumno(id) {
  const X = S.X, a = al(id);
  if (!a) return vacio('No encontramos a este alumno', 'Puede que el enlace esté incompleto.', '<a class="b" href="#/alumnos">Ver alumnos</a>');
  const C = [...(X.clases.get(id) || [])].sort((p, q) => (p.estado === 'terminada') - (q.estado === 'terminada')), K = X.cargos.filter((c) => c.alumno_id === id).reverse(), P = X.pagos.filter((p) => p.alumno_id === id);
  const debe = X.deuda.get(id) || 0, favor = suma(P, 'libre'), e = edad(a.fecha_nacimiento, X.hoy), chat = wa(a.telefono_tutor || a.telefono_alternativo, `Hola${a.nombre_tutor ? ` ${a.nombre_tutor}` : ''}, te escribimos de Nova Space.`);
  const dato = (t, v) => (v ? `<div><dt>${t}</dt><dd>${v}</dd></div>` : ''), tel = (t) => (t ? `<a href="tel:${esc(t.replace(/[^\d+]/g, ''))}">${esc(t)}</a>` : '');
  return `<a class="volver" href="#/alumnos">${ico('izq')}Alumnos</a><header class="perfil">${cara(a, 'grande')}<div><h1>${esc(a.nombre_completo)}</h1><p>${codigo(a.codigo_alumno)}${e != null ? `, ${cuantos(e, 'año', 'años')}` : ''} ${a.estado === 'baja' ? pill('cancelado', `Baja${a.fecha_baja ? ` el ${fechaCorta(a.fecha_baja)}` : ''}`) : ''}</p></div>
  <div class="bots">${chat ? `<a class="b" href="${esc(chat)}" target="_blank" rel="noopener">${ico('chat')}WhatsApp</a>` : ''}<button class="b" data-do="editarAlumno" data-v="${id}">${ico('editar')}Editar</button><button class="b p" data-do="cobrar" data-v="${id}">Registrar pago</button></div></header>
  <div class="dos perf"><div>${tarjeta('Estado de cuenta', `<p class="saldo ${debe ? 'mal' : ''}"><b>${$$$(debe)}</b> ${debe ? 'pendiente de pago' : 'pendiente, está al corriente'}</p>${favor ? `<p class="nota">Tiene ${$$$(favor)} de pagos sin asignar a un cargo.</p>` : ''}<div class="lista">${K.map((c) => filaCargo(c, false)).join('') || '<p class="nada">Sin cargos todavía.</p>'}</div>`, `<button class="b chica" data-do="nuevoCargo" data-v="${id}">Agregar cargo</button>`)}
  ${tarjeta('Pagos recibidos', `<div class="lista">${P.map((p) => filaPago(p, false)).join('') || '<p class="nada">Sin pagos todavía.</p>'}</div>`, P.length ? `<span class="nota">${$$$(suma(P, 'cantidad_recibida'))} en total</span>` : '')}</div>
  <div>${tarjeta('Clases', C.map((i) => { const p = X.promo.get(i.promocion_id); return `<article class="clase ${i.estado}"><div><strong>${esc(srv(i.servicio_id))}${i.nivel ? `, ${esc(i.nivel)}` : ''}</strong>${i.estado !== 'activa' ? pill('cancelado', i.estado === 'pausada' ? 'En pausa' : 'Terminada') : ''}<button class="b chica" data-do="editarClase" data-v="${id}|${i.id}" aria-label="Editar clase de ${esc(srv(i.servicio_id))}">Editar</button></div><p>${esc([i.dias_clase, i.horario].filter(Boolean).join(', ') || 'Sin horario')}</p><p>${esc(X.colaborador.get(i.colaborador_id)?.nombre_completo || 'Sin maestro asignado')}</p><p>${esc(X.precio.get(i.precio_servicio_id)?.concepto || 'Precio libre')}, ${$$$(i.precio_acordado)}</p>${p ? `<p class="promo">${esc(p.nombre)}: ${$$$(p.precio_promocional)}, desde el ${fechaCorta(i.promocion_inicio || p.fecha_inicio)}${i.promocion_fin ? ` hasta el ${fechaLarga(i.promocion_fin)}` : ''}</p>` : ''}</article>`; }).join('') || '<p class="nada">Sin clases asignadas.</p>', `<button class="b chica" data-do="editarClase" data-v="${id}|">Agregar clase</button>`)}
  ${tarjeta('Datos', `<dl class="datos">${dato('Tutor', esc(a.nombre_tutor))}${dato('Teléfono', tel(a.telefono_tutor))}${dato('Teléfono alternativo', tel(a.telefono_alternativo))}${dato('Correo', a.correo_electronico ? `<a href="mailto:${esc(a.correo_electronico)}">${esc(a.correo_electronico)}</a>` : '')}${dato('Nacimiento', fechaLarga(a.fecha_nacimiento))}${dato('Ingreso', fechaLarga(a.fecha_ingreso))}${dato('Observaciones', esc(a.observaciones))}</dl>${a.estado === 'activo' ? `<button class="b enlace malo" data-do="darBaja" data-v="${id}">Dar de baja</button>` : `<button class="b" data-do="reactivar" data-v="${id}">Reactivar alumno</button>`}`)}</div></div>`;
}

/* ---------- Cobros ---------- */
export function cobros() {
  const f = F.cobros, X = S.X, q = normaliza(f.q), cargosV = f.ver === 'cargos', nom = (id) => normaliza(`${al(id)?.nombre_completo} ${codigo(al(id)?.codigo_alumno)}`);
  let cuerpo, tot;
  if (cargosV) {
    const L = X.cargos.filter((c) => c.ym === F.mes && (!f.servicio || c.servicio_id === f.servicio) && (!f.est || (f.est === 'debe' ? c.saldo > 0 : c.est === f.est)) && (!f.promo || c.promocion_id === f.promo) && nom(c.alumno_id).includes(q))
      .sort((a, b) => ['vencido', 'parcial', 'pendiente', 'pagado', 'cancelado'].indexOf(a.est) - ['vencido', 'parcial', 'pendiente', 'pagado', 'cancelado'].indexOf(b.est) || al(a.alumno_id).nombre_completo.localeCompare(al(b.alumno_id).nombre_completo, 'es'));
    const V = L.filter((c) => c.est !== 'cancelado');
    tot = `<b>${$$$(suma(V, 'total'))}</b> por cobrar en el mes, <b>${$$$(suma(V, 'saldo'))}</b> pendientes`;
    cuerpo = L.map((c) => filaCargo(c)).join('') || vacio('Sin cargos', 'No hay cargos con estos filtros en este mes.');
  } else {
    const L = X.pagos.filter((p) => { const C = (X.partesPago.get(p.id) || []).map((x) => X.cargo.get(x.cargo_id)); return mesDe(p.dia) === F.mes && (!f.forma || p.forma_pago === f.forma) && (!f.servicio || C.some((c) => c.servicio_id === f.servicio)) && (!f.promo || C.some((c) => c.promocion_id === f.promo)) && normaliza(`${nom(p.alumno_id)} ${p.referencia}`).includes(q); });
    tot = `<b>${$$$(suma(L, 'cantidad_recibida'))}</b> en ${cuantos(L.length, 'pago', 'pagos')}${suma(L, 'comision') ? `, <b>${$$$(suma(L, 'neto_recibido'))}</b> netos después de comisiones` : ''}`;
    cuerpo = L.map((p) => filaPago(p)).join('') || vacio('Sin pagos', 'No se recibieron pagos con estos filtros en este mes.');
  }
  const plan = planMes(X, F.mes).cargos.length, viejos = S.D.inscripciones_cobros.filter((i) => !i.pago_id);
  return `${cab('Cobros', '', `${selMes()}${nuevo('cobrar', 'Registrar pago')}`)}
  ${plan && F.mes <= sumaMes(mesDe(X.hoy), 1) ? `<div class="banda"><p><b>${cuantos(plan, 'mensualidad', 'mensualidades')} sin crear</b> en ${mesLargo(F.mes)}.</p><button class="b" data-do="preparar" data-v="${F.mes}">Revisar y crear</button></div>` : ''}
  <div class="filtros">${seg('cobros', 'ver', [['cargos', 'Por cobrar'], ['pagos', 'Pagos recibidos']])}${busca('cobros', cargosV ? 'Alumno' : 'Alumno o referencia')}${cargosV ? filtro('cobros', 'est', [['debe', 'Con saldo'], ['pendiente', 'Por pagar'], ['parcial', 'Con abono'], ['vencido', 'Vencidos'], ['pagado', 'Pagados'], ['cancelado', 'Cancelados']], 'Todos los estados') : filtro('cobros', 'forma', FORMAS, 'Todas las formas de pago')}${filtro('cobros', 'servicio', opServicios(), 'Todos los servicios')}${S.D.promociones.length ? filtro('cobros', 'promo', S.D.promociones.map((p) => [p.id, p.nombre]), 'Con y sin promoción') : ''}</div>
  <p class="total">${tot}</p><div class="tj lista">${cuerpo}</div>${viejos.length ? `<p class="nota">La versión anterior guardó ${cuantos(viejos.length, 'cobro', 'cobros')} de inscripción sin pago ligado, por ${$$$(suma(viejos, (v) => n0(v.cantidad) + n0(v.libro_cantidad)))}. No se suman aquí; regístralos como pago si corresponde.</p>` : ''}`;
}

/* ---------- Calendario ---------- */
function eventos() { // los pagados se ven el día en que se pagaron; los demás, en su fecha límite
  const E = new Map(), mete = (d, x) => (E.has(d) ? E.get(d).push(x) : E.set(d, [x]));
  for (const c of S.X.cargos) {
    if (c.est === 'cancelado') continue;
    const ab = (S.X.partesCargo.get(c.id) || []).map((x) => dia(S.X.pago.get(x.pago_id).fecha_pago)).sort();
    mete(c.est === 'pagado' && ab.length ? ab.at(-1) : c.fecha_limite, c);
  }
  return E;
}
export function calendario() {
  const f = F.cal, X = S.X; if (!f.dia) f.dia = X.hoy;
  const E = eventos(), lunes = sumaDias(f.dia, -((aFecha(f.dia).getDay() + 6) % 7));
  const paso = f.modo === 'mes' ? null : f.modo === 'semana' ? 7 : 1;
  const ant = paso ? sumaDias(f.dia, -paso) : `${sumaMes(f.dia.slice(0, 7), -1)}-01`, sig = paso ? sumaDias(f.dia, paso) : `${sumaMes(f.dia.slice(0, 7), 1)}-01`;
  const tit = f.modo === 'mes' ? Mayus(mesLargo(f.dia.slice(0, 7))) : f.modo === 'semana' ? `${fechaCorta(lunes)} al ${fechaCorta(sumaDias(lunes, 6))}` : Mayus(fechaDia(f.dia));
  const grupo = (d) => { const L = E.get(d) || []; return `<section class="tj"><div class="tj-t"><h2>${Mayus(fechaDia(d))}</h2>${L.length ? `<span class="nota">${suma(L, 'saldo') ? `${$$$(suma(L, 'saldo'))} por cobrar` : 'Todo pagado'}</span>` : ''}</div><div class="lista">${L.map((c) => filaCargo(c)).join('') || '<p class="nada">Sin cobros este día.</p>'}</div></section>`; };
  let h;
  if (f.modo === 'mes') {
    const ym = f.dia.slice(0, 7), ini = sumaDias(`${ym}-01`, -((aFecha(`${ym}-01`).getDay() + 6) % 7)), semanas = Math.ceil(((aFecha(`${ym}-01`).getDay() + 6) % 7 + Number(finMes(ym).slice(8))) / 7);
    h = `<div class="dos cal"><div class="tj rejilla"><div class="sem">${['L', 'M', 'M', 'J', 'V', 'S', 'D'].map((d) => `<span>${d}</span>`).join('')}</div>${Array.from({ length: semanas * 7 }, (_, i) => sumaDias(ini, i)).map((d) => { const L = E.get(d) || [], n = (e) => L.filter((c) => (e === 'pendiente' ? ['pendiente', 'parcial'].includes(c.est) : c.est === e)).length; return `<button class="dia${d.slice(0, 7) !== ym ? ' fuera' : ''}${d === X.hoy ? ' hoy' : ''}" aria-pressed="${d === f.dia}" data-do="dia" data-v="${d}" aria-label="${fechaDia(d)}, ${cuantos(L.length, 'cobro', 'cobros')}"><b>${Number(d.slice(8))}</b><span class="ptos">${[['vencido', 'vencidos'], ['pendiente', 'por pagar'], ['pagado', 'pagados']].map(([e, t]) => (n(e) ? `<i class="${e}">${n(e)}<em> ${n(e) === 1 && e !== 'pendiente' ? t.slice(0, -1) : t}</em></i>` : '')).join('')}</span></button>`; }).join('')}</div><div>${grupo(f.dia)}</div></div>`;
  } else h = (f.modo === 'dia' ? [f.dia] : Array.from({ length: 7 }, (_, i) => sumaDias(lunes, i))).map(grupo).join('');
  return `${cab('Calendario de cobros', '', `<div class="mes"><button class="redondo" data-do="dia" data-v="${ant}" aria-label="Anterior">${ico('izq')}</button><span>${tit}</span><button class="redondo" data-do="dia" data-v="${sig}" aria-label="Siguiente">${ico('der')}</button></div><button class="b" data-do="dia" data-v="${X.hoy}">Hoy</button>`)}<div class="filtros">${seg('cal', 'modo', [['dia', 'Día'], ['semana', 'Semana'], ['mes', 'Mes']])}</div>${h}`;
}

/* ---------- Gastos, colaboradores e ingresos extra ---------- */
export function gastos() {
  const f = F.gastos, q = normaliza(f.q), L = S.D.gastos.filter((g) => mesDe(fechaGasto(g)) === F.mes && (!f.tipo || g.tipo === f.tipo) && (!f.cat || g.categoria === f.cat) && (!f.forma || g.forma_pago === f.forma) && normaliza(`${g.concepto} ${g.proveedor_persona}`).includes(q)).sort((a, b) => a.pagado - b.pagado || fechaGasto(b).localeCompare(fechaGasto(a)));
  const pag = L.filter((g) => g.pagado), pen = L.filter((g) => !g.pagado), R = resumen(S.X, `${F.mes}-01`, finMes(F.mes));
  const ren = (g) => fila('gasto', g.id, { t: esc(g.concepto), s: esc([g.categoria, g.proveedor_persona].filter(Boolean).join(', ')), m: `${g.tipo === 'fijo' ? 'Fijo' : 'Variable'}, ${fechaCorta(fechaGasto(g))}${g.forma_pago ? `, ${forma(g.forma_pago).toLowerCase()}` : ''}`, n: $$$(g.cantidad), e: g.pagado ? pill('pagado') : '' });
  return `${cab('Gastos', '', `${selMes()}${nuevo('gasto', 'Nuevo gasto')}`)}
  <div class="filtros">${busca('gastos', 'Concepto o proveedor')}${filtro('gastos', 'tipo', [['fijo', 'Fijos'], ['variable', 'Variables']], 'Fijos y variables')}${filtro('gastos', 'cat', [...new Set([...CATEGORIAS, ...S.D.gastos.map((g) => g.categoria)])].map((c) => [c, c]), 'Todas las categorías')}${filtro('gastos', 'forma', FORMAS, 'Todas las formas de pago')}</div>
  <p class="total"><b>${$$$(suma(pag, 'cantidad'))}</b> pagados, <b>${$$$(suma(pen, 'cantidad'))}</b> por pagar. Aparte, <a href="#/colaboradores">${$$$(R.colaboradores)} a colaboradores</a>.</p>
  ${pen.length ? tarjeta('Por pagar', `<div class="lista con">${pen.map((g) => `<div class="par">${ren(g)}<button class="b chica" data-do="pagarGasto" data-v="${g.id}">Pagar</button></div>`).join('')}</div>`) : ''}
  ${tarjeta('Pagados', pag.length ? `<div class="lista">${pag.map(ren).join('')}</div>` : vacio('Sin gastos pagados', 'Los gastos fijos marcados como "Se repite cada mes" se crean solos.'))}`;
}
export function colaboradores() {
  const X = S.X, P = S.D.pagos_colaboradores.filter((p) => p.estado !== 'cancelado' && mesDe(p.fecha_pago || p.periodo_fin || p.created_at) === F.mes && (!F.col.quien || p.colaborador_id === F.col.quien)).sort((a, b) => b.estado.localeCompare(a.estado));
  const C = [...S.D.colaboradores].sort((a, b) => b.activo - a.activo || a.nombre_completo.localeCompare(b.nombre_completo, 'es'));
  return `${cab('Colaboradores', '', `${selMes()}<button class="b" data-do="colaborador" data-v="">Nuevo colaborador</button>${nuevo('pagoColaborador', 'Registrar pago')}`)}
  <div class="dos"><div>${tarjeta('Pagos del mes', P.length ? `<div class="lista">${P.map((p) => fila('pagocol', p.id, { img: cara(X.colaborador.get(p.colaborador_id)), t: esc(X.colaborador.get(p.colaborador_id)?.nombre_completo), s: esc(srv(p.servicio_id) || 'General'), m: p.periodo_inicio && p.periodo_fin ? `Del ${fechaCorta(p.periodo_inicio)} al ${fechaCorta(p.periodo_fin)}` : fechaCorta(p.fecha_pago), n: $$$(p.cantidad), e: pill(p.estado) })).join('')}</div>` : vacio('Sin pagos este mes', 'Lo que registres aquí se descuenta de la ganancia.'), filtro('col', 'quien', C.map((c) => [c.id, c.nombre_completo]), 'Todos'))}<p class="total"><b>${$$$(suma(P.filter((p) => p.estado === 'pagado'), 'cantidad'))}</b> pagados, <b>${$$$(suma(P.filter((p) => p.estado === 'pendiente'), 'cantidad'))}</b> pendientes</p></div>
  ${tarjeta('Equipo', C.length ? `<div class="lista">${C.map((c) => fila('colaborador', c.id, { img: cara(c), t: esc(c.nombre_completo), s: esc(c.servicios_que_realiza || 'Sin descripción'), n: `<small>${cuantos(new Set(S.D.inscripciones.filter((i) => i.colaborador_id === c.id && claseViva(X, i)).map((i) => i.alumno_id)).size, 'alumno', 'alumnos')}</small>`, e: c.activo ? '' : pill('cancelado', 'Inactivo') })).join('')}</div>` : vacio('Agrega a tu equipo', 'Podrás asignarlos a cada clase y registrar sus pagos.'))}</div>`;
}
export function subrentas() {
  const L = S.D.ingresos_externos.filter((i) => mesDe(i.fecha_cobro) === F.mes).sort((a, b) => b.fecha_cobro.localeCompare(a.fecha_cobro)), R = avisos(S.X).filter((a) => a.tipo === 'subrenta' && a.fecha.slice(0, 7) === F.mes);
  return `${cab('Subrentas y otros ingresos', '', `${selMes()}${nuevo('ingreso', 'Nuevo ingreso')}`)}${R.map((a) => `<div class="banda"><p><b>${esc(a.titulo)}.</b> El mes pasado fueron ${$$$(a.texto.monto)}.</p><button class="b" data-do="repite" data-v="${a.ref.split(':')[1]}">Registrar</button></div>`).join('')}
  <p class="total"><b>${$$$(suma(L, 'cantidad'))}</b> en ${mesLargo(F.mes)}</p><div class="tj lista">${L.map((i) => fila('ingreso', i.id, { t: esc(i.concepto), s: esc(i.persona_negocio || rubroExterno(i)), m: `${fechaCorta(i.fecha_cobro)}${i.forma_pago ? `, ${forma(i.forma_pago).toLowerCase()}` : ''}`, n: $$$(i.cantidad) })).join('') || vacio('Sin ingresos extra', 'Registra aquí la subrenta de Yoga y lo que no venga de las clases.')}</div>`;
}

/* ---------- Catálogos ---------- */
export function servicios() {
  const X = S.X, vig = (p) => p.activo && (!p.vigente_hasta || p.vigente_hasta >= X.hoy);
  return `${cab('Servicios y precios', 'Lo que se ofrece al inscribir a un alumno', nuevo('servicio', 'Nuevo servicio'))}<div class="rej">${[...S.D.servicios].sort((a, b) => b.activo - a.activo || a.nombre.localeCompare(b.nombre, 'es')).map((s) => { const P = S.D.precios_servicio.filter((p) => p.servicio_id === s.id), v = P.filter(vig).sort((a, b) => a.precio - b.precio), h = P.filter((p) => !vig(p)).sort((a, b) => (b.vigente_hasta || '').localeCompare(a.vigente_hasta || ''));
    return tarjeta(esc(s.nombre), `${s.activo ? '' : pill('cancelado', 'No se ofrece')}<div class="lista">${v.map((p) => fila('precio', p.id, { t: esc(p.concepto), s: `${PERIODOS.find(([k]) => k === p.periodicidad)?.[1]}${p.clases_incluidas ? `, ${cuantos(p.clases_incluidas, 'clase', 'clases')}` : ''}`, n: $$$(p.precio) })).join('') || '<p class="nada">Sin precios.</p>'}</div>${h.length ? `<details><summary>Precios anteriores</summary>${h.map((p) => `<p class="nota">${esc(p.concepto)}: ${$$$(p.precio)}${p.vigente_hasta ? `, hasta el ${fechaLarga(p.vigente_hasta)}` : ''}</p>`).join('')}</details>` : ''}<button class="b chica" data-do="nuevoPrecio" data-v="${s.id}">Agregar precio</button>`, `<button class="b chica" data-do="servicio" data-v="${s.id}">Editar</button>`); }).join('') || vacio('Sin servicios', 'Agrega el primero para poder inscribir alumnos.')}</div>`;
}
export function promociones() {
  const h = S.X.hoy, G = [['Disponibles', promoDisponible], ['Próximas', (p) => p.activa && p.fecha_inicio > h], ['Terminadas o inactivas', (p) => !p.activa || (p.fecha_cierre && p.fecha_cierre < h)]];
  return `${cab('Promociones', '', nuevo('promocion', 'Nueva promoción'))}${G.map(([t, f]) => { const L = S.D.promociones.filter(f); return L.length ? tarjeta(t, `<div class="lista">${L.map((p) => { const n = S.D.inscripciones.filter((i) => i.promocion_id === p.id && claseViva(S.X, i)).length; return fila('promocion', p.id, { t: esc(p.nombre), s: esc(`${srv(p.servicio_id) || 'Todos los servicios'}, ${cuantos(n, 'alumno', 'alumnos')}`), m: `${fechaCorta(p.fecha_inicio)} ${p.fecha_cierre ? `al ${fechaLarga(p.fecha_cierre)}` : 'en adelante'}`, n: `${p.precio_normal ? `<s>${$$$(p.precio_normal)}</s> ` : ''}${$$$(p.precio_promocional)}`, e: n0(p.porcentaje_descuento) > 0 ? pill('promo', `${n0(p.porcentaje_descuento)}% menos`) : '' }); }).join('')}</div>`) : ''; }).join('') || vacio('Sin promociones', 'Crea una y aplícala al inscribir a un alumno.')}`;
}
export function avisosV() {
  const A = avisos(S.X), H = S.D.recordatorios.filter((r) => !r.resuelto && r.fecha_evento && r.fecha_evento > sumaDias(S.X.hoy, 7)).sort((a, b) => a.fecha_evento.localeCompare(b.fecha_evento));
  const una = (x) => { const [k, v] = x.ref.split(':'), c = x.texto.cargo, url = c && waCobro(c); return `<div class="par">${filaAviso(x)}${k === 'nota' ? `<button class="b chica" data-do="resolver" data-v="${v}">Resuelto</button>` : url ? `<a class="b chica" target="_blank" rel="noopener" href="${esc(url)}">${ico('chat')}Recordar</a>` : ''}</div>`; };
  return `${cab('Avisos', 'Se calculan solos con la información del sistema', nuevo('nota', 'Nuevo recordatorio'))}${[['Atrasados', 0], ['Próximos', 1], ['Para tu información', 2]].map(([t, n]) => { const L = A.filter((a) => a.nivel === n); return L.length ? tarjeta(t, `<div class="lista con">${L.map(una).join('')}</div>`, `<span class="nota">${L.length}</span>`) : ''; }).join('') || (H.length ? '' : vacio('Todo en orden', 'Aquí aparecen cobros, gastos, pagos a colaboradores y promociones por vencer.'))}
  ${H.length ? tarjeta('Más adelante', `<div class="lista">${H.map((r) => fila('nota', r.id, { t: esc(r.titulo), s: esc(r.mensaje || ''), n: `<small>${fechaCorta(r.fecha_evento)}</small>` })).join('')}</div>`) : ''}`;
}

/* ---------- Reportes ---------- */
const ORDEN_G = ['Renta', 'Servicios', 'Mantenimiento', 'Materiales', 'Publicidad', 'Pagos a colaboradores'];
export function datosReporte() {
  const t = F.rep.tipo, X = S.X, { de, a } = rango(t, F.mes), R = resumen(X, de, a), corte = a > X.hoy ? X.hoy : a;
  const nombre = t === 'mes' ? Mayus(mesLargo(F.mes)) : t === 'anio' ? F.mes.slice(0, 4) : `${Mayus(mesSolo(de.slice(0, 7)))} a ${mesLargo(a.slice(0, 7))}`;
  const clases = S.D.inscripciones.filter((i) => claseViva(X, i));
  const cuenta = (k, L = clases) => { const m = new Map(); for (const i of L) { const x = k(i); if (!m.has(x)) m.set(x, new Set()); m.get(x).add(i.alumno_id); } return [...m].map(([n, s]) => [n, s.size]).sort((p, q) => q[1] - p[1]); };
  return { nombre, de, a, R, ingresos: Object.entries(R.ingresos).sort((p, q) => q[1] - p[1]), gastos: Object.entries(R.gastos).sort((p, q) => (ORDEN_G.indexOf(p[0]) + 1 || 99) - (ORDEN_G.indexOf(q[0]) + 1 || 99)),
    activos: activosAl(X, corte).length, nuevos: S.D.alumnos.filter((x) => x.fecha_ingreso >= de && x.fecha_ingreso <= a), bajas: S.D.alumnos.filter((x) => x.fecha_baja && x.fecha_baja >= de && x.fecha_baja <= a),
    deudores: [...X.deuda].map(([id, d]) => [al(id), d]).sort((p, q) => q[1] - p[1]), servicio: cuenta((i) => srv(i.servicio_id)), horario: cuenta((i) => [i.dias_clase, i.horario].filter(Boolean).join(', ') || 'Sin horario'), precio: cuenta((i) => $$$(i.precio_acordado)) };
}
export function reportes() {
  const d = datosReporte(), t = F.rep.tipo, paso = { mes: 1, trimestre: 3, anio: 12 }[t];
  const tabla = (L, tot, v = $$$) => `<table><tbody>${L.map(([k, n]) => `<tr><td>${esc(k)}</td><td>${v(n)}</td></tr>`).join('') || '<tr><td class="nada">Sin movimientos</td></tr>'}</tbody>${tot != null ? `<tfoot><tr><td>Total</td><td>${v(tot)}</td></tr></tfoot>` : ''}</table>`, num = (n) => n;
  const quienes = (L) => (L.length ? `<p class="nota">${L.map((a) => `<a href="#/alumno/${a.id}">${esc(a.nombre_completo)}</a>`).join(', ')}</p>` : '');
  return `${cab('Reportes', '', `${selMes(paso, d.nombre)}<button class="b" data-do="csv">${ico('bajar')}Descargar para Excel</button><button class="b" data-do="imprimir">${ico('imprimir')}Imprimir</button>`)}<div class="filtros">${seg('rep', 'tipo', [['mes', 'Mes'], ['trimestre', 'Trimestre'], ['anio', 'Año']])}</div>
  <h2 class="solo-imp">Nova Space: ${d.nombre}</h2>
  <div class="rej tres">${tarjeta('Ingresos', tabla(d.ingresos, d.R.total))}${tarjeta('Gastos', tabla(d.gastos, d.R.salidas))}${tarjeta('Resultado', `${ledger(d.R)}<p class="nota">Pendiente de cobrar del periodo: <b>${$$$(d.R.pendiente)}</b></p>`)}</div>
  ${tarjeta('Ingresos y gastos, últimos 12 meses', barras(rango(t, F.mes).a.slice(0, 7), 12), '', 'ancha')}
  <h2 class="sec">Alumnos</h2><div class="rej tres">${tarjeta('Movimiento', `${tabla([['Alumnos activos', d.activos], ['Nuevos', d.nuevos.length], ['Bajas', d.bajas.length]], null, num)}${d.nuevos.length ? `<h3>Nuevos</h3>${quienes(d.nuevos)}` : ''}${d.bajas.length ? `<h3>Bajas</h3>${quienes(d.bajas)}` : ''}`)}${tarjeta('Por servicio, hoy', tabla(d.servicio, null, num))}${tarjeta('Por horario, hoy', tabla(d.horario, null, num))}${tarjeta('Por precio que pagan, hoy', tabla(d.precio, null, num))}
  ${tarjeta('Con adeudo, hoy', `<table><tbody>${d.deudores.map(([a, n]) => `<tr><td><a href="#/alumno/${a.id}">${esc(a.nombre_completo)}</a></td><td>${$$$(n)}</td></tr>`).join('') || '<tr><td class="nada">Nadie debe</td></tr>'}</tbody>${d.deudores.length ? `<tfoot><tr><td>Total</td><td>${$$$(r2(d.deudores.reduce((s, x) => s + x[1], 0)))}</td></tr></tfoot>` : ''}</table>`)}</div>`;
}

/* ---------- Búsqueda general ---------- */
export function resultados(texto) {
  const q = normaliza(texto), X = S.X; if (q.length < 2) return '<p class="nada">Escribe un nombre, teléfono, servicio, pago o gasto.</p>';
  const num = q.replace(/\D/g, ''), va = (...v) => normaliza(v.join(' ')).includes(q), tel = (...v) => num.length >= 4 && v.some((t) => String(t || '').replace(/\D/g, '').includes(num));
  const A = S.D.alumnos.filter((a) => va(a.nombre_completo, a.nombre_tutor, a.correo_electronico, codigo(a.codigo_alumno)) || tel(a.telefono_tutor, a.telefono_alternativo));
  const nombreA = new Set(A.map((a) => a.id)), G = [
    ['Alumnos', A, (a) => fila('ir', `alumno/${a.id}`, { img: cara(a), t: esc(a.nombre_completo), s: esc(a.nombre_tutor || codigo(a.codigo_alumno)), n: X.deuda.has(a.id) ? `Debe ${$$$(X.deuda.get(a.id))}` : '' })],
    ['Pagos', X.pagos.filter((p) => nombreA.has(p.alumno_id) || va(p.referencia, p.observaciones) || (num && num === q && String(n0(p.cantidad_recibida)) === num)), (p) => filaPago(p)],
    ['Servicios', S.D.servicios.filter((s) => va(s.nombre)), (s) => fila('verServicio', s.id, { t: esc(s.nombre), s: 'Ver sus alumnos' })],
    ['Colaboradores', S.D.colaboradores.filter((c) => va(c.nombre_completo, c.servicios_que_realiza) || tel(c.telefono)), (c) => fila('colaborador', c.id, { img: cara(c), t: esc(c.nombre_completo), s: esc(c.servicios_que_realiza || '') })],
    ['Gastos', S.D.gastos.filter((g) => va(g.concepto, g.categoria, g.proveedor_persona)).sort((a, b) => b.fecha.localeCompare(a.fecha)), (g) => fila('gasto', g.id, { t: esc(g.concepto), s: `${esc(g.categoria)}, ${fechaLarga(g.fecha)}`, n: $$$(g.cantidad) })],
  ];
  return G.filter(([, L]) => L.length).map(([t, L, f]) => `<h3 class="grupo">${t}</h3><div class="lista">${L.slice(0, 12).map(f).join('')}</div>${L.length > 12 ? `<p class="nota">Y ${L.length - 12} más.</p>` : ''}`).join('') || '<p class="nada">No encontramos nada con ese texto.</p>';
}
