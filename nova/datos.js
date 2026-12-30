// Conexión con Supabase y estado en memoria.
import { SUPABASE_URL, SUPABASE_KEY } from './config.js';
import { indexa, iso } from './logica.js';

export const TABLAS = ['alumnos', 'servicios', 'precios_servicio', 'promociones', 'inscripciones', 'cargos', 'pagos',
  'aplicaciones_pago', 'gastos', 'colaboradores', 'pagos_colaboradores', 'ingresos_externos', 'inscripciones_cobros', 'recordatorios'];

export const S = { D: Object.fromEntries(TABLAS.map((t) => [t, []])), X: null, usuario: null, pinta: () => {}, leido: 0 };
export const sb = window.supabase?.createClient(SUPABASE_URL, SUPABASE_KEY);
export const hoy = () => iso(new Date());

export function mensajeError(e) {
  const m = e?.message || String(e || '');
  if (/invalid login credentials/i.test(m)) return 'El correo o la contraseña no coinciden. Revísalos e intenta de nuevo.';
  if (/failed to fetch|networkerror|load failed|fetch failed/i.test(m)) return 'No hay conexión con la base de datos. Revisa tu internet; si está bien, puede que el proyecto de Supabase esté pausado.';
  if (/row-level security|permission denied/i.test(m)) return 'Tu usuario no tiene permiso para hacer esto.';
  if (/violates foreign key/i.test(m)) return 'No se puede eliminar porque tiene información ligada en el historial.';
  if (/duplicate key/i.test(m)) return 'Ya existe un registro igual.';
  if (/violates check constraint/i.test(m)) return 'Hay un dato fuera de lo permitido. Revisa cantidades y que las fechas de fin no sean anteriores a las de inicio.';
  if (/jwt|refresh token/i.test(m)) return 'Tu sesión caducó. Vuelve a entrar.';
  return m || 'Algo falló. Intenta de nuevo.';
}
const ok = ({ data, error }) => { if (error) throw new Error(mensajeError(error)); return data; };

async function leeTabla(t) {
  const filas = [];
  for (let i = 0; ; i += 1000) {
    const parte = ok(await sb.from(t).select('*').order('id').range(i, i + 999));
    filas.push(...parte);
    if (parte.length < 1000) return filas;
  }
}
export async function cargar(tablas = TABLAS) {
  const partes = await Promise.all(tablas.map(leeTabla));
  tablas.forEach((t, i) => { S.D[t] = partes[i]; });
  S.X = indexa(S.D, hoy());
  if (tablas.length === TABLAS.length) S.leido = Date.now();
}
export async function refrescar(...tablas) { await cargar(tablas.length ? tablas : TABLAS); S.pinta(); }

export const insertar = async (t, filas) => ok(await sb.from(t).insert(filas).select());
export const actualizar = async (t, id, cambios) => {
  const r = ok(await sb.from(t).update(cambios).eq('id', id).select());
  if (!r.length) throw new Error('No se encontró el registro. Actualiza la página e intenta de nuevo.');
  return r[0];
};
export const borrar = async (t, id) => ok(await sb.from(t).delete().eq('id', id).select());
export const guardar = (t, id, v) => (id ? actualizar(t, id, v) : insertar(t, v).then((r) => r[0]));
// Dos dispositivos pueden preparar el mismo mes a la vez: lo repetido se ignora.
export const insertarCargos = async (filas) => ok(await sb.from('cargos')
  .upsert(filas, { onConflict: 'alumno_id,inscripcion_id,concepto,periodo', ignoreDuplicates: true }).select());
export async function tienePermiso() {
  const { data, error } = await sb.rpc('es_admin_nova');
  return error ? true : data !== false; // la función es opcional: sin ella deciden las políticas de cada tabla
}
