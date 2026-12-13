{
  const WA = 'https://wa.me/523311399111';
  const $ = (s, d = document) => d.querySelector(s);
  const $$ = (s, d = document) => [...d.querySelectorAll(s)];
  const enlaceWA = texto => WA + '?text=' + encodeURIComponent(texto);

  // Enlaces de WhatsApp con mensaje ya escrito
  $$('[data-wa]').forEach(a => {
    a.href = enlaceWA(a.dataset.wa);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  // Menú en celular
  const abrir = $('.abrir');
  const menu = $('#menu');
  const alternar = v => { menu.classList.toggle('abierto', v); abrir.setAttribute('aria-expanded', v); };
  abrir.addEventListener('click', () => alternar(!menu.classList.contains('abierto')));
  menu.addEventListener('click', () => alternar(false));
  addEventListener('keydown', e => { if (e.key === 'Escape') alternar(false); });

  // ---------- Horario ----------
  const semanas = $$('.semana');
  const cajaSemanas = $('#semanas');
  const filtros = $('#filtros');

  semanas.forEach((s, i) => {
    const titulo = $('h3', s).textContent;
    $$('section', s).forEach(dia => {
      const nombre = $('h4', dia).textContent.toLowerCase();
      $$('li', dia).forEach(li => {
        const hora = $('b', li).textContent;
        const clase = li.textContent.replace(hora, '').trim();
        const a = document.createElement('a');
        a.href = enlaceWA(`Hola, quiero reservar ${clase} el ${nombre} a las ${hora} (semana: ${titulo}).`);
        a.target = '_blank';
        a.rel = 'noopener';
        a.append(...li.childNodes);
        li.append(a);
      });
    });
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = titulo.includes(',') ? titulo.split(',')[0] : titulo;
    b.addEventListener('click', () => verSemana(i));
    cajaSemanas.append(b);
  });

  function verSemana(n) {
    semanas.forEach((s, i) => { s.hidden = i !== n; });
    $$('button', cajaSemanas).forEach((b, i) => b.setAttribute('aria-pressed', i === n));
  }

  function filtrar(f) {
    $$('button', filtros).forEach(b => b.setAttribute('aria-pressed', b.dataset.f === f));
    $$('.dias li').forEach(li => li.classList.toggle('fuera', f !== 'todas' && !li.classList.contains(f)));
  }

  // Abre la semana en curso; si ya pasaron todas, avisa que hay que confirmar
  const h = new Date();
  const hoy = [h.getFullYear(), String(h.getMonth() + 1).padStart(2, '0'), String(h.getDate()).padStart(2, '0')].join('-');
  const actual = semanas.findIndex(s => s.dataset.fin >= hoy);
  $('#aviso').hidden = actual !== -1;
  verSemana(Math.max(actual, 0));
  cajaSemanas.hidden = filtros.hidden = false;
  filtros.addEventListener('click', e => { if (e.target.dataset.f) filtrar(e.target.dataset.f); });
  $$('[data-ir]').forEach(a => a.addEventListener('click', () => filtrar(a.dataset.ir)));

  // ---------- Portada: el equilibrio entre las dos salas ----------
  const escena = $('#escena');
  const rango = $('#equilibrio');
  const sugerencia = $('#sugerencia');
  let tocado = false;

  function equilibrar(v) {
    escena.style.setProperty('--b', v);
    const [f, t] = v > 56 ? ['s', 'Hoy toca spinning: ver clases']
      : v < 44 ? ['y', 'Hoy toca yoga: ver clases']
      : ['todas', 'Un poco de ambas: ver horario'];
    if (sugerencia.dataset.ir !== f) { sugerencia.dataset.ir = f; sugerencia.textContent = t; }
  }
  rango.addEventListener('input', () => { tocado = true; equilibrar(+rango.value); });

  // Con mouse, la sala a la que te acercas gana espacio
  if (matchMedia('(hover:hover) and (min-width:761px)').matches) {
    escena.addEventListener('pointermove', e => {
      if (tocado) return;
      const r = escena.getBoundingClientRect();
      const v = Math.round(50 + (0.5 - (e.clientX - r.left) / r.width) * 26);
      rango.value = v;
      equilibrar(v);
    });
  }

  // ---------- Botón fijo en celular: aparece al pasar la portada ----------
  const vigia = new IntersectionObserver(([e]) => $('.flotante').classList.toggle('ver', !e.isIntersecting));
  vigia.observe($('.base > .boton'));
}
