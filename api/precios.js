// Captura manual de precios para LudoTracker.
// GET  -> lista de juegos (de src/data/ml-catalog.json) con su último precio registrado.
// POST -> { prices: { slug: precio }, soldOut: [slug] } agrega un registro con la fecha de hoy (Ciudad de México)
//         y marca como no disponibles los juegos de soldOut (registrar un precio quita la marca)
//         a src/data/prices.json del repo LouisG97/ludotracker. Vercel reconstruye el sitio solo.
// Variables de entorno en Vercel (las pone el dueño, nunca van en el código):
//   PRECIOS_PASSWORD  contraseña de la página
//   GITHUB_TOKEN      token fine-grained con permiso Contents: read and write solo en ludotracker
const crypto = require('crypto');

const REPO = 'LouisG97/ludotracker';
const PRICES = 'src/data/prices.json';
const CATALOG = 'src/data/ml-catalog.json';
const GH = 'https://api.github.com';
const MIN_PRICE = 20;
const MAX_PRICE = 100000;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function sameText(a, b) {
  const x = crypto.createHash('sha256').update(String(a)).digest();
  const y = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(x, y);
}

function today() {
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Mexico_City' });
}

async function gh(path, opts = {}) {
  const res = await fetch(`${GH}/repos/${REPO}/contents/${path}`, {
    ...opts,
    headers: {
      Authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
      Accept: 'application/vnd.github+json',
      'X-GitHub-Api-Version': '2022-11-28',
      'User-Agent': 'preciosjuegos',
      ...(opts.headers || {}),
    },
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
}

async function readJson(path) {
  const r = await gh(path);
  if (r.status !== 200) throw new Error(`GitHub respondió ${r.status} al leer ${path}`);
  const text = Buffer.from(r.data.content, 'base64').toString('utf8');
  return { json: JSON.parse(text), sha: r.data.sha };
}

function send(res, status, body) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('X-Robots-Tag', 'noindex, nofollow');
  res.status(status).json(body);
}

module.exports = async (req, res) => {
  const { PRECIOS_PASSWORD, GITHUB_TOKEN } = process.env;
  if (!PRECIOS_PASSWORD || !GITHUB_TOKEN) {
    return send(res, 500, { error: 'Falta configurar PRECIOS_PASSWORD o GITHUB_TOKEN en Vercel.' });
  }
  const clave = req.headers['x-clave'] || '';
  if (!sameText(clave, PRECIOS_PASSWORD)) {
    await sleep(1000);
    return send(res, 401, { error: 'Contraseña incorrecta.' });
  }

  try {
    if (req.method === 'GET') {
      const [{ json: catalog }, { json: prices }] = await Promise.all([readJson(CATALOG), readJson(PRICES)]);
      const games = Object.entries(catalog.games || {})
        .map(([slug, g]) => {
          const hist = prices.games?.[slug] || [];
          return {
            slug,
            title: g.title || slug,
            url: `https://www.mercadolibre.com.mx/p/${g.id}`,
            image: g.image || null,
            last: hist[hist.length - 1] || null,
            soldOut: prices.soldOut?.[slug] || null,
            records: hist.length,
          };
        })
        .sort((a, b) => a.title.localeCompare(b.title, 'es'));
      return send(res, 200, { today: today(), games });
    }

    if (req.method === 'POST') {
      const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : req.body || {};
      const input = body.prices || {};
      const { json: catalog } = await readJson(CATALOG);
      const clean = {};
      for (const [slug, raw] of Object.entries(input)) {
        const n = Math.round(Number(raw));
        if (!catalog.games?.[slug]) return send(res, 400, { error: `Juego desconocido: ${slug}` });
        if (!Number.isFinite(n) || n < MIN_PRICE || n > MAX_PRICE) {
          return send(res, 400, { error: `Precio fuera de rango para ${catalog.games[slug].title || slug}: ${raw}` });
        }
        clean[slug] = n;
      }
      const out = [...new Set(Array.isArray(body.soldOut) ? body.soldOut : [])];
      for (const slug of out) {
        if (!Object.hasOwn(catalog.games || {}, slug)) return send(res, 400, { error: `Juego desconocido: ${slug}` });
        if (clean[slug]) return send(res, 400, { error: `${catalog.games[slug].title || slug} tiene precio y también está marcado como no disponible.` });
      }
      const count = Object.keys(clean).length;
      if (!count && !out.length) return send(res, 400, { error: 'No hay nada para guardar.' });

      const date = today();
      for (let attempt = 1; attempt <= 3; attempt++) {
        const { json: db, sha } = await readJson(PRICES);
        db.games ??= {};
        for (const [slug, price] of Object.entries(clean)) {
          const hist = (db.games[slug] || []).filter(([d]) => d !== date);
          hist.push([date, price]);
          db.games[slug] = hist;
          if (db.soldOut) delete db.soldOut[slug];
        }
        if (out.length) {
          db.soldOut ??= {};
          for (const slug of out) db.soldOut[slug] = date;
        }
        if (count) db.updated = date;
        const put = await gh(PRICES, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: `Precios a mano del ${date} (${count} juegos${out.length ? `, ${out.length} no disponibles` : ''})`,
            content: Buffer.from(JSON.stringify(db, null, 1) + '\n').toString('base64'),
            sha,
            committer: { name: 'ludotracker-precios', email: '41898282+github-actions[bot]@users.noreply.github.com' },
          }),
        });
        if (put.status === 200 || put.status === 201) return send(res, 200, { saved: count, soldOut: out.length, date });
        if (put.status !== 409 && put.status !== 422) {
          return send(res, 502, { error: `GitHub respondió ${put.status} al guardar.` });
        }
        await sleep(500 * attempt);
      }
      return send(res, 409, { error: 'Otro cambio se cruzó al guardar. Intenta de nuevo.' });
    }

    res.setHeader('Allow', 'GET, POST');
    return send(res, 405, { error: 'Método no permitido.' });
  } catch (e) {
    return send(res, 500, { error: e.message || 'Error inesperado.' });
  }
};
