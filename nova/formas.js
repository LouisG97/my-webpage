// Todo lo que captura o cambia información.
import { S, hoy, cargar, refrescar, insertar, actualizar, borrar, guardar, insertarCargos } from './datos.js';
import { REGLAS, r2, n0, calculaCargo, reparte, cargoMensual, claseViva, esMensual, esMensualidad, planMes, planAutomatico, rubroCargo, mesDe, diasEntre, sumaDias, sumaMes, finMes, diaDelMes, normaliza, dia, edad } from './logica.js';
import { $, $$, esc, $$$, cuantos, fechaCorta, fechaLarga, mesLargo, mesSolo, Mayus, codigo, forma, ico, pill, cara, toast, wa, dialogo, confirmar, campo, leer, formulario, muestra, fotoChica } from './ui.js';

const ahora = () => S.X.hoy;
const instante = (f) => new Date(`${f}T12:00:00`).toISOString();
const activos = (t, k = 'activo') => S.D[t].filter((x) => x[k]);
const orden = (k) => (a, b) => a[k].localeCompare(b[k], 'es');
export const opServicios = () => activos('servicios').sort(orden('nombre')).map((s) => [s.id, s.nombre]);
const opColab = () => activos('colaboradores').sort(orden('nombre_completo')).map((c) => [c.id, c.nombre_completo]);
const con = (campos, v = {}) => campos.map((c) => ({ ...c, v: v[c.n] ?? c.v }));
const usados = (t, k) => [...new Set(S.D[t].map((x) => x[k]).filter(Boolean))].sort();
const precioVigente = (p) => p.activo && (!p.vigente_hasta || p.vigente_hasta >= ahora());
export const promoDisponible = (p) => p.activa && p.fecha_inicio <= ahora() && (!p.fecha_cierre || p.fecha_cierre >= ahora());
export const concepto = (c) => `${c.concepto}${esMensualidad(c) ? ` de ${mesSolo(c.ym)}` : ''}`;
const tutorTel = (a) => a?.telefono_tutor || a?.telefono_alternativo;

/* ---------- Mensajes de WhatsApp ---------- */
export function waCobro(c) {
  const a = S.X.alumno.get(c.alumno_id), s = S.X.servicio.get(c.servicio_id)?.nombre;
  const extra = c.est === 'vencido' && c.recargoReal ? ` Incluye ${$$$(c.recargoReal)} de recargo por atraso.` : '';
  return wa(tutorTel(a), `Hola${a?.nombre_tutor ? ` ${a.nombre_tutor}` : ''}, te escribimos de Nova Space. ${c.est === 'vencido' ? 'Está pendiente' : 'Te recordamos'} el pago de ${a?.nombre_completo}: ${concepto(c)} (${s}), ${$$$(c.saldo)}. La fecha límite ${c.est === 'vencido' ? 'fue' : 'es'} el ${fechaCorta(c.fecha_limite)}.${extra} ¡Gracias!`);
}
function waRecibo(p) {
  const a = S.X.alumno.get(p.alumno_id);
  const de = (S.X.partesPago.get(p.id) || []).map((x) => { const c = S.X.cargo.get(x.cargo_id); return `- ${concepto(c)} (${S.X.servicio.get(c.servicio_id)?.nombre}): ${$$$(x.cantidad_aplicada)}`; });
  const debe = S.X.deuda.get(p.alumno_id) || 0;
  return wa(tutorTel(a), [`Nova Space: recibimos tu pago de ${$$$(p.cantidad_recibida)} el ${fechaLarga(p.dia)} (${forma(p.forma_pago).toLowerCase()}).`, `Alumno: ${a?.nombre_completo}`, ...de, debe ? `Saldo pendiente: ${$$$(debe)}` : 'No tienes saldo pendiente.', '¡Gracias!'].join('\n'));
}
const botonWa = (url, t) => (url ? `<a class="b" href="${esc(url)}" target="_blank" rel="noopener">${ico('chat')}${t}</a>` : '');

/* ---------- Registrar pago ---------- */
export function elegirAlumno(titulo, luego) {
  const d = dialogo(titulo, `<div class="busca">${ico('buscar')}<input type="search" placeholder="Nombre, tutor o código" aria-label="Buscar alumno" autofocus></div><div class="opciones"></div>`);
  const pinta = () => {
    const q = normaliza($('input', d).value);
    const L = S.D.alumnos.filter((a) => (a.estado === 'activo' || S.X.deuda.has(a.id)) && normaliza(`${a.nombre_completo} ${a.nombre_tutor} ${codigo(a.codigo_alumno)}`).includes(q))
      .sort((a, b) => (S.X.deuda.has(b.id) - S.X.deuda.has(a.id)) || orden('nombre_completo')(a, b)).slice(0, 40);
    $('.opciones', d).innerHTML = L.map((a) => `<button type="button" class="fila" data-id="${a.id}">${cara(a)}<span class="q"><strong>${esc(a.nombre_completo)}</strong><small>${esc(a.nombre_tutor || codigo(a.codigo_alumno))}</small></span><span class="n">${S.X.deuda.has(a.id) ? `Debe ${$$$(S.X.deuda.get(a.id))}` : '<small>Al corriente</small>'}</span></button>`).join('')
      || `<p class="nada">${S.D.alumnos.length ? 'No hay alumnos con ese nombre.' : 'Todavía no hay alumnos registrados.'}</p>`;
  };
  $('input', d).addEventListener('input', pinta);
  d.addEventListener('click', (e) => { const b = e.target.closest('[data-id]'); if (b) { d.close(); luego(b.dataset.id); } });
  pinta();
}

