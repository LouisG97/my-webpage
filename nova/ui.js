// Piezas de interfaz: texto seguro, formatos, iconos, diálogos y formularios.
import { aFecha, dia } from './logica.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = (v) => String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const f0 = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 0, maximumFractionDigits: 0 });
const f2 = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
export const $$$ = (n) => { const v = Number(n) || 0, a = Math.abs(v); return `${v < 0 ? '−\u2060' : ''}$${Number.isInteger(a) ? f0.format(a) : f2.format(a)}`; };
export const cuantos = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
const fmt = (o) => (s) => (s ? aFecha(dia(s)).toLocaleDateString('es-MX', o).replace(/\./g, '') : '');
export const fechaCorta = fmt({ day: 'numeric', month: 'short' });
export const fechaLarga = fmt({ day: 'numeric', month: 'long', year: 'numeric' });
export const fechaDia = fmt({ weekday: 'long', day: 'numeric', month: 'long' });
export const mesLargo = (ym) => aFecha(`${ym}-01`).toLocaleDateString('es-MX', { month: 'long', year: 'numeric' }).replace(' de ', ' ');
export const mesSolo = (ym) => aFecha(`${ym}-01`).toLocaleDateString('es-MX', { month: 'long' });
export const mesCorto = (ym) => aFecha(`${ym}-01`).toLocaleDateString('es-MX', { month: 'short' }).replace('.', '');
export const Mayus = (s) => s.charAt(0).toUpperCase() + s.slice(1);
export const codigo = (n) => (n ? String(n).padStart(6, '0') : '');
export const FORMAS = [['efectivo', 'Efectivo'], ['transferencia', 'Transferencia'], ['tarjeta', 'Tarjeta'], ['otro', 'Otro']];
export const forma = (v) => FORMAS.find(([k]) => k === v)?.[1] || '';

const I = {
  inicio: '<path d="M3 11.5 12 4l9 7.5M5.5 10v10h13V10"/>',
  alumnos: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c.5-4 3-6 6.500-6s6 2 6.500 6M16 4.800a3.500 3.500 0 0 1 0 6.400M18 14.500c2 .8 3.200 2.700 3.500 5.500"/>',
  cobros: '<rect x="2.500" y="6" width="19" height="12.500" rx="2.500"/><circle cx="12" cy="12.250" r="2.750"/><path d="M6 12.250h.01M18 12.250h.01"/>',
  calendario: '<rect x="3.500" y="5" width="17" height="15.500" rx="2.500"/><path d="M3.500 10h17M8 3v4M16 3v4"/>',
  gastos: '<path d="M5 3.500h14v17l-2.300-1.600-2.400 1.600-2.300-1.600-2.300 1.600-2.400-1.600L5 20.500zM9 8.500h6M9 12.500h6"/>',
  colaboradores: '<circle cx="12" cy="8" r="3.750"/><path d="M4.500 20.500c.6-4.300 3.500-6.500 7.500-6.500s6.900 2.200 7.500 6.500"/>',
  subrentas: '<path d="M4 20.500V8l8-4.500L20 8v12.500M9.500 20.500v-6h5v6"/>',
  reportes: '<path d="M4 20.500h16.500M7 17v-5M12 17V6M17 17V9.500"/>',
  servicios: '<path d="M4 5.500c3-1.300 5.600-1 8 .8 2.400-1.800 5-2.100 8-.8V19c-3-1.300-5.600-1-8 .8-2.400-1.800-5-2.100-8-.8zM12 6.300v13.500"/>',
  promociones: '<path d="M3.500 12.500V4.500h8l9 9-8 8z"/><path d="M8 9h.01"/>',
  avisos: '<path d="M6 16.500V11a6 6 0 0 1 12 0v5.500l1.500 2h-15zM10 21h4"/>',
  buscar: '<circle cx="11" cy="11" r="6.500"/><path d="m16 16 4.500 4.500"/>',
  mas: '<path d="M12 5v14M5 12h14"/>', menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
  izq: '<path d="m14.500 5-7 7 7 7"/>', der: '<path d="m9.500 5 7 7-7 7"/>', x: '<path d="m6 6 12 12M18 6 6 18"/>',
  editar: '<path d="M4 20l1-4.500L16 4.500l3.500 3.500L8.500 19z"/>', salir: '<path d="M10 4H5v16h5M9.500 12H20M16 8l4 4-4 4"/>',
  bajar: '<path d="M12 4v11M7.500 11l4.500 4.500 4.500-4.500M4.500 20h15"/>', imprimir: '<path d="M7 8.500V3.500h10v5M7 17H3.500V8.500h17V17H17M7 14h10v6.500H7z"/>',
  chat: '<path d="M4 20l1.300-4A8 8 0 1 1 8.200 18.900z"/>', listo: '<path d="m5 12.500 4.500 4.500L19 7.500"/>', basura: '<path d="M4.500 7h15M9.500 7V4.500h5V7M6.500 7l1 13.500h9l1-13.500"/>',
};
export const ico = (n) => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

