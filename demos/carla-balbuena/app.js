// Corte de encía y hueso. Los estados 1 a 4 se animan en estilos.css con [data-paso].
const corte = document.getElementById('corte');
const vecino = x => `<path d="M${x - 58} 232C${x - 70} 150 ${x - 66} 96 ${x - 44} 84C${x - 22} 74 ${x - 14} 94 ${x} 94C${x + 14} 94 ${x + 22} 74 ${x + 44} 84C${x + 66} 96 ${x + 70} 150 ${x + 58} 232C${x + 48} 330 ${x + 30} 420 ${x + 8} 446C${x - 4} 456 ${x - 10} 448 ${x - 14} 436C${x - 32} 400 ${x - 48} 330 ${x - 58} 232Z" fill="#fff6e6" stroke="#e8cfae" stroke-width="2"/>`;
const poros = Array.from({ length: 46 }, (_, i) => `<circle cx="${(i * 97) % 440}" cy="${306 + ((i * 61) % 208)}" r="${2 + (i % 4)}"/>`).join('');
const rosca = Array.from({ length: 9 }, (_, i) => {
  const y = 268 + i * 18, a = 31 - i * 1.7;
  return `<path d="M${220 - a} ${y + 7}L${220 + a} ${y - 1}" stroke="#6d7680" stroke-width="5" stroke-linecap="round"/>`;
}).join('');
corte.innerHTML = `<rect width="440" height="520" fill="#7d2239"/>
  <path d="M0 286Q110 268 160 288Q220 306 280 288Q330 268 440 286V520H0Z" fill="#f0d9b5"/><g fill="#d9b98a">${poros}</g>
  <path d="M0 214Q60 196 110 214Q160 238 220 240Q280 238 330 214Q380 196 440 214V292Q330 276 280 294Q220 312 160 294Q110 276 0 292Z" fill="#f79c98"/>
  ${vecino(40)}${vecino(400)}
  <path class="hueco" d="M162 232C150 150 154 96 176 84C198 74 206 94 220 94C234 94 242 74 264 84C286 96 290 150 278 232" fill="none" stroke="#ffc9c4" stroke-width="3" stroke-dasharray="7 8"/>
  <path class="union" d="M178 262H262L250 440Q220 466 190 440Z" fill="#fff3d9" stroke="#e0a13e" stroke-width="3" stroke-dasharray="2 9" stroke-linecap="round"/>
  <g class="tornillo"><path d="M192 246H248L238 424Q220 446 202 424Z" fill="#aeb8c2"/><path d="M200 246H212L212 430Q204 428 202 420Z" fill="#dfe6ec"/>${rosca}<rect x="204" y="222" width="32" height="26" rx="4" fill="#8d98a3"/></g>
  <g class="corona"><path d="M164 234C150 150 154 96 176 84C198 74 206 94 220 94C234 94 242 74 264 84C286 96 290 150 276 234Q220 250 164 234Z" fill="#fff" stroke="#e8cfae" stroke-width="2"/><path d="M178 116Q170 160 178 204" fill="none" stroke="#ffe9d6" stroke-width="8" stroke-linecap="round"/></g>`;

const ETAPAS = ['El espacio del diente que falta', 'El implante, dentro del hueso', 'El hueso se une al implante', 'La corona, sobre el implante'];
const pasos = [...document.querySelectorAll('.pasos li')];
function marcar(n) {
  corte.dataset.paso = n;
  document.getElementById('etapa').textContent = ETAPAS[n - 1];
  pasos.forEach(p => p.classList.toggle('activo', p.dataset.paso === String(n)));
}
// El paso activo es el último cuyo inicio ya cruzó la línea de lectura
function leer() {
  const linea = innerHeight * (innerWidth <= 860 ? .78 : .62);
  const vistos = pasos.filter(p => p.getBoundingClientRect().top < linea).length;
  const n = Math.max(1, vistos);
  if (corte.dataset.paso !== String(n) || !document.querySelector('.pasos .activo')) marcar(n);
}
addEventListener('scroll', leer, { passive: true });
addEventListener('resize', leer);
leer();