export function cobrar(alumnoId, cargoId) {
  if (!alumnoId) return elegirAlumno('¿Quién paga?', cobrar);
  const a = S.X.alumno.get(alumnoId);
  const base = S.X.cargos.filter((c) => c.alumno_id === alumnoId && c.saldo > 0);
  let tocado = false;
  const alDia = (f) => base.map((c) => calculaCargo(c, c.pagado, f)); // pagar a tiempo quita el recargo aunque se registre después
  const lista = (f) => alDia(f).map((c) => `<label class="cargo"><input type="checkbox" name="cargo" value="${c.id}"><span class="q"><strong>${esc(concepto(c))}</strong><small>${esc(S.X.servicio.get(c.servicio_id)?.nombre)}${c.recargoReal ? `, incluye ${$$$(c.recargoReal)} de recargo` : ''}${c.pagado ? `, ya abonó ${$$$(c.pagado)}` : ''}</small></span><span class="n">${$$$(c.saldo)}</span></label>`).join('');
  const campos = [
    { n: 'lista', t: 'html', v: base.length ? `<div class="cargos">${lista(ahora())}</div>` : '<p class="nota">No tiene cargos pendientes. Lo que registres queda como saldo a favor y lo puedes aplicar después.</p>' },
    { n: 'cantidad', l: 'Cantidad recibida', t: 'dinero', r: 1, min: 0.01 }, { n: 'fecha', l: 'Fecha de pago', t: 'date', r: 1, v: ahora(), at: `max="${ahora()}"` },
    { n: 'forma_pago', l: 'Forma de pago', t: 'forma', r: 1, w: 1, v: 'efectivo' },
    { n: 'cuenta', t: 'html', v: '' },
    { n: 'referencia', l: 'Referencia', a: 'Folio de la transferencia o del voucher' }, { n: 'observaciones', l: 'Observaciones' },
  ];
  const elegidos = (form, f) => { const ids = new Set($$('[name=cargo]:checked', form).map((x) => x.value)); return alDia(f).filter((c) => ids.has(c.id)); };
  formulario({
    titulo: 'Registrar pago', intro: `${cara(a)}<strong>${esc(a.nombre_completo)}</strong>`, campos, boton: 'Registrar pago',
    alCambiar(form, e, v) {
      const f = v.fecha || ahora();
      if (!e) { const abiertos = $$('[name=cargo]', form); abiertos.forEach((x) => { x.checked = cargoId ? x.value === cargoId : true; }); }
      if (e?.target.name === 'cantidad') tocado = true;
      if (e?.target.name === 'cargo') tocado = false;
      if (e?.target.name === 'fecha' && base.length) {
        const ids = new Set($$('[name=cargo]:checked', form).map((x) => x.value));
        $('.cargos', form).innerHTML = lista(f);
        $$('[name=cargo]', form).forEach((x) => { x.checked = ids.has(x.value); });
      }
      const sel = elegidos(form, f), suma = r2(sel.reduce((s, c) => s + c.saldo, 0)), inp = form.elements.cantidad;
      if (!tocado) inp.value = suma || '';
      const q = n0(inp.value), { sobra } = reparte(q, sel), com = v.forma_pago === 'tarjeta' ? r2(q * REGLAS.comision / 100) : 0;
      const falta = r2(suma - (q - sobra));
      $('#c-cuenta', form).innerHTML = [
        com ? `<p><span>Comisión de tarjeta (${REGLAS.comision}%)</span><b>−${$$$(com)}</b></p><p><span>Te queda</span><b>${$$$(r2(q - com))}</b></p>` : '',
        q && falta > 0 ? `<p><span>Quedará pendiente</span><b>${$$$(falta)}</b></p>` : '',
        q && sobra > 0 ? `<p><span>Quedará a favor del alumno</span><b>${$$$(sobra)}</b></p>` : '',
      ].join('');
    },
    async guardar(v, form) {
      const sel = elegidos(form, v.fecha), { partes } = reparte(v.cantidad, sel);
      for (const { cargo: c } of partes) if (c.recargoReal !== n0(c.recargo)) await actualizar('cargos', c.id, { recargo: c.recargoReal });
      const [pago] = await insertar('pagos', { alumno_id: alumnoId, fecha_pago: instante(v.fecha), cantidad_recibida: v.cantidad, forma_pago: v.forma_pago, comision_porcentaje: v.forma_pago === 'tarjeta' ? REGLAS.comision : 0, referencia: v.referencia, observaciones: v.observaciones });
      try { await aplica(pago.id, partes); } catch (e) { await borrar('pagos', pago.id).catch(() => {}); throw e; }
      await refrescar('cargos', 'pagos', 'aplicaciones_pago');
      const p = S.X.pagos.find((x) => x.id === pago.id), debe = S.X.deuda.get(alumnoId) || 0;
      const d = dialogo('Pago registrado', `<div class="hecho">${ico('listo')}<strong>${$$$(v.cantidad)}</strong><p>${esc(a.nombre_completo)} ${debe ? `todavía debe ${$$$(debe)}.` : 'está al corriente.'}</p></div><div class="pie">${botonWa(waRecibo(p), 'Enviar recibo')}<button type="button" class="b p" data-cerrar>Listo</button></div>`, { ancho: 'chico' });
      $('.pie .p', d).focus();
    },
  });
}
async function aplica(pagoId, partes) {
  if (!partes.length) return;
  await insertar('aplicaciones_pago', partes.map((x) => ({ pago_id: pagoId, cargo_id: x.cargo.id, cantidad_aplicada: x.cantidad })));
  // El saldo siempre se calcula; "estado" se guarda para que la tabla también se entienda sola
  await Promise.all(partes.map((x) => actualizar('cargos', x.cargo.id, { estado: x.cantidad >= x.cargo.saldo ? 'pagado' : 'parcial' }).catch(() => {})));
}