const EST = { pagado: 'Pagado', pendiente: 'Por pagar', parcial: 'Abonó una parte', vencido: 'Vencido', cancelado: 'Cancelado' };
export const pill = (e, t) => `<span class="pill ${e}">${esc(t || EST[e] || e)}</span>`;
export const cara = (a, g = '') => (/^(data:image\/|https:\/\/)/.test(a?.foto_url || '')
  ? `<img class="cara ${g}" src="${esc(a.foto_url)}" alt="" loading="lazy">`
  : `<span class="cara ${g}" aria-hidden="true">${esc((a?.nombre_completo || '?').trim().split(/\s+/).slice(0, 2).map((p) => p[0]).join('').toUpperCase())}</span>`);
export const vacio = (t, x, b = '') => `<div class="vacio"><strong>${t}</strong><p>${x}</p>${b}</div>`;

let tt;
export function toast(m, malo) {
  const t = $('#toast'); t.textContent = m; t.className = `ver${malo ? ' malo' : ''}`;
  clearTimeout(tt); tt = setTimeout(() => { t.className = ''; }, malo ? 6000 : 3200);
}

export function wa(tel, texto) {
  let t = String(tel || '').replace(/\D/g, '');
  if (t.length === 10) t = `52${t}`;
  return t.length >= 11 ? `https://wa.me/${t}?text=${encodeURIComponent(texto)}` : '';
}

/* ---------- Diálogos ---------- */
export function dialogo(titulo, html, { ancho = '' } = {}) {
  const d = document.createElement('dialog');
  d.className = `dlg ${ancho}`;
  d.setAttribute('aria-label', titulo);
  d.innerHTML = `<div class="dlg-t"><h2>${esc(titulo)}</h2><button type="button" class="redondo" data-cerrar aria-label="Cerrar">${ico('x')}</button></div><div class="dlg-c">${html}</div>`;
  d.addEventListener('click', (e) => { if (e.target.closest('[data-cerrar]')) d.close(); });
  d.addEventListener('close', () => d.remove());
  document.body.append(d);
  d.showModal();
  return d;
}
export function confirmar(titulo, texto, boton, malo = true) {
  return new Promise((si) => {
    const d = dialogo(titulo, `<p>${texto}</p><div class="pie"><button type="button" class="b" data-cerrar>Volver</button><button type="button" class="b ${malo ? 'peligro' : 'p'}" data-si>${esc(boton)}</button></div>`, { ancho: 'chico' });
    let r = false;
    $('[data-si]', d).onclick = () => { r = true; d.close(); };
    d.addEventListener('close', () => si(r));
  });
}

/* ---------- Formularios ----------
   Campo: n nombre, l etiqueta, t tipo, v valor, o opciones [[valor, texto]], r requerido, a ayuda, w ancho completo */
