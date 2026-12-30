// La luz del muro sigue al cursor
const muro = document.getElementById('muro');
if (!QUIETO) muro.addEventListener('pointermove', e => {
  const r = muro.getBoundingClientRect();
  muro.style.setProperty('--x', `${e.clientX - r.left}px`);
  muro.style.setProperty('--y', `${e.clientY - r.top}px`);
});

// Guía de tonos (aproximados en pantalla). Los dientes vecinos son A2.
const TONOS = [
  ['BL1', '#fbfbf8', 'Demasiado blanca: es lo primero que se ve.'],
  ['B1', '#f3ecd9', 'Cerca, pero todavía se nota más clara.'],
  ['A1', '#efe3c8', 'Casi. Un poco más cálida.'],
  ['A2', '#e8d5b0', 'Ya no se nota cuál es.'],
  ['A3', '#dfc495', 'Un poco oscura junto a las demás.'],
  ['A4', '#c9a56e', 'Muy oscura: llama la atención.'],
  ['C2', '#d3c4a2', 'Se ve gris entre los otros dientes.'],
  ['D3', '#dcc6a6', 'Un poco rojiza y apagada.'],
];
const forma = x => `M${x - 62} 96C${x - 58} 44 ${x + 58} 44 ${x + 62} 96C${x + 74} 150 ${x + 88} 214 ${x + 86} 304C${x + 86} 326 ${x + 72} 334 ${x + 52} 334C${x + 20} 330 ${x - 20} 330 ${x - 52} 334C${x - 72} 334 ${x - 86} 326 ${x - 86} 304C${x - 88} 214 ${x - 74} 150 ${x - 62} 96Z`;
const diente = (x, clase) => `<path class="${clase}" d="${forma(x)}" fill="#e8d5b0"/>
  <path d="${forma(x)}" fill="url(#borde)"/><path d="${forma(x)}" fill="url(#cuello)"/><path d="${forma(x)}" fill="url(#volumen)"/>
  <path d="M${x - 40} 130C${x - 50} 180 ${x - 54} 220 ${x - 52} 262" fill="none" stroke="#fff" stroke-width="13" stroke-linecap="round" opacity=".5" filter="url(#suave)"/>
  <path d="M${x + 22} 150C${x + 26} 200 ${x + 26} 240 ${x + 24} 280" fill="none" stroke="#fff" stroke-width="7" stroke-linecap="round" opacity=".28" filter="url(#suave)"/>`;
document.getElementById('dientes').innerHTML = `<defs>
  <linearGradient id="borde" x1="0" y1="0" x2="0" y2="1"><stop offset=".72" stop-color="#8ea3b8" stop-opacity="0"/><stop offset="1" stop-color="#8ea3b8" stop-opacity=".42"/></linearGradient>
  <linearGradient id="cuello" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#b5793a" stop-opacity=".34"/><stop offset=".34" stop-color="#b5793a" stop-opacity="0"/></linearGradient>
  <linearGradient id="volumen"><stop offset="0" stop-color="#4a3420" stop-opacity=".34"/><stop offset=".2" stop-color="#4a3420" stop-opacity="0"/><stop offset=".8" stop-color="#4a3420" stop-opacity="0"/><stop offset="1" stop-color="#4a3420" stop-opacity=".34"/></linearGradient>
  <filter id="suave" x="-200%" width="500%"><feGaussianBlur stdDeviation="5"/></filter></defs>
  <rect width="620" height="380" rx="4" fill="#2a1016"/>
  <path d="M0 0H620V120Q590 60 488 58Q412 66 399 156Q390 66 310 58Q230 66 221 156Q208 66 132 58Q30 60 0 120Z" fill="#d98a88"/>
  ${diente(132, '')}${diente(488, '')}${diente(310, 'carilla')}`;

const grupo = document.querySelector('.tonos');
grupo.innerHTML = TONOS.map(([n, c]) => `<button type="button" style="--c:${c}" data-tono="${n}">${n}</button>`).join('');
function elegir(nombre) {
  const [n, c, texto] = TONOS.find(t => t[0] === nombre);
  document.querySelector('.carilla').style.fill = c;
  document.getElementById('veredicto').textContent = texto;
  grupo.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', b.dataset.tono === n));
}
grupo.addEventListener('click', e => { const b = e.target.closest('button'); if (b) elegir(b.dataset.tono); });
elegir('BL1');
