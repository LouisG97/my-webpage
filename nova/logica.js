// Nova Space: reglas del negocio. Funciones puras, sin pantalla ni red.
export const REGLAS = {
  diaLimite: 5,      // las mensualidades se pagan del 1 al 5
  recargo: 100,      // atraso, una sola vez por mensualidad
  comision: 3.5,     // % que se descuenta en pagos con tarjeta
};

export const r2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100;
export const n0 = (v) => Number(v) || 0;
const p2 = (n) => String(n).padStart(2, '0');

/* ---------- Fechas: siempre texto AAAA-MM-DD, en la hora local ---------- */
export const iso = (d) => `${d.getFullYear()}-${p2(d.getMonth() + 1)}-${p2(d.getDate())}`;
export const aFecha = (s) => new Date(`${s.slice(0, 10)}T12:00:00`);
export const dia = (v) => (!v ? '' : v.length > 10 ? iso(new Date(v)) : v);
export const mesDe = (v) => dia(v).slice(0, 7);
export const sumaDias = (s, n) => { const d = aFecha(s); d.setDate(d.getDate() + n); return iso(d); };
export const sumaMes = (ym, n) => { const [y, m] = ym.split('-').map(Number); return iso(new Date(y, m - 1 + n, 1, 12)).slice(0, 7); };
export const finMes = (ym) => { const [y, m] = ym.split('-').map(Number); return iso(new Date(y, m, 0, 12)); };
export const diaDelMes = (ym, d) => { const f = finMes(ym); return Math.min(d, Number(f.slice(8))) === d ? `${ym}-${p2(d)}` : f; };
export const diasEntre = (a, b) => Math.round((aFecha(b) - aFecha(a)) / 864e5);
export function edad(nac, hoy) {
  if (!nac) return null;
  const a = Number(hoy.slice(0, 4)) - Number(nac.slice(0, 4));
  return hoy.slice(5) < nac.slice(5) ? a - 1 : a;
}
export function rango(tipo, ym) {
  const [y, m] = ym.split('-').map(Number);
  if (tipo === 'anio') return { de: `${y}-01-01`, a: `${y}-12-31` };
  if (tipo === 'trimestre') { const i = Math.floor((m - 1) / 3) * 3 + 1; return { de: `${y}-${p2(i)}-01`, a: finMes(`${y}-${p2(i + 2)}`) }; }
  return { de: `${ym}-01`, a: finMes(ym) };
}
export const normaliza = (s) => String(s ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();

/* ---------- Cargos ---------- */
export const esMensualidad = (c) => /mensualidad/i.test(c.concepto || '');
const condonado = (c) => /recargo condonado/i.test(c.observaciones || '');

// Recargo que corresponde a un cargo en una fecha dada. El ya guardado se respeta.
export function recargoAl(c, pagado, fecha) {
  if (n0(c.recargo) > 0) return n0(c.recargo);
  return esMensualidad(c) && !condonado(c) && c.estado !== 'cancelado' && !pagado && fecha > c.fecha_limite ? REGLAS.recargo : 0;
}
export function calculaCargo(c, pagado, fecha) {
  const marcadoAMano = c.estado === 'pagado' && !pagado; // así se marcaban en la versión anterior
  const recargo = marcadoAMano ? n0(c.recargo) : recargoAl(c, pagado, fecha);
  const total = Math.max(0, r2(n0(c.subtotal) + recargo - n0(c.descuento)));
  const saldo = c.estado === 'cancelado' || marcadoAMano ? 0 : Math.max(0, r2(total - pagado));
  const est = c.estado === 'cancelado' ? 'cancelado' : saldo === 0 ? 'pagado' : fecha > c.fecha_limite ? 'vencido' : pagado > 0 ? 'parcial' : 'pendiente';
  return { ...c, pagado, recargoReal: recargo, total, saldo, est, ym: mesDe(c.periodo) };
}
// Reparte una cantidad entre cargos, del más antiguo al más nuevo.
export function reparte(cantidad, cargos) {
  let queda = r2(cantidad);
  const partes = [];
  for (const c of [...cargos].sort((a, b) => a.fecha_limite.localeCompare(b.fecha_limite))) {
    const q = r2(Math.min(queda, c.saldo));
    if (q > 0) { partes.push({ cargo: c, cantidad: q }); queda = r2(queda - q); }
  }
  return { partes, sobra: queda };
}

/* ---------- Índice de toda la base ---------- */
export function indexa(D, hoy) {
  const por = (t) => new Map(D[t].map((x) => [x.id, x]));
  const X = {
    hoy, D,
    alumno: por('alumnos'), servicio: por('servicios'), precio: por('precios_servicio'), promo: por('promociones'),
    colaborador: por('colaboradores'), inscripcion: por('inscripciones'), pago: por('pagos'),
  };
  const pagado = new Map(), usado = new Map();
  X.partesPago = new Map(); X.partesCargo = new Map();
  const mete = (m, k, v) => (m.has(k) ? m.get(k).push(v) : m.set(k, [v]));
  for (const a of D.aplicaciones_pago) {
    pagado.set(a.cargo_id, r2((pagado.get(a.cargo_id) || 0) + n0(a.cantidad_aplicada)));
    usado.set(a.pago_id, r2((usado.get(a.pago_id) || 0) + n0(a.cantidad_aplicada)));
    mete(X.partesPago, a.pago_id, a); mete(X.partesCargo, a.cargo_id, a);
  }
  X.cargos = D.cargos.map((c) => calculaCargo(c, pagado.get(c.id) || 0, hoy))
    .sort((a, b) => a.fecha_limite.localeCompare(b.fecha_limite));
  X.cargo = new Map(X.cargos.map((c) => [c.id, c]));
  X.pagos = D.pagos.map((p) => ({ ...p, dia: dia(p.fecha_pago), libre: r2(n0(p.cantidad_recibida) - (usado.get(p.id) || 0)) }))
    .sort((a, b) => b.fecha_pago.localeCompare(a.fecha_pago));
  X.deuda = new Map();
  for (const c of X.cargos) if (c.saldo > 0) X.deuda.set(c.alumno_id, r2((X.deuda.get(c.alumno_id) || 0) + c.saldo));
  X.clases = new Map();
  for (const i of D.inscripciones) mete(X.clases, i.alumno_id, i);
  return X;
}

/* ---------- Mensualidades ---------- */
export function esMensual(X, ins) {
  const p = X.precio.get(ins.precio_servicio_id);
  return !p || p.periodicidad === 'mensual';
}
export function promoVigente(X, ins, ym) {
  const p = X.promo.get(ins.promocion_id);
  if (!p) return null;
  const de = ins.promocion_inicio || p.fecha_inicio, a = ins.promocion_fin || p.fecha_cierre;
  return de <= finMes(ym) && (!a || a >= `${ym}-01`) ? p : null;
}
export function cargoMensual(X, ins, ym) {
  const promo = promoVigente(X, ins, ym);
  const subtotal = n0(ins.precio_acordado), tope = `${ym}-${p2(REGLAS.diaLimite)}`;
  return {
    alumno_id: ins.alumno_id, inscripcion_id: ins.id, servicio_id: ins.servicio_id, promocion_id: promo?.id ?? null,
    concepto: 'Mensualidad', periodo: `${ym}-01`, fecha_emision: X.hoy, fecha_limite: ins.fecha_inicio > tope ? sumaDias(ins.fecha_inicio, 5) : tope, // quien entra después del día 5 tiene 5 días
    subtotal, recargo: 0, descuento: promo ? Math.max(0, r2(subtotal - n0(promo.precio_promocional))) : 0, estado: 'pendiente',
  };
}
export const claseViva = (X, i) => i.estado === 'activa' && X.alumno.get(i.alumno_id)?.estado === 'activo';

// Lo que falta crear para un mes: mensualidades y gastos fijos que se repiten.
export function planMes(X, ym) {
  const de = `${ym}-01`, a = finMes(ym);
  const delMes = X.cargos.filter((c) => c.ym === ym && esMensualidad(c));
  const cargos = X.D.inscripciones.filter((i) => claseViva(X, i) && esMensual(X, i)
    && i.fecha_inicio <= a && (!i.fecha_fin || i.fecha_fin >= de)
    && !delMes.some((c) => c.inscripcion_id === i.id || (!c.inscripcion_id && c.alumno_id === i.alumno_id && c.servicio_id === i.servicio_id)))
    .map((i) => cargoMensual(X, i, ym));
  const ultimo = new Map();
  for (const g of [...X.D.gastos].sort((x, y) => x.fecha.localeCompare(y.fecha))) if (g.fecha < de) ultimo.set(normaliza(g.concepto), g);
  const gastos = [...ultimo.values()].filter((g) => g.es_recurrente
    && !X.D.gastos.some((h) => mesDe(h.fecha) === ym && normaliza(h.concepto) === normaliza(g.concepto)))
    .map((g) => ({
      concepto: g.concepto, categoria: g.categoria, cantidad: n0(g.cantidad), tipo: g.tipo, proveedor_persona: g.proveedor_persona,
      forma_pago: g.forma_pago, es_recurrente: true, dia_vencimiento: g.dia_vencimiento, pagado: false, fecha_pago: null,
      fecha: diaDelMes(ym, g.dia_vencimiento || 1),
    }));
  return { cargos, gastos };
}
// La primera vez se confirma a mano; después, cada mes nuevo se prepara solo.
export function planAutomatico(X, ym) {
  const plan = planMes(X, ym), antes = sumaMes(ym, -1);
  const hubo = (m) => X.cargos.some((c) => c.ym === m && esMensualidad(c) && c.inscripcion_id);
  const huboG = (m) => X.D.gastos.some((g) => g.es_recurrente && mesDe(g.fecha) === m);
  return { cargos: hubo(antes) && !hubo(ym) ? plan.cargos : [], gastos: huboG(antes) && !huboG(ym) ? plan.gastos : [] };
}

/* ---------- Dinero ---------- */
export function rubroCargo(X, c) {
  if (/inscripci/i.test(c.concepto)) return 'Inscripciones';
  if (/libro/i.test(c.concepto)) return 'Libros';
  return X.servicio.get(c.servicio_id)?.nombre || 'Otros';
}
export const rubroExterno = (i) => (/renta/i.test(i.concepto) ? 'Subrentas' : 'Otros ingresos');
export const fechaGasto = (g) => (g.pagado ? g.fecha_pago || g.fecha : g.fecha);

export function resumen(X, de, a) {
  const en = (f) => f && f >= de && f <= a;
  const ingresos = {}, gastos = {};
  const suma = (o, k, v) => { if (v) o[k] = r2((o[k] || 0) + v); };
  let comisiones = 0, clases = 0, externos = 0, colaboradores = 0, porPagar = 0, pagadoGastos = 0;
  for (const p of X.pagos) {
    if (!en(p.dia)) continue;
    clases += n0(p.cantidad_recibida); comisiones += n0(p.comision);
    for (const ap of X.partesPago.get(p.id) || []) suma(ingresos, rubroCargo(X, X.cargo.get(ap.cargo_id)), n0(ap.cantidad_aplicada));
    suma(ingresos, 'Sin asignar a un cargo', p.libre);
  }
  for (const i of X.D.ingresos_externos) if (en(i.fecha_cobro)) { externos += n0(i.cantidad); suma(ingresos, rubroExterno(i), n0(i.cantidad)); }
  for (const g of X.D.gastos) {
    if (!en(fechaGasto(g))) continue;
    if (g.pagado) { pagadoGastos += n0(g.cantidad); suma(gastos, g.categoria, n0(g.cantidad)); } else porPagar += n0(g.cantidad);
  }
  for (const c of X.D.pagos_colaboradores) {
    if (c.gasto_id || c.estado === 'cancelado') continue; // con gasto ligado ya está contado arriba
    if (c.estado === 'pagado') { if (en(c.fecha_pago || c.periodo_fin || dia(c.created_at))) colaboradores += n0(c.cantidad); }
    else if (en(c.fecha_pago || c.periodo_fin || dia(c.created_at))) porPagar += n0(c.cantidad);
  }
  suma(gastos, 'Pagos a colaboradores', colaboradores);
  suma(gastos, 'Comisiones de tarjeta', comisiones);
  const total = r2(clases + externos), salidas = r2(pagadoGastos + colaboradores + comisiones);
  const cargos = X.cargos.filter((c) => c.est !== 'cancelado' && c.periodo >= de && c.periodo <= a);
  return {
    ingresos, gastos, total, salidas, ganancia: r2(total - salidas), clases: r2(clases), externos: r2(externos),
    comisiones: r2(comisiones), colaboradores: r2(colaboradores), pagadoGastos: r2(pagadoGastos), porPagar: r2(porPagar),
    esperado: r2(cargos.reduce((s, c) => s + c.total, 0)), pendiente: r2(cargos.reduce((s, c) => s + c.saldo, 0)),
  };
}
export const activosAl = (X, f) => X.D.alumnos.filter((a) => a.fecha_ingreso <= f && (a.estado === 'activo' ? true : a.fecha_baja && a.fecha_baja > f));

/* ---------- Avisos ---------- */
export function avisos(X) {
  const { hoy } = X, L = [];
  const add = (nivel, fecha, tipo, titulo, texto, ref) => L.push({ nivel, fecha, tipo, titulo, texto, ref });
  for (const c of X.cargos) {
    if (!c.saldo) continue;
    const al = X.alumno.get(c.alumno_id), d = diasEntre(hoy, c.fecha_limite);
    if (d < 0) add(0, c.fecha_limite, 'cobro', `${al?.nombre_completo} tiene un pago vencido`, { monto: c.saldo, cargo: c }, `cargo:${c.id}`);
    else if (d <= 5) add(1, c.fecha_limite, 'cobro', `${al?.nombre_completo} está por pagar`, { monto: c.saldo, cargo: c }, `cargo:${c.id}`);
  }
  for (const p of X.D.promociones) {
    if (!p.activa || !p.fecha_cierre) continue;
    const d = diasEntre(hoy, p.fecha_cierre);
    if (d < 0 && d >= -14) add(2, p.fecha_cierre, 'promo', `Terminó la promoción ${p.nombre}`, {}, 'ir:promociones');
    else if (d >= 0 && d <= 7) add(1, p.fecha_cierre, 'promo', `Está por terminar la promoción ${p.nombre}`, {}, 'ir:promociones');
  }
  for (const g of X.D.gastos) {
    if (g.pagado) continue;
    const d = diasEntre(hoy, g.fecha);
    if (d <= 7) add(d < 0 ? 0 : 1, g.fecha, 'gasto', `Falta pagar ${g.concepto}`, { monto: n0(g.cantidad) }, `gasto:${g.id}`);
  }
  for (const c of X.D.pagos_colaboradores) if (c.estado === 'pendiente')
    add(1, c.fecha_pago || c.periodo_fin || dia(c.created_at), 'colaborador', `Falta pagar a ${X.colaborador.get(c.colaborador_id)?.nombre_completo}`, { monto: n0(c.cantidad) }, `pagocol:${c.id}`);
  for (const r of X.D.recordatorios) {
    if (r.resuelto) continue;
    const f = r.fecha_evento || hoy, d = diasEntre(hoy, f);
    if (d <= 7) add(d < 0 ? 0 : 1, f, 'nota', r.titulo, { nota: r.mensaje }, `nota:${r.id}`);
  }
  // Subrentas que se cobraron el mes pasado y este mes no aparecen
  const ym = mesDe(hoy), antes = sumaMes(ym, -1), vistos = new Set();
  for (const i of X.D.ingresos_externos) {
    const k = normaliza(i.concepto), m = (e) => mesDe(e.periodo || e.fecha_cobro);
    if (m(i) !== antes || rubroExterno(i) !== 'Subrentas' || vistos.has(k)) continue;
    vistos.add(k);
    if (!X.D.ingresos_externos.some((e) => m(e) === ym && normaliza(e.concepto) === k)) add(1, `${ym}-05`, 'subrenta', `Falta registrar ${i.concepto}`, { monto: n0(i.cantidad) }, `repite:${i.id}`);
  }
  return L.sort((a, b) => a.nivel - b.nivel || a.fecha.localeCompare(b.fecha));
}
