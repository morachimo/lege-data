// Busca en El Peruano las normas y las sentencias de inconstitucionalidad que mencionan una ley de Lege.
// No decide nada ni toca los textos: deja una lista de candidatas para revisarlas una por una.
//   node scripts/vigilar.mjs [--desde AAAA-MM-DD] [--hasta AAAA-MM-DD] [--registro carpeta]
// Sin fechas revisa los últimos 7 días, porque algunas normas aparecen en el buscador con retraso. Con --registro guarda
// en esa carpeta candidatas.json (la lista) y vistas.json (lo ya revisado, para no repetirlo); sin él solo la muestra.
// Sin dependencias, salvo pdftotext (poppler-utils) para lo que El Peruano publica solo en PDF.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';

const site = 'https://busquedas.elperuano.pe';
const args = process.argv.slice(2), arg = name => { const i = args.indexOf(`--${name}`); return i < 0 ? '' : args[i + 1]; };
const lima = days => new Date(Date.now() - 5 * 3600e3 - days * 864e5).toISOString().slice(0, 10);
const until = arg('hasta') || lima(0), since = arg('desde') || lima(7), folder = arg('registro');
for (const d of [since, until]) if (!/^\d{4}-\d\d-\d\d$/.test(d)) throw new Error(`Fecha no válida: ${d}`);
const compact = d => d.replaceAll('-', '');
const warnings = [];

// NL: edición regular. EX: extraordinaria. Aparte se lee SE, las separatas especiales, que solo están en PDF.
const editions = ['NL', 'EX'];
const types = ['LEY', 'RESOLUCION LEGISLATIVA', 'DECRETO LEGISLATIVO', 'DECRETO DE URGENCIA', 'DECRETO SUPREMO', 'FE DE ERRATAS'];

