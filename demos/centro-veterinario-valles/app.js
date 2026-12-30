// 100 mascotas: se marcan 80, 20 o 5
const CARAS = `<symbol id="gato" viewBox="0 0 32 32"><path d="M4 3 10 8H22L28 3V17A12 12 0 0 1 4 17Z"/></symbol>
  <symbol id="perro" viewBox="0 0 32 32"><path d="M9 4H23C28 4 30 8 31 14L28 18 24 15V19A8 9 0 0 1 8 19V15L4 18 1 14C2 8 4 4 9 4Z"/></symbol>`;
const cien = document.getElementById('cien'), COLS = 14;
cien.innerHTML = CARAS + Array.from({ length: 100 }, (_, i) =>
  `<use href="#${(i * 7) % 5 < 2 ? 'gato' : 'perro'}" x="${(i % COLS) * 71 + 6}" y="${Math.floor(i / COLS) * 69 + 4}" width="60" height="60"/>`).join('');
const caras = [...cien.querySelectorAll('use')], botones = [...document.querySelectorAll('.grupos button')];
function marcar(g) {
  // Las 20 con efectos van al final, y las 5 hospitalizadas son parte de esas 20
  caras.forEach((c, i) => c.classList.toggle('si', g === 80 ? i < 80 : i >= 100 - g));
  cien.setAttribute('class', `g${g}`);
  botones.forEach(b => b.setAttribute('aria-pressed', Number(b.dataset.g) === g));
}
botones.forEach(b => b.addEventListener('click', () => marcar(Number(b.dataset.g))));
marcar(80);

// La bolsa de suero baja conforme avanzas en los pasos
const pasos = [...document.querySelectorAll('.quimio li')], liquido = document.getElementById('liquido');
function avanzar() {
  const linea = innerHeight * .62;
  const hechos = pasos.filter(p => p.getBoundingClientRect().top < linea);
  pasos.forEach(p => p.classList.toggle('hecho', hechos.includes(p)));
  liquido.style.transform = `translateY(${hechos.length / pasos.length * 205}px)`;
}
addEventListener('scroll', avanzar, { passive: true });
addEventListener('resize', avanzar);
avanzar();