/* ---------- Detalles ---------- */
const cuenta = (filas) => `<div class="cuenta">${filas.filter(Boolean).map(([a, b, k]) => `<p class="${k || ''}"><span>${a}</span><b>${b}</b></p>`).join('')}</div>`;
export function verCargo(id) {
  const c = S.X.cargo.get(id); if (!c) return;
  const a = S.X.alumno.get(c.alumno_id), promo = S.X.promo.get(c.promocion_id), abonos = S.X.partesCargo.get(id) || [];
  const url = c.saldo ? waCobro(c) : '';
  const d = dialogo(Mayus(concepto(c)), `<div class="intro">${cara(a)}<a href="#/alumno/${a.id}" data-cerrar><strong>${esc(a.nombre_completo)}</strong></a>${pill(c.est)}</div>
    ${cuenta([[esc(S.X.servicio.get(c.servicio_id)?.nombre), $$$(c.subtotal)], n0(c.descuento) && [`Descuento${promo ? `: ${esc(promo.nombre)}` : ''}`, `−${$$$(c.descuento)}`], c.recargoReal && ['Recargo por atraso', $$$(c.recargoReal)],
      ...abonos.map((x) => { const p = S.X.pago.get(x.pago_id); return [`Pagó el ${fechaCorta(p.fecha_pago)} (${forma(p.forma_pago).toLowerCase()})`, `−${$$$(x.cantidad_aplicada)}`]; }), ['Pendiente', $$$(c.saldo), 'tot']])}
    <p class="nota">Fecha límite: ${fechaLarga(c.fecha_limite)}.${c.observaciones ? ` ${esc(c.observaciones)}` : ''}</p>
    ${tutorTel(a) || !c.saldo ? '' : '<p class="nota">Para mandar el recordatorio por WhatsApp, agrega el teléfono del tutor en el perfil.</p>'}
    <div class="acciones">${c.est === 'cancelado' ? '' : `<button class="b" data-x="editar">${ico('editar')}Editar</button>`}${c.recargoReal && c.saldo ? '<button class="b" data-x="condonar">Quitar recargo</button>' : ''}${!c.pagado && c.saldo ? '<button class="b" data-x="cancelar">Cancelar cargo</button>' : ''}${botonWa(url, 'Recordar por WhatsApp')}</div>
    ${c.saldo ? `<div class="pie"><button class="b p" data-x="cobrar">Cobrar ${$$$(c.saldo)}</button></div>` : ''}`);
  d.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
    d.close();
    if (x === 'cobrar') cobrar(c.alumno_id, id);
    if (x === 'editar') editarCargo(c.alumno_id, c);
    if (x === 'condonar' && await confirmar('Quitar recargo', `Se quitan los ${$$$(c.recargoReal)} de atraso a ${esc(a.nombre_completo)} en este cargo.`, 'Quitar recargo', false))
      intenta(async () => { await actualizar('cargos', id, { recargo: 0, observaciones: [c.observaciones, `Recargo condonado el ${fechaLarga(ahora())}.`].filter(Boolean).join(' ') }); await refrescar('cargos'); toast('Recargo quitado'); });
    if (x === 'cancelar' && await confirmar('Cancelar cargo', `${esc(a.nombre_completo)} dejará de deber ${$$$(c.saldo)}. El cargo se conserva en el historial como cancelado.`, 'Cancelar cargo'))
      intenta(async () => { await actualizar('cargos', id, { estado: 'cancelado' }); await refrescar('cargos'); toast('Cargo cancelado'); });
  });
}
export const intenta = async (f) => { try { await f(); } catch (e) { toast(e.message, true); } };

export function editarCargo(alumnoId, c) {
  const clases = (S.X.clases.get(alumnoId) || []);
  const tarifas = S.D.precios_servicio.filter(precioVigente).map((p) => [p.id, `${S.X.servicio.get(p.servicio_id)?.nombre}: ${p.concepto} (${$$$(p.precio)})`]).sort((a, b) => a[1].localeCompare(b[1], 'es'));
  const campos = con([
    ...(c ? [] : [{ n: 'tarifa', l: 'Tomar de la lista de precios', t: 'lista', o: tarifas, w: 1, nada: 'Escribir a mano' }]),
    { n: 'servicio_id', l: 'Servicio', t: 'lista', o: opServicios(), r: 1, v: clases[0]?.servicio_id }, { n: 'concepto', l: 'Concepto', r: 1, sug: ['Mensualidad', 'Inscripción', 'Libro', 'Sesión individual', 'Clase suelta', 'Material'], a: 'Solo las mensualidades generan recargo por atraso' },
    { n: 'mes', l: 'Mes al que corresponde', t: 'month', r: 1, v: ahora().slice(0, 7) }, { n: 'fecha_limite', l: 'Fecha límite', t: 'date', r: 1, v: ahora() },
    { n: 'subtotal', l: 'Precio', t: 'dinero', r: 1 }, { n: 'descuento', l: 'Descuento', t: 'dinero', v: 0 },
    { n: 'observaciones', l: 'Observaciones', t: 'area', w: 1 },
  ], c ? { ...c, mes: c.ym } : {});
  formulario({
    titulo: c ? 'Editar cargo' : 'Nuevo cargo', campos,
    alCambiar(form, e) {
      if (e?.target.name !== 'tarifa') return;
      const p = S.X.precio.get(e.target.value); if (!p) return;
      form.elements.servicio_id.value = p.servicio_id; form.elements.subtotal.value = p.precio;
      form.elements.concepto.value = p.periodicidad === 'mensual' ? 'Mensualidad' : p.concepto;
    },
    async guardar(v) {
      const { mes, tarifa, ...x } = v;
      x.periodo = `${mes}-01`; x.descuento = n0(x.descuento);
      if (x.descuento > x.subtotal) throw new Error('El descuento no puede ser mayor que el precio.');
      if (!c) { x.alumno_id = alumnoId; x.inscripcion_id = clases.find((i) => i.servicio_id === x.servicio_id && claseViva(S.X, i))?.id ?? null; }
      await guardar('cargos', c?.id, x); await refrescar('cargos'); toast('Cargo guardado');
    },
  });
}

