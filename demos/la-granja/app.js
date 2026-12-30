// Latido por especie. Rangos aproximados en reposo, para adultos sanos.
const ESPECIES = [
  { nombre: 'Perro', lpm: 90, rango: 'Un perro adulto en reposo va de 70 a 120 latidos, según su tamaño.', tono: 58 },
  { nombre: 'Gato', lpm: 130, rango: 'Un gato tranquilo ronda de 120 a 140 latidos. En consulta, por los nervios, puede subir.', tono: 74 },
  { nombre: 'Conejo', lpm: 240, rango: 'Un conejo va de 180 a 350 latidos: hasta cinco por segundo.', tono: 96 },
];
(() => {
  const lienzo = document.getElementById('trazo'), c = lienzo.getContext('2d'), emblema = document.querySelector('.emblema');
  const caja = document.querySelector('.especies'), oir = document.getElementById('oir');
  let especie = ESPECIES[0], ancho = 0, fase = 0, puntos = [], previo = 0, visible = true, audio = null, sonando = false;
  const VEL = 260; // pixeles por segundo

  // Un latido completo entre 0 y 1: onda P, pico QRS y onda T
  const g = (f, m, s) => Math.exp(-((f - m) ** 2) / (2 * s * s));
  const onda = f => .13 * g(f, .16, .03) - .16 * g(f, .27, .011) + g(f, .3, .012) - .28 * g(f, .335, .013) + .22 * g(f, .55, .05);

  function medir() {
    ancho = lienzo.clientWidth; const d = Math.min(2, devicePixelRatio || 1);
    lienzo.width = ancho * d; lienzo.height = 230 * d; c.setTransform(d, 0, 0, d, 0, 0);
    puntos = Array.from({ length: Math.ceil(ancho / 2) + 1 }, (_, i) => onda((i * 2 / VEL * especie.lpm / 60) % 1));
    pintar();
  }
  function pintar() {
    c.clearRect(0, 0, ancho, 230);
    c.strokeStyle = 'rgba(255,255,255,.09)'; c.lineWidth = 1; c.beginPath();
    for (let x = 0; x < ancho; x += 34) { c.moveTo(x, 0); c.lineTo(x, 230); }
    for (let y = 8; y < 230; y += 34) { c.moveTo(0, y); c.lineTo(ancho, y); }
    c.stroke();
    c.strokeStyle = '#ff9a6b'; c.lineWidth = 4; c.lineJoin = 'round'; c.beginPath();
    puntos.forEach((v, i) => c.lineTo(i * 2, 165 - v * 135)); c.stroke();
  }
  function golpe(cuando, tono, fuerza) {
    const o = audio.createOscillator(), v = audio.createGain();
    o.frequency.setValueAtTime(tono * 1.6, cuando); o.frequency.exponentialRampToValueAtTime(tono, cuando + .05);
    v.gain.setValueAtTime(.0001, cuando); v.gain.exponentialRampToValueAtTime(fuerza, cuando + .012); v.gain.exponentialRampToValueAtTime(.0001, cuando + .11);
    o.connect(v).connect(audio.destination); o.start(cuando); o.stop(cuando + .13);
  }
  function latir() {
    emblema.classList.remove('late'); void emblema.offsetWidth; emblema.classList.add('late');
    if (sonando) { golpe(audio.currentTime, especie.tono, .9); golpe(audio.currentTime + 60 / especie.lpm * .32, especie.tono * 1.25, .5); }
  }
  let resto = 0;
  function cuadro(ahora) {
    if (!visible) { previo = 0; return; }
    const dt = previo ? Math.min(.05, (ahora - previo) / 1000) : 0; previo = ahora;
    resto += VEL * dt / 2;
    for (; resto >= 1; resto--) {
      const antes = fase; fase = (fase + 2 / VEL * especie.lpm / 60) % 1;
      if (antes < .3 && fase >= .3) latir();
      puntos.push(onda(fase)); puntos.shift();
    }
    pintar(); requestAnimationFrame(cuadro);
  }
  function elegir(i) {
    especie = ESPECIES[i];
    [...caja.children].forEach((b, k) => b.setAttribute('aria-pressed', k === i));
    document.getElementById('lpm').textContent = especie.lpm;
    document.getElementById('rango').textContent = especie.rango;
    if (QUIETO) medir();
  }
  caja.innerHTML = ESPECIES.map(e => `<button type="button">${e.nombre}</button>`).join('');
  caja.addEventListener('click', e => { const i = [...caja.children].indexOf(e.target); if (i >= 0) elegir(i); });
  if (QUIETO) oir.hidden = true;
  oir.addEventListener('click', () => {
    audio ??= new AudioContext(); audio.resume(); sonando = !sonando;
    oir.setAttribute('aria-pressed', sonando); oir.textContent = sonando ? 'Silenciar' : 'Oír el latido';
  });
  elegir(0); medir(); addEventListener('resize', medir);
  if (!QUIETO) new IntersectionObserver(([e]) => { const antes = visible; visible = e.isIntersecting; if (visible && (!antes || !previo)) requestAnimationFrame(cuadro); }).observe(lienzo);
})();
