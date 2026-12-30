// Media elipse: volumen = 2/3 · π · r² · altura. De ahí sale cuánto sobresale.
const base = document.getElementById('base'), ml = document.getElementById('ml'), corte = document.getElementById('corte');
const E = 38; // unidades del dibujo por cm
const cm = n => `${n.toFixed(1)} cm`;
function dibujar() {
  const b = +base.value, v = +ml.value, r = b / 2, h = 3 * v / (2 * Math.PI * r * r);
  const h0 = 3 * v / (2 * Math.PI * 36), x = 150, y = 230, R = r * E, P = h * E, X = x + P;
  document.getElementById('base-n').textContent = cm(b);
  document.getElementById('ml-n').textContent = `${v} ml`;
  corte.innerHTML = `<rect class="pared" x="0" y="0" width="${x}" height="460"/>
    <path class="cuerpo" d="M${x} ${y - R}A${P} ${R} 0 0 1 ${x} ${y + R}Z"/>
    <path class="ref" d="M${x} ${y - 6 * E}A${h0 * E} ${6 * E} 0 0 1 ${x} ${y + 6 * E}"/>
    <path class="cota" fill="none" d="M${x - 26} ${y - R}H${x - 10}M${x - 18} ${y - R}V${y + R}M${x - 26} ${y + R}H${x - 10}"/>
    <text x="${x - 34}" y="${y - 8}" text-anchor="end">Base</text><text x="${x - 34}" y="${y + 20}" text-anchor="end">${cm(b)}</text>
    <path class="cota" fill="none" d="M${x} ${y}H${X}M${X} ${y - 8}V${y + 8}"/>
    <text x="${X + 18}" y="${y - 6}">Sobresale</text><text x="${X + 18}" y="${y + 22}">${cm(h)}</text>
    <text x="684" y="438" text-anchor="end" style="font-size:18px;fill:#2272b0">Línea punteada: base de 12 cm</text>`;
}
for (const r of [base, ml]) r.addEventListener('input', dibujar);
dibujar();