export function verPago(id) {
  const p = S.X.pagos.find((x) => x.id === id); if (!p) return;
  const a = S.X.alumno.get(p.alumno_id), partes = S.X.partesPago.get(id) || [];
  const debe = p.libre > 0 ? S.X.cargos.filter((c) => c.alumno_id === p.alumno_id && c.saldo > 0) : [];
  const d = dialogo(`Pago de ${$$$(p.cantidad_recibida)}`, `<div class="intro">${cara(a)}<strong>${esc(a?.nombre_completo || 'Sin alumno')}</strong></div>
    ${cuenta([...partes.map((x) => { const c = S.X.cargo.get(x.cargo_id); return [esc(`${concepto(c)}, ${S.X.servicio.get(c.servicio_id)?.nombre}`), $$$(x.cantidad_aplicada)]; }), p.libre > 0 && ['Sin asignar a un cargo', $$$(p.libre)], n0(p.comision) && [`Comisión de tarjeta (${n0(p.comision_porcentaje)}%)`, `−${$$$(p.comision)}`], ['Neto recibido', $$$(p.neto_recibido), 'tot']])}
    <p class="nota">${fechaLarga(p.dia)}, ${forma(p.forma_pago).toLowerCase()}${p.referencia ? `. Referencia: ${esc(p.referencia)}` : ''}${p.observaciones ? `. ${esc(p.observaciones)}` : ''}</p>
    <div class="acciones"><button class="b" data-x="editar">${ico('editar')}Editar</button><button class="b" data-x="borrar">${ico('basura')}Eliminar</button>${a ? botonWa(waRecibo(p), 'Enviar recibo') : ''}</div>
    ${debe.length ? `<div class="pie"><button class="b p" data-x="aplicar">Aplicar ${$$$(p.libre)} a lo que debe</button></div>` : ''}`);
  d.addEventListener('click', async (e) => {
    const x = e.target.closest('[data-x]')?.dataset.x; if (!x) return;
    d.close();
    if (x === 'aplicar') intenta(async () => {
      const { partes: q } = reparte(p.libre, debe.map((c) => calculaCargo(c, c.pagado, p.dia)));
      for (const { cargo: c } of q) if (c.recargoReal !== n0(c.recargo)) await actualizar('cargos', c.id, { recargo: c.recargoReal });
      // Un pago solo puede tener un renglón por cargo
      const ya = new Map(partes.map((y) => [y.cargo_id, y]));
      for (const y of q.filter((z) => ya.has(z.cargo.id))) await actualizar('aplicaciones_pago', ya.get(y.cargo.id).id, { cantidad_aplicada: r2(n0(ya.get(y.cargo.id).cantidad_aplicada) + y.cantidad) });
      await aplica(id, q.filter((z) => !ya.has(z.cargo.id)));
      await refrescar('cargos', 'aplicaciones_pago'); toast('Pago aplicado');
    });
    if (x === 'editar') formulario({
      titulo: 'Editar pago', intro: 'Para corregir la cantidad, elimina este pago y regístralo de nuevo.',
      campos: con([{ n: 'fecha', l: 'Fecha de pago', t: 'date', r: 1, v: p.dia }, { n: 'forma_pago', l: 'Forma de pago', t: 'forma', r: 1, w: 1 }, { n: 'referencia', l: 'Referencia' }, { n: 'observaciones', l: 'Observaciones' }], p),
      async guardar({ fecha, ...v }) {
        if (v.forma_pago !== p.forma_pago) v.comision_porcentaje = v.forma_pago === 'tarjeta' ? REGLAS.comision : 0;
        if (fecha !== p.dia) v.fecha_pago = instante(fecha);
        await actualizar('pagos', id, v); await refrescar('pagos'); toast('Pago actualizado');
      },
    });
    if (x === 'borrar' && await confirmar('Eliminar pago', `Se borra el pago de ${$$$(p.cantidad_recibida)}${partes.length ? ' y lo que cubría vuelve a quedar pendiente' : ''}. No se puede deshacer.`, 'Eliminar pago'))
      intenta(async () => {
        // Primero se reabren los cargos: si algo falla a medias, el saldo sigue siendo correcto
        for (const y of partes) await actualizar('cargos', y.cargo_id, { estado: 'pendiente' });
        await borrar('pagos', id); await refrescar('cargos', 'pagos', 'aplicaciones_pago'); toast('Pago eliminado');
      });
  });
}

/* ---------- Alumnos ---------- */
const CAMPOS_ALUMNO = () => [
  { n: 'nombre_completo', l: 'Nombre completo', r: 1, w: 1 }, { n: 'fecha_nacimiento', l: 'Fecha de nacimiento', t: 'date', at: `max="${ahora()}"` }, { n: 'fecha_ingreso', l: 'Fecha de ingreso', t: 'date', r: 1, v: ahora() },
  { n: 'nombre_tutor', l: 'Madre, padre o tutor', w: 1 }, { n: 'telefono_tutor', l: 'Teléfono del tutor', t: 'tel', a: '10 dígitos, para los avisos por WhatsApp' }, { n: 'telefono_alternativo', l: 'Teléfono alternativo', t: 'tel' },
  { n: 'correo_electronico', l: 'Correo electrónico', t: 'email' }, { n: 'foto', l: 'Foto', t: 'file', at: 'accept="image/*"' }, { n: 'observaciones', l: 'Observaciones', t: 'area', w: 1, a: 'Alergias, quién puede recogerlo o cualquier cuidado especial' },
];
async function datosAlumno(v, form) {
  const { foto, ...x } = Object.fromEntries(CAMPOS_ALUMNO().map((c) => [c.n, v[c.n]]));
  const f = form.elements.foto.files[0];
  if (f) x.foto_url = await fotoChica(f);
  return x;
}
const CAMPOS_CLASE = (i) => [
  { n: 'servicio_id', l: 'Servicio', t: 'lista', o: opServicios(), r: 1 }, { n: 'precio_servicio_id', l: 'Tarifa', t: 'lista', o: [] },
  { n: 'dias_clase', l: 'Días de clase', t: 'dias', w: 1 }, { n: 'horario', l: 'Horario', sug: usados('inscripciones', 'horario'), at: 'placeholder="16:00 a 17:00"' }, { n: 'colaborador_id', l: 'Maestro', t: 'lista', o: opColab(), nada: 'Sin asignar' },
  { n: 'nivel', l: 'Nivel', sug: usados('inscripciones', 'nivel') }, { n: 'precio_acordado', l: 'Precio que paga', t: 'dinero', r: 1 },
  { n: 'promocion_id', l: 'Promoción', t: 'lista', o: [], nada: 'Sin promoción', w: 1 }, { n: 'promocion_inicio', l: 'La promoción empieza', t: 'date' }, { n: 'promocion_fin', l: 'La promoción termina', t: 'date', a: 'Vacío si no tiene fecha de cierre' },
  { n: 'fecha_inicio', l: 'Fecha de inscripción', t: 'date', r: 1, v: ahora() },
  ...(i ? [{ n: 'estado', l: 'Estado', t: 'lista', r: 1, o: [['activa', 'Activa'], ['pausada', 'En pausa'], ['terminada', 'Terminada']] }] : []),
];
const CAMPOS_PRIMER_COBRO = () => [
  { n: 'g3', l: 'Primeros cobros', t: 'grupo' }, { n: 'conInsc', l: 'Cobrar inscripción', t: 'si', v: true }, { n: 'inscripcion', l: 'Inscripción', t: 'dinero' },
  { n: 'conLibro', l: 'Cobrar libro', t: 'si' }, { n: 'libro', l: 'Libro', t: 'dinero' }, { n: 'conMes', l: 'Cobrar la primera mensualidad', t: 'si', v: true }, { n: 'limite', l: 'Fecha límite de la mensualidad', t: 'date' },
];
const tarifasDe = (sid, actual) => S.D.precios_servicio.filter((p) => p.servicio_id === sid && (precioVigente(p) || p.id === actual) && !/inscripci|libro/i.test(p.concepto)).sort((a, b) => a.precio - b.precio);
const precioDe = (sid, re) => S.D.precios_servicio.find((p) => p.servicio_id === sid && precioVigente(p) && re.test(p.concepto))?.precio;
const opciones = (sel, o, nada, v) => { sel.innerHTML = `<option value="">${nada}</option>${o.map(([k, t]) => `<option value="${k}">${esc(t)}</option>`).join('')}`; sel.value = v || ''; };

