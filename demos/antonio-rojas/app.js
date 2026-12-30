// Rostro dividido en tercios: del nacimiento del cabello a las cejas, a la base de la nariz y al mentón
const CABELLO = 74, MENTON = 500;
const cejas = document.getElementById('cejas'), base = document.getElementById('base');
const $ = id => document.getElementById(id);
function dibujar() {
  const yc = 180 + cejas.value * 0.62, yn = 312 + base.value * 0.62;
  const Y = [CABELLO, yc, yn, MENTON], total = MENTON - CABELLO;
  $('bandas').innerHTML = [0, 1, 2].map(i => `<rect x="20" y="${Y[i]}" width="380" height="${Y[i + 1] - Y[i]}"/>`).join('');
  $('reglas').innerHTML = Y.map(y => `<line x1="6" x2="414" y1="${y}" y2="${y}"/>`).join('');
  $('ojos').setAttribute('transform', `translate(0 ${yc})`);
  $('nariz').setAttribute('d', `M196 ${yc + 44}C194 ${(yc + yn) / 2 + 14} 184 ${yn - 34} 176 ${yn - 16}C172 ${yn} 188 ${yn + 3} 196 ${yn - 4}C204 ${yn + 5} 216 ${yn + 5} 224 ${yn - 4}C232 ${yn + 3} 248 ${yn} 244 ${yn - 16}`);
  $('boca').setAttribute('transform', `translate(0 ${yn + (MENTON - yn) * 0.36})`);
  const p = [0, 1, 2].map(i => Math.round((Y[i + 1] - Y[i]) / total * 100)); p[2] = 100 - p[0] - p[1];
  $('tercios').innerHTML = ['Frente', 'Centro', 'Mentón'].map((n, i) => `<div><dt>${n}</dt><dd>${p[i]}%</dd></div>`).join('');
}
for (const r of [cejas, base]) r.addEventListener('input', dibujar);
dibujar();