// ---------- Leer El Peruano ----------
const wait = ms => new Promise(ok => setTimeout(ok, ms));
async function get(path, binary) {
  for (let n = 1; ; n++) {
    try {
      const r = await fetch(site + path, { signal: AbortSignal.timeout(40000) });
      if (r.status === 404) return null;
      if (!r.ok) throw new Error(`respuesta ${r.status}`);
      return binary ? Buffer.from(await r.arrayBuffer()) : await r.text();
    } catch (e) {
      if (n === 3) throw new Error(`${path}: ${e.message}`);
      await wait(n * 3000);
    }
  }
}
// De tres en tres, para no cargar el sitio.
async function each(list, fn) {
  const out = [], queue = list.map((x, i) => [x, i]);
  await Promise.all([1, 2, 3].map(async () => { for (let q; (q = queue.shift());) out[q[1]] = await fn(q[0]); }));
  return out;
}
const named = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const plain = html => html.replace(/<!--[\s\S]*?-->|<(style|script)[\s\S]*?<\/\1>/g, '').replace(/<\/(p|div|td|li|h\d)>|<br\s*\/?>/g, ' ').replace(/<[^>]+>/g, '')
  .replace(/&#x([\da-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16))).replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
  .replace(/&(amp|lt|gt|quot|apos|nbsp);/g, (_, n) => named[n]).replace(/\s+/g, ' ').trim();
const main = html => html.match(/<main[\s\S]*?<\/main>/)?.[0] || '';
const pdfPath = html => html.match(/\/api\/archivo\/file\/[^"'\\\s]+\.pdf/i)?.[0];
async function pdfText(path) {
  return execFileSync('pdftotext', ['-', '-'], { input: await get(path, true), encoding: 'utf8', maxBuffer: 1 << 28 });
}

async function list(edition, type) {
  const found = [];
  for (let start = 0; ; start += 20) {
    const m = main(await get(`/?start=${start}&tipoPublicacion=${edition}&ci=ONLY&fechaIni=${compact(since)}&fechaFin=${compact(until)}${type ? `&tipoDispositivo=${encodeURIComponent(type)}` : ''}`) || '');
    const total = m.replace(/<!--[\s\S]*?-->/g, '').match(/(\d+)\s*dispositivos? encontrados?/)?.[1];
    // Cada norma tiene tres enlaces: el tipo y el número, la sumilla y el botón para verla.
    for (const card of m.split(/(?=<a [^>]*href="\/dispositivo\/[^"]+"[^>]*><p)/).slice(1)) {
      const links = [...card.matchAll(/<a [^>]*href="\/dispositivo\/(\w+\/[\d-]+)"[^>]*>([\s\S]*?)<\/a>/g)];
      const [d, mo, y] = (card.match(/(\d\d)\.(\d\d)\.(\d{4})/) || []).slice(1);
      const [kind, number] = links[0][2].split(/<\/p>/).map(plain);
      found.push({ id: links[0][1], tipo: norm(kind).toUpperCase(), numero: (number || '').replace(/^N[°º.]*\s*/, ''), titulo: plain(links[1]?.[2] || ''), fecha: `${y}-${mo}-${d}` });
    }
    if (total === undefined && !/No hay resultados/.test(plain(m))) {
      warnings.push(`${edition} ${type || '(todas)'}: no se entendió la lista de El Peruano`);
      break;
    }
    if (start + 20 >= +(total || 0)) {
      if (found.length !== +(total || 0)) warnings.push(`${edition} ${type || '(todas)'}: El Peruano anuncia ${total} normas y se leyeron ${found.length}`);
      break;
    }
  }
  return found;
}

// ---------- Reconocer las leyes de Lege ----------
const norm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\bn\s?[°º.]+\s?[°º]?\s*(?=\d)/g, '').replace(/[“”«»]/g, '"').replace(/\s+/g, ' ');
const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
// Otros nombres con que las normas citan una ley: sobre todo, el decreto de su texto único ordenado.
const others = {
  'codigo-procesal-civil': ['010-93-jus'],
  'codigo-procesal-constitucional': ['codigo procesal constitucional'],
  'codigo-ejecucion-penal': ['003-2021-jus'],
  'codigo-tributario': ['133-2013-ef'],
  'dleg-1034': ['030-2019-pcm', '111-2024-pcm'],
  'dleg-728': ['003-97-tr'],
  'dleg-774': ['179-2004-ef'],
  'dleg-821': ['055-99-ef', 'ley del igv'],
  'ley-27444': ['004-2019-jus', '006-2026-jus'],
  'ley-27806': ['021-2019-jus'],
  'ley-30364': ['004-2020-mimp'],
};
const laws = readdirSync('.').filter(f => existsSync(`${f}/norma.json`)).map(f => ({ folder: f, ...JSON.parse(readFileSync(`${f}/norma.json`, 'utf8')) })).filter(l => !l.repealed);
const titles = laws.map(l => norm(l.title));
for (const law of laws) {
  const names = [...(others[law.folder] || [])], sub = norm(law.subtitle || '');
  // La Constitución se cita en casi todas las normas: solo cuenta cuando se la reforma.
  if (law.folder === 'constitucion') names.push('ley de reforma constitucional', 'reforma de la constitucion', 'modifica la constitucion', 'articulos? [^.;]{1,80} de la constitucion politica del peru, en los siguientes');
  else {
    const title = norm(law.title), longer = titles.filter(t => t !== title && t.startsWith(`${title} `)).map(t => escape(t.slice(title.length)));
    names.push(escape(title) + (longer.length ? `(?!${longer.join('|')})` : ''));
    for (const [, kind, n] of sub.matchAll(/(ley|decreto legislativo|decreto supremo|resolucion legislativa del congreso) (\d[\w-]*)/g))
      names.push(kind === 'decreto legislativo' ? `(?:decreto legislativo|d\\. ?leg\\.) ${n}\\b` : kind === 'ley' ? `ley ${n.slice(0, -3)}[. ]?${n.slice(-3)}\\b` : `\\b${n}\\b`);
  }
  law.re = new RegExp(names.join('|'), 'g');
  law.known = new Set(Object.keys(JSON.parse(readFileSync(`${law.folder}/modificatorias.json`, 'utf8'))));
}
const verb = /modific|incorpor|derog|sustituy|sustitui|adicion|dejar? sin efecto|inconstitucional|rectific|dice:/;
function mentions(text, key) {
  const clean = norm(text), out = {};
  for (const law of laws) {
    const hits = [...clean.matchAll(law.re)];
    if (!hits.length) continue;
    const around = h => clean.slice(Math.max(0, h.index - 160), h.index + 160);
    // La última mención con un verbo de cambio suele estar en la parte que dispone, no en los considerandos.
    const strong = hits.findLast(h => verb.test(around(h)));
    out[law.folder] = { cambio: !!strong, ...(law.known.has(key) && { registrada: true }), extracto: around(strong || hits[0]).trim() };
  }
  return out;
}
const prefix = { LEY: 'ley', 'RESOLUCION LEGISLATIVA': 'rl', 'DECRETO LEGISLATIVO': 'dleg', 'DECRETO DE URGENCIA': 'du', 'DECRETO SUPREMO': 'ds' };
const keyOf = x => prefix[x.tipo] ? `${prefix[x.tipo]}-${x.numero.toLowerCase()}` : '';

// ---------- Revisar ----------
const read = (file, empty) => folder && existsSync(`${folder}/${file}`) ? JSON.parse(readFileSync(`${folder}/${file}`, 'utf8')) : empty;
const seen = read('vistas.json', {}), candidates = read('candidatas.json', []), fresh = [];

// En las separatas El Peruano no filtra por tipo: se piden todas y se descartan las demás (ordenanzas, resoluciones).
const lists = await each([...editions.flatMap(e => types.map(t => [e, t])), ['SE', '']], ([e, t]) => list(e, t));
// Ninguna semana pasa sin normas: si no hay ni una, cambió la página de El Peruano.
if (!lists.some(l => l.length)) throw new Error('No se pudo leer ninguna norma: quizá cambió la página de El Peruano');
const all = [...new Map(lists.flat().filter(x => types.includes(x.tipo)).map(x => [x.id, x])).values()];
await each(all.filter(x => !seen[x.id]), async x => {
  const page = await get(`/dispositivo/${x.id}`) || '';
  let text = plain(main(page));
  // Las separatas no traen texto, y algunas páginas traen el de toda la edición: en ambos casos se lee el PDF de la norma.
  if (text.length < 800 || text.length > 300000) {
    const path = pdfPath(page);
    if (path) text = (await pdfText(path)).replace(/-\n(?=[a-záéíóúñ])/g, '').replace(/\s+/g, ' ');
    if (text.length < 300) { warnings.push(`${x.id} (${x.tipo} ${x.numero}): no se pudo leer el texto`); return; }
  }
  const leyes = mentions(`${x.titulo} . ${text}`, keyOf(x));
  if (Object.keys(leyes).length) fresh.push({ ...x, url: `${site}/dispositivo/${x.id}`, hallada: lima(0), leyes });
  seen[x.id] = { fecha: x.fecha, tipo: x.tipo, numero: x.numero };
});

// Las sentencias de inconstitucionalidad salen en el cuadernillo Procesos Constitucionales, entre muchos amparos.
const days = []; for (let t = Date.parse(since); t <= Date.parse(until); t += 864e5) days.push(new Date(t).toISOString().slice(0, 10));
await each(days.filter(d => !seen[`PC/${d}`]), async d => {
  const path = pdfPath(await get(`/cuadernillo/PC/${compact(d)}`) || '');
  if (!path) return; // no todos los días hay cuadernillo
  const text = await pdfText(path), heads = [...text.matchAll(/PROCESOS? DE INCONSTITUCIONALIDAD[\s\S]{0,200}?Expedientes? (?:N[.°º ]*)?(\d{5}-\d{4}-[PA]I\/TC)/g)];
  heads.forEach((h, i) => {
    const id = `PC/${compact(d)}/${h[1]}`;
    if (seen[id]) return;
    const leyes = mentions(text.slice(h.index, heads[i + 1]?.index).replace(/-\n(?=[a-záéíóúñ])/g, ''), `tc-${h[1].slice(0, 10)}`);
    if (Object.keys(leyes).length) fresh.push({ id, tipo: 'SENTENCIA TC', numero: h[1], titulo: 'Proceso de inconstitucionalidad', fecha: d, url: `${site}/cuadernillo/PC/${compact(d)}`, hallada: lima(0), leyes });
    seen[id] = { fecha: d, tipo: 'SENTENCIA TC', numero: h[1] };
  });
  seen[`PC/${d}`] = { fecha: d };
});

// Las leyes y las resoluciones legislativas comparten numeración: un salto puede ser una ley que no se encontró.
const numbers = [...new Set(Object.values(seen).filter(x => x.tipo === 'LEY' || x.tipo === 'RESOLUCION LEGISLATIVA').flatMap(x => x.numero.match(/\b3\d{4}\b/g) || []).map(Number))].sort((a, b) => a - b);
const gaps = []; for (let n = numbers[0]; n < numbers.at(-1); n++) if (!numbers.includes(n)) gaps.push(n);
if (gaps.length) warnings.push(`Números de ley sin encontrar: ${gaps.join(', ')} (pueden no haberse publicado todavía)`);

// ---------- Mostrar y guardar ----------
fresh.sort((a, b) => a.fecha.localeCompare(b.fecha) || a.id.localeCompare(b.id));
const changes = c => Object.entries(c.leyes).filter(([, l]) => l.cambio).map(([f, l]) => f + (l.registrada ? ' (ya en Lege)' : ''));
console.log(`El Peruano, ${since} a ${until}: ${all.length} normas, ${fresh.length} candidatas nuevas, ${fresh.filter(c => changes(c).length).length} con señales de cambio\n`);
for (const c of fresh) console.log(`${changes(c).length ? '●' : '○'} ${c.fecha} ${c.tipo} ${c.numero}: ${changes(c).join(', ') || `solo menciona ${Object.keys(c.leyes).join(', ')}`}\n  ${c.url}`);
for (const w of warnings) console.log(process.env.GITHUB_ACTIONS ? `::warning::${w}` : `⚠ ${w}`);
if (folder) {
  mkdirSync(folder, { recursive: true });
  const sorted = Object.fromEntries(Object.entries(seen).sort(([a], [b]) => a.localeCompare(b)));
  writeFileSync(`${folder}/vistas.json`, `${JSON.stringify(sorted, null, 1)}\n`);
  writeFileSync(`${folder}/candidatas.json`, `${JSON.stringify([...candidates, ...fresh], null, 2)}\n`);
  writeFileSync(`${folder}/estado.json`, `${JSON.stringify({ revisado: new Date().toISOString(), desde: since, hasta: until, avisos: warnings }, null, 2)}\n`);
}