function mueveClase(form, e, i) {
  const f = form.elements, n = e?.target.name, sid = f.servicio_id.value;
  if (!e || n === 'servicio_id') {
    const T = tarifasDe(sid, i?.precio_servicio_id);
    opciones(f.precio_servicio_id, T.map((p) => [p.id, `${p.concepto} (${$$$(p.precio)})`]), sid ? 'Precio libre' : 'Elige primero el servicio', e ? T[0]?.id : i?.precio_servicio_id);
    const P = S.D.promociones.filter((p) => (promoDisponible(p) || p.id === i?.promocion_id) && (!p.servicio_id || p.servicio_id === sid));
    opciones(f.promocion_id, P.map((p) => [p.id, `${p.nombre} (${$$$(p.precio_promocional)})`]), 'Sin promoción', e ? '' : i?.promocion_id);
    if (f.conInsc) {
      const a = precioDe(sid, /inscripci/i), b = precioDe(sid, /libro/i);
      f.inscripcion.value = a ?? ''; f.libro.value = b ?? ''; f.conInsc.checked = a != null; f.conLibro.checked = false;
    }
  }
  const p = S.X.precio.get(f.precio_servicio_id.value);
  if (e && (n === 'servicio_id' || n === 'precio_servicio_id') && p) f.precio_acordado.value = p.precio;
  if (e && n === 'promocion_id') { const q = S.X.promo.get(f.promocion_id.value); f.promocion_inicio.value = q ? f.fecha_inicio.value || ahora() : ''; f.promocion_fin.value = q?.fecha_cierre || ''; }
  const hay = !!f.promocion_id.value;
  muestra(form, 'promocion_inicio', hay); muestra(form, 'promocion_fin', hay);
  if (f.conInsc) {
    const mensual = !p || p.periodicidad === 'mensual';
    muestra(form, 'inscripcion', f.conInsc.checked); muestra(form, 'libro', f.conLibro.checked);
    f.inscripcion.required = f.conInsc.checked; f.libro.required = f.conLibro.checked;
    $('[data-campo=conMes] span', form).firstChild.textContent = mensual ? 'Cobrar la primera mensualidad' : `Cobrar ${p.concepto.toLowerCase()}`;
    muestra(form, 'limite', f.conMes.checked);
    if (!e || n === 'fecha_inicio' || n === 'servicio_id') {
      const ini = f.fecha_inicio.value || ahora(), tope = `${ini.slice(0, 7)}-0${REGLAS.diaLimite}`;
      f.limite.value = ini > tope ? sumaDias(ini, 5) : tope; // quien entra después del día 5 tiene 5 días
    }
  }
}
function datosClase(v, i) {
  const x = Object.fromEntries(CAMPOS_CLASE(i).map((c) => [c.n, v[c.n]]));
  if (!x.promocion_id) { x.promocion_inicio = null; x.promocion_fin = null; }
  if (x.promocion_fin && x.promocion_inicio && x.promocion_fin < x.promocion_inicio) throw new Error('La promoción termina antes de empezar. Revisa las fechas.');
  if (i) x.fecha_fin = x.estado === 'terminada' ? (i.fecha_fin || (ahora() < x.fecha_inicio ? x.fecha_inicio : ahora())) : null;
  return x;
}
async function creaClase(v, alumnoId) {
  const [ins] = await insertar('inscripciones', { ...datosClase(v), alumno_id: alumnoId });
  const ym = v.fecha_inicio.slice(0, 7), comun = { alumno_id: alumnoId, inscripcion_id: ins.id, servicio_id: ins.servicio_id, periodo: `${ym}-01`, fecha_emision: ahora(), recargo: 0, descuento: 0, estado: 'pendiente' };
  const C = [];
  if (v.conInsc && v.inscripcion) C.push({ ...comun, promocion_id: null, concepto: 'Inscripción', fecha_limite: v.fecha_inicio, subtotal: v.inscripcion });
  if (v.conLibro && v.libro) C.push({ ...comun, promocion_id: null, concepto: 'Libro', fecha_limite: v.fecha_inicio, subtotal: v.libro });
  if (v.conMes) {
    const m = cargoMensual(S.X, ins, ym), p = S.X.precio.get(ins.precio_servicio_id);
    C.push({ ...m, concepto: esMensual(S.X, ins) ? 'Mensualidad' : p.concepto, fecha_limite: v.limite || m.fecha_limite });
  }
  try { if (C.length) await insertar('cargos', C); } catch (e) { await borrar('inscripciones', ins.id).catch(() => {}); throw e; }
}
export function nuevoAlumno() {
  const campos = [{ n: 'g1', l: 'Datos personales', t: 'grupo' }, ...CAMPOS_ALUMNO(), { n: 'g2', l: 'Clase', t: 'grupo' }, ...CAMPOS_CLASE(), ...CAMPOS_PRIMER_COBRO()];
  formulario({
    titulo: 'Nuevo alumno', campos, ancho: 'ancho', boton: 'Inscribir alumno', alCambiar: (f, e) => mueveClase(f, e),
    async guardar(v, form) {
      datosClase(v);
      const [a] = await insertar('alumnos', { ...(await datosAlumno(v, form)), estado: 'activo' });
      try { await creaClase(v, a.id); } catch (e) { await borrar('alumnos', a.id).catch(() => {}); throw e; }
      await cargar(['alumnos', 'inscripciones', 'cargos']);
      location.hash = `#/alumno/${a.id}`; S.pinta(); toast(`${a.nombre_completo} quedó inscrito con el código ${codigo(a.codigo_alumno)}`);
    },
  });
}
export function editarAlumno(id) {
  const a = S.X.alumno.get(id);
  formulario({ titulo: 'Editar datos', campos: con(CAMPOS_ALUMNO(), a), ancho: 'ancho', async guardar(v, form) { await actualizar('alumnos', id, await datosAlumno(v, form)); await refrescar('alumnos'); toast('Datos guardados'); } });
}
export function editarClase(alumnoId, id) {
  const i = id && S.X.inscripcion.get(id), base = CAMPOS_CLASE(i);
  formulario({
    titulo: i ? 'Editar clase' : 'Agregar clase', ancho: 'ancho', campos: i ? con(base, i) : [...base, ...CAMPOS_PRIMER_COBRO()], alCambiar: (f, e) => mueveClase(f, e, i),
    intro: i ? 'Los cambios de precio valen para las próximas mensualidades. Las que ya están creadas no cambian.' : '',
    async guardar(v) {
      if (i) await actualizar('inscripciones', id, datosClase(v, i)); else await creaClase(v, alumnoId);
      await refrescar('inscripciones', 'cargos'); toast('Clase guardada');
    },
  });
}
export function darBaja(id) {
  const a = S.X.alumno.get(id), debe = S.X.deuda.get(id);
  formulario({
    titulo: 'Dar de baja', boton: 'Dar de baja', ancho: 'chico',
    intro: `${esc(a.nombre_completo)} deja de generar mensualidades. Su historial se conserva${debe ? ` y sigue debiendo ${$$$(debe)}` : ''}.`,
    campos: [{ n: 'fecha', l: 'Fecha de baja', t: 'date', r: 1, v: ahora(), at: `min="${a.fecha_ingreso}"`, w: 1 }, { n: 'motivo', l: 'Motivo', w: 1 }],
    async guardar(v) {
      for (const i of S.X.clases.get(id) || []) if (i.estado !== 'terminada') await actualizar('inscripciones', i.id, { estado: 'terminada', fecha_fin: v.fecha < i.fecha_inicio ? i.fecha_inicio : v.fecha });
      await actualizar('alumnos', id, { estado: 'baja', fecha_baja: v.fecha, observaciones: [a.observaciones, v.motivo && `Baja: ${v.motivo}.`].filter(Boolean).join(' ') || null });
      await refrescar('alumnos', 'inscripciones'); toast('Alumno dado de baja');
    },
  });
}
export const reactivar = (id) => intenta(async () => { await actualizar('alumnos', id, { estado: 'activo', fecha_baja: null }); await refrescar('alumnos'); toast('Alumno activo de nuevo. Agrega la clase que va a tomar.'); });