export const DIAS = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom'];
const tieneDia = (v, d) => new RegExp(`(^|[^a-záéíóú])${d.slice(0, 2)}`, 'i').test(v || '');
export function campo(c) {
  const id = `c-${c.n}`, v = c.v ?? '', r = c.r ? ' required' : '', at = c.at || '';
  const env = (x, tag = 'label') => `<div class="campo${c.w ? ' w' : ''}" data-campo="${c.n}"><${tag} ${tag === 'label' ? `for="${id}"` : 'class="lab"'}>${esc(c.l)}</${tag}>${x}${c.a ? `<small>${c.a}</small>` : ''}</div>`;
  if (c.t === 'grupo') return `<h3 class="w grupo">${esc(c.l)}</h3>`;
  if (c.t === 'html') return `<div class="w" id="${id}">${c.v}</div>`;
  if (c.t === 'area') return env(`<textarea id="${id}" name="${c.n}" rows="3"${r}>${esc(v)}</textarea>`);
  if (c.t === 'lista') return env(`<select id="${id}" name="${c.n}"${r}>${c.r && c.o.length === 1 ? '' : `<option value="">${esc(c.nada || 'Elige una opción')}</option>`}${c.o.map(([k, t]) => `<option value="${esc(k)}"${String(k) === String(v) ? ' selected' : ''}>${esc(t)}</option>`).join('')}</select>`);
  if (c.t === 'si') return `<label class="palomita${c.w ? ' w' : ''}" data-campo="${c.n}"><input type="checkbox" name="${c.n}" id="${id}"${v ? ' checked' : ''}><span>${esc(c.l)}${c.a ? `<small>${c.a}</small>` : ''}</span></label>`;
  if (c.t === 'opcion' || c.t === 'forma') return env(`<div class="seg" role="radiogroup" aria-label="${esc(c.l)}">${(c.o || FORMAS).map(([k, t]) => `<label><input type="radio" name="${c.n}" value="${k}"${k === v ? ' checked' : ''}${r}><span>${t}</span></label>`).join('')}</div>`, 'span');
  if (c.t === 'dias') return env(`<div class="dias" role="group" aria-label="${esc(c.l)}">${DIAS.map((d) => `<label><input type="checkbox" name="${c.n}" value="${d}"${tieneDia(v, d) ? ' checked' : ''}><span>${d}</span></label>`).join('')}</div>`, 'span');
  if (c.t === 'dinero') return env(`<div class="dinero"><span>$</span><input id="${id}" name="${c.n}" type="number" inputmode="decimal" step="0.01" min="${c.min ?? 0}" value="${esc(v)}"${r} ${at}></div>`);
  const sug = c.sug ? `<datalist id="${id}-l">${c.sug.map((s) => `<option value="${esc(s)}">`).join('')}</datalist>` : '';
  return env(`<input id="${id}" name="${c.n}" type="${c.t || 'text'}" value="${esc(v)}"${r}${c.sug ? ` list="${id}-l"` : ''}${c.t === 'number' ? ' inputmode="numeric" step="1"' : ''} ${at}>${sug}`);
}
export function leer(form, campos) {
  const o = {}, f = new FormData(form);
  for (const c of campos) {
    if (c.t === 'grupo' || c.t === 'html') continue;
    if (c.t === 'si') { o[c.n] = f.has(c.n); continue; }
    if (c.t === 'dias') { o[c.n] = f.getAll(c.n).join(', ') || null; continue; }
    const v = String(f.get(c.n) ?? '').trim();
    o[c.n] = v === '' ? null : c.t === 'dinero' || c.t === 'number' ? Number(v) : v;
  }
  return o;
}
// guardar(valores, form) puede lanzar un Error: su mensaje se muestra en el formulario sin perder lo escrito.
export function formulario({ titulo, intro = '', campos, boton = 'Guardar', guardar, alCambiar, extra = '', ancho }) {
  const d = dialogo(titulo, `<form novalidate>${intro ? `<p class="intro">${intro}</p>` : ''}<div class="campos">${campos.map(campo).join('')}</div>${extra}<p class="error" role="alert" hidden></p><div class="pie"><button type="button" class="b" data-cerrar>Cancelar</button><button class="b p">${esc(boton)}</button></div></form>`, { ancho });
  const form = $('form', d), err = $('.error', d), btn = $('.pie .p', d);
  const cambia = (e) => alCambiar?.(form, e, leer(form, campos));
  form.addEventListener('input', cambia);
  cambia();
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    err.hidden = true;
    const malo = $$('input,select,textarea', form).find((x) => !x.closest('[hidden]') && !x.checkValidity());
    if (malo) {
      const l = malo.closest('[data-campo]')?.querySelector('label,.lab')?.textContent || 'un campo';
      err.textContent = malo.validity.valueMissing ? `Falta: ${l}.` : `Revisa ${l}: ${malo.validationMessage}`;
      err.hidden = false; malo.focus(); return;
    }
    btn.disabled = true; const t = btn.textContent; btn.textContent = 'Guardando…';
    try { const r = await guardar(leer(form, campos), form, d); if (r !== false) d.close(); }
    catch (x) { err.textContent = x.message; err.hidden = false; }
    finally { btn.disabled = false; btn.textContent = t; }
  });
  return d;
}
export const muestra = (form, n, si) => { const e = $(`[data-campo="${n}"]`, form); if (e) e.hidden = !si; };

// Foto reducida que se guarda junto al alumno: queda bajo los mismos permisos que sus datos.
export async function fotoChica(archivo) {
  const url = URL.createObjectURL(archivo);
  try {
    const im = new Image(); im.src = url;
    await im.decode().catch(() => { throw new Error('No se pudo leer la foto. Usa una imagen JPG o PNG.'); });
    const n = 160, c = Object.assign(document.createElement('canvas'), { width: n, height: n }), l = Math.min(im.naturalWidth, im.naturalHeight);
    c.getContext('2d').drawImage(im, (im.naturalWidth - l) / 2, (im.naturalHeight - l) / 2, l, l, 0, 0, n, n);
    return c.toDataURL('image/jpeg', 0.75);
  } finally { URL.revokeObjectURL(url); }
}
export function descargaCSV(nombre, filas) {
  const c = (v) => { const s = typeof v === 'number' ? String(v) : String(v ?? '').replace(/^([=+\-@\t\r])/, "'$1"); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob(['\ufeff', filas.map((f) => f.map(c).join(',')).join('\r\n')], { type: 'text/csv' })), download: nombre });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