/* ---------- Preparar el mes ---------- */
export async function prepararMes(ym) {
  const { cargos, gastos } = planMes(S.X, ym);
  const t = r2(cargos.reduce((s, c) => s + c.subtotal - c.descuento, 0)), tg = r2(gastos.reduce((s, g) => s + g.cantidad, 0));
  const d = dialogo(`Preparar ${mesLargo(ym)}`, `<p class="intro">Revisa lo que se va a crear. Los siguientes meses se preparan solos al abrir el sistema.</p>
    ${cargos.length ? `<h3 class="grupo">${cuantos(cargos.length, 'mensualidad', 'mensualidades')} por ${$$$(t)}</h3><div class="cuenta alta">${cargos.map((c) => `<p><span>${esc(S.X.alumno.get(c.alumno_id).nombre_completo)} <small>${esc(S.X.servicio.get(c.servicio_id)?.nombre)}</small></span><b>${$$$(c.subtotal - c.descuento)}</b></p>`).join('')}</div>` : ''}
    ${gastos.length ? `<h3 class="grupo">${cuantos(gastos.length, 'gasto fijo', 'gastos fijos')} por ${$$$(tg)}</h3><div class="cuenta">${gastos.map((g) => `<p><span>${esc(g.concepto)}</span><b>${$$$(g.cantidad)}</b></p>`).join('')}</div>` : ''}
    <div class="pie"><button class="b" data-cerrar>Ahora no</button><button class="b p" data-x>Crear todo</button></div>`);
  $('[data-x]', d).onclick = async (e) => { e.target.disabled = true; await intenta(async () => { await creaPlan({ cargos, gastos }); d.close(); S.pinta(); toast(`${Mayus(mesLargo(ym))} está listo`); }); e.target.disabled = false; };
}
async function creaPlan({ cargos, gastos }) {
  if (cargos.length) await insertarCargos(cargos);
  if (gastos.length) await insertar('gastos', gastos);
  await cargar(['cargos', 'gastos']);
}
export async function prepararSolo() {
  const p = planAutomatico(S.X, mesDe(ahora()));
  if (!p.cargos.length && !p.gastos.length) return;
  await creaPlan(p);
  toast(`${Mayus(mesSolo(mesDe(ahora())))} listo: ${[p.cargos.length && cuantos(p.cargos.length, 'mensualidad', 'mensualidades'), p.gastos.length && cuantos(p.gastos.length, 'gasto fijo', 'gastos fijos')].filter(Boolean).join(' y ')}`);
}

/* ---------- Formularios sencillos ---------- */
// Un solo camino para crear, editar y eliminar en las tablas sin reglas especiales
function simple({ tabla, id, titulo, campos, intro, alCambiar, antes = (v) => v, borrable = true, nombre }) {
  const fila = id && S.D[tabla].find((x) => x.id === id);
  const d = formulario({
    titulo, intro, campos: con(campos, fila || {}), alCambiar,
    extra: id && borrable ? `<button type="button" class="b enlace malo" data-borrar>${ico('basura')}Eliminar</button>` : '',
    async guardar(v) { await guardar(tabla, id, antes(v, fila)); await refrescar(tabla); toast('Guardado'); },
  });
  $('[data-borrar]', d)?.addEventListener('click', async () => {
    if (!await confirmar('Eliminar registro', `Se elimina ${esc(nombre?.(fila) || 'este registro')} y deja de contar en los reportes. No se puede deshacer.`, 'Eliminar')) return;
    d.close(); intenta(async () => { await borrar(tabla, id); await refrescar(tabla); toast('Eliminado'); });
  });
  return d;
}
export const CATEGORIAS = ['Renta', 'Servicios', 'Mantenimiento', 'Materiales', 'Papelería', 'Publicidad', 'Impresiones', 'Decoración', 'Reparaciones', 'Limpieza', 'Eventos', 'Cursos', 'Equipo', 'Otros'];
export function gasto(id) {
  simple({
    tabla: 'gastos', id, titulo: id ? 'Editar gasto' : 'Nuevo gasto', nombre: (g) => g.concepto,
    campos: [
      { n: 'concepto', l: 'Concepto', r: 1, sug: usados('gastos', 'concepto') }, { n: 'cantidad', l: 'Cantidad', t: 'dinero', r: 1, min: 0.01 },
      { n: 'categoria', l: 'Categoría', t: 'lista', r: 1, o: [...new Set([...CATEGORIAS, ...usados('gastos', 'categoria')])].map((c) => [c, c]) }, { n: 'fecha', l: 'Fecha', t: 'date', r: 1, v: ahora() },
      { n: 'tipo', l: 'Tipo', t: 'opcion', r: 1, v: 'variable', o: [['variable', 'Variable'], ['fijo', 'Fijo']] }, { n: 'proveedor_persona', l: 'Persona o proveedor', sug: usados('gastos', 'proveedor_persona') },
      { n: 'forma_pago', l: 'Forma de pago', t: 'forma', w: 1 }, { n: 'pagado', l: 'Ya está pagado', t: 'si', v: true }, { n: 'es_recurrente', l: 'Se repite cada mes', t: 'si', a: 'Se crea solo cada mes, como pendiente' },
      { n: 'observaciones', l: 'Observaciones', t: 'area', w: 1 },
    ],
    antes: (v, g) => ({ ...v, dia_vencimiento: v.es_recurrente ? Number(v.fecha.slice(8)) : null, fecha_pago: v.pagado ? (g?.pagado && g.fecha_pago) || (g && !g.pagado ? ahora() : v.fecha) : null }),
  });
}
export function pagarGasto(id) {
  const g = S.D.gastos.find((x) => x.id === id);
  formulario({
    titulo: `Pagar ${g.concepto}`, boton: 'Marcar como pagado', ancho: 'chico',
    campos: con([{ n: 'cantidad', l: 'Cantidad', t: 'dinero', r: 1, min: 0.01 }, { n: 'fecha_pago', l: 'Fecha de pago', t: 'date', r: 1, v: ahora() }, { n: 'forma_pago', l: 'Forma de pago', t: 'forma', r: 1, w: 1, v: 'efectivo' }], g),
    async guardar(v) { await actualizar('gastos', id, { ...v, pagado: true }); await refrescar('gastos'); toast('Gasto pagado'); },
  });
}
export const colaborador = (id) => simple({
  tabla: 'colaboradores', id, titulo: id ? 'Editar colaborador' : 'Nuevo colaborador', borrable: false,
  campos: [{ n: 'nombre_completo', l: 'Nombre completo', r: 1, w: 1 }, { n: 'telefono', l: 'Teléfono', t: 'tel' }, { n: 'correo_electronico', l: 'Correo electrónico', t: 'email' }, { n: 'servicios_que_realiza', l: 'Qué hace en Nova Space', w: 1, at: 'placeholder="Maestra de inglés"' }, { n: 'activo', l: 'Trabaja actualmente en Nova Space', t: 'si', v: true, w: 1 }, { n: 'observaciones', l: 'Observaciones', t: 'area', w: 1 }],
});
export function pagoColaborador(id, quien) {
  const p = S.D.pagos_colaboradores.find((x) => x.id === id), otros = opColab();
  if (!otros.length && !p) { toast('Primero agrega a un colaborador', true); return colaborador(); }
  if (p && !otros.some(([k]) => k === p.colaborador_id)) otros.push([p.colaborador_id, S.X.colaborador.get(p.colaborador_id)?.nombre_completo]);
  simple({
    tabla: 'pagos_colaboradores', id, titulo: id ? 'Editar pago a colaborador' : 'Pago a colaborador', nombre: (x) => `el pago de ${$$$(x.cantidad)}`,
    campos: [
      { n: 'colaborador_id', l: 'Colaborador', t: 'lista', r: 1, o: otros, v: quien }, { n: 'cantidad', l: 'Cantidad', t: 'dinero', r: 1, min: 0.01 },
      { n: 'servicio_id', l: 'Servicio', t: 'lista', o: opServicios(), nada: 'General', w: 1 }, { n: 'periodo_inicio', l: 'Trabajó desde', t: 'date', v: `${ahora().slice(0, 7)}-01` }, { n: 'periodo_fin', l: 'Hasta', t: 'date', v: finMes(ahora().slice(0, 7)) },
      { n: 'estado', l: 'Estado', t: 'opcion', r: 1, v: 'pagado', o: [['pagado', 'Pagado'], ['pendiente', 'Pendiente']] }, { n: 'fecha_pago', l: 'Fecha de pago', t: 'date', r: 1, v: ahora() },
      { n: 'forma_pago', l: 'Forma de pago', t: 'forma', w: 1 }, { n: 'observaciones', l: 'Observaciones', t: 'area', w: 1 },
    ],
    antes(v) { if (v.periodo_inicio && v.periodo_fin && v.periodo_fin < v.periodo_inicio) throw new Error('El periodo termina antes de empezar. Revisa las fechas.'); return v; },
  });
}
export function ingreso(id, copia) {
  const c = copia && S.D.ingresos_externos.find((x) => x.id === copia);
  simple({
    tabla: 'ingresos_externos', id, titulo: id ? 'Editar ingreso' : 'Nuevo ingreso', nombre: (x) => x.concepto,
    campos: con([
      { n: 'concepto', l: 'Concepto', r: 1, sug: usados('ingresos_externos', 'concepto'), at: 'placeholder="Subrenta Yoga"', a: 'Escribe "Subrenta" para que cuente en ese rubro' }, { n: 'persona_negocio', l: 'Persona o negocio', sug: usados('ingresos_externos', 'persona_negocio') },
      { n: 'cantidad', l: 'Cantidad', t: 'dinero', r: 1, min: 0.01 }, { n: 'fecha_cobro', l: 'Fecha de cobro', t: 'date', r: 1, v: ahora() }, { n: 'periodo', l: 'Mes que paga', t: 'month', v: ahora().slice(0, 7) },
      { n: 'forma_pago', l: 'Forma de pago', t: 'forma', w: 1 }, { n: 'observaciones', l: 'Observaciones', t: 'area', w: 1 },
    ], c ? { concepto: c.concepto, persona_negocio: c.persona_negocio, cantidad: c.cantidad, forma_pago: c.forma_pago } : {}).map((x) => (x.n === 'periodo' && id ? { ...x, n: 'periodo_mes', v: S.D.ingresos_externos.find((y) => y.id === id).periodo?.slice(0, 7) } : x)),
    antes({ periodo_mes: m, ...v }) { const p = m ?? v.periodo; return { ...v, periodo: p ? `${p}-01` : null }; },
  });
}
export const promocion = (id) => simple({
  tabla: 'promociones', id, titulo: id ? 'Editar promoción' : 'Nueva promoción', borrable: false,
  campos: [
    { n: 'nombre', l: 'Nombre', r: 1 }, { n: 'servicio_id', l: 'Servicio', t: 'lista', o: opServicios(), nada: 'Todos los servicios' }, { n: 'precio_normal', l: 'Precio normal', t: 'dinero', r: 1 }, { n: 'precio_promocional', l: 'Precio con promoción', t: 'dinero', r: 1 },
    { n: 'calculo', t: 'html', v: '' }, { n: 'fecha_inicio', l: 'Empieza', t: 'date', r: 1, v: ahora() }, { n: 'fecha_cierre', l: 'Termina', t: 'date', a: 'Vacío si no tiene cierre' },
    { n: 'numero_clases', l: 'Número de clases', t: 'number', at: 'min="1"', a: 'Solo si aplica' }, { n: 'activa', l: 'Activa', t: 'si', v: true }, { n: 'condiciones', l: 'Condiciones', t: 'area', w: 1 },
  ],
  alCambiar(form, e, v) {
    const a = v.precio_normal, b = v.precio_promocional;
    $('#c-calculo', form).innerHTML = a == null || b == null || !a ? '' : b >= a ? '<p class="nota mal">El precio con promoción no es menor que el normal, así que no hay descuento.</p>' : `<p class="nota">Descuento de ${$$$(r2(a - b))}, ${(100 * (a - b) / a).toFixed(1).replace('.0', '')}% menos.</p>`;
  },
  antes(v) { if (v.fecha_cierre && v.fecha_cierre < v.fecha_inicio) throw new Error('La promoción termina antes de empezar. Revisa las fechas.'); if (v.precio_promocional >= v.precio_normal) throw new Error('El precio con promoción debe ser menor que el normal.'); return v; },
});
export const servicio = (id) => simple({
  tabla: 'servicios', id, titulo: id ? 'Editar servicio' : 'Nuevo servicio', borrable: false,
  campos: [{ n: 'nombre', l: 'Nombre', r: 1, w: 1 }, { n: 'descripcion', l: 'Descripción', w: 1 }, { n: 'activo', l: 'Se ofrece actualmente', t: 'si', v: true, w: 1 }],
});
export const PERIODOS = [['mensual', 'Cada mes'], ['paquete', 'Paquete de clases'], ['sesion', 'Por sesión'], ['unico', 'Una sola vez']];
export function precio(id, servicioId) {
  const p = S.X.precio.get(id), usan = p ? S.D.inscripciones.filter((i) => i.precio_servicio_id === id && claseViva(S.X, i) && n0(i.precio_acordado) === n0(p.precio)) : [];
  formulario({
    titulo: p ? 'Editar precio' : 'Nuevo precio', intro: esc(S.X.servicio.get(p?.servicio_id || servicioId).nombre),
    campos: con([{ n: 'concepto', l: 'Concepto', r: 1 }, { n: 'precio', l: 'Precio', t: 'dinero', r: 1 }, { n: 'periodicidad', l: 'Se cobra', t: 'lista', r: 1, o: PERIODOS, v: 'mensual' }, { n: 'clases_incluidas', l: 'Clases incluidas', t: 'number', at: 'min="1"', a: 'Solo si aplica' },
      ...(usan.length ? [{ n: 'aplicar', l: `Aplicar también a ${cuantos(usan.length, 'alumno que ya paga', 'alumnos que ya pagan')} esta tarifa`, t: 'si', w: 1, a: 'Desde su próxima mensualidad' }] : []),
      ...(p ? [{ n: 'activo', l: 'Disponible para nuevas inscripciones', t: 'si', w: 1 }] : [])], p),
    alCambiar(form, e, v) { muestra(form, 'aplicar', n0(v.precio) !== n0(p?.precio)); },
    async guardar({ aplicar, ...v }) {
      if (!p) await insertar('precios_servicio', { ...v, servicio_id: servicioId, activo: true, vigente_desde: ahora() });
      else if (n0(v.precio) === n0(p.precio)) await actualizar('precios_servicio', id, v);
      else { // el precio anterior se conserva en el historial
        const [nuevo] = await insertar('precios_servicio', { ...v, servicio_id: p.servicio_id, vigente_desde: ahora() });
        await actualizar('precios_servicio', id, { activo: false, vigente_hasta: p.vigente_desde > ahora() ? p.vigente_desde : ahora() });
        if (aplicar) for (const i of usan) await actualizar('inscripciones', i.id, { precio_servicio_id: nuevo.id, precio_acordado: v.precio });
      }
      await refrescar('precios_servicio', 'inscripciones'); toast('Precio guardado');
    },
  });
}
export const recordatorio = (id) => simple({
  tabla: 'recordatorios', id, titulo: id ? 'Editar recordatorio' : 'Nuevo recordatorio', nombre: (x) => x.titulo,
  campos: [{ n: 'titulo', l: 'Qué hay que recordar', r: 1, w: 1 }, { n: 'fecha_evento', l: 'Fecha', t: 'date', r: 1, v: ahora() }, { n: 'mensaje', l: 'Detalles', t: 'area', w: 1 }, ...(id ? [{ n: 'resuelto', l: 'Ya está resuelto', t: 'si', w: 1 }] : [])],
  antes: (v, r) => (r ? v : { ...v, tipo: 'otro' }),
});
export const resolver = (id) => intenta(async () => { await actualizar('recordatorios', id, { resuelto: true }); await refrescar('recordatorios'); toast('Recordatorio resuelto'); });
