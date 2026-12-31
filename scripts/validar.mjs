// Comprueba que los datos sigan FORMATO.md. Sin dependencias: `node scripts/validar.mjs`.
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const errors = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);
const load = p => { try { return JSON.parse(readFileSync(p, 'utf8')); } catch (e) { fail(p, `no es JSON válido (${e.message})`); return null; } };
const isDate = s => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !isNaN(Date.parse(s));
const only = (obj, keys, where) => Object.keys(obj).forEach(k => { if (!keys.includes(k)) fail(where, `clave desconocida "${k}"`); });

// cada carpeta con norma.json es una ley
const works = readdirSync(root, { withFileTypes: true }).filter(d => d.isDirectory() && existsSync(join(root, d.name, 'norma.json'))).map(d => d.name);
for (const work of works) {
  const dir = join(root, work);
  const norma = load(join(dir, 'norma.json'));
  const modif = load(join(dir, 'modificatorias.json'));
  if (!norma || !modif) continue;

  const NORM_KINDS = ['constitucion', 'codigo', 'ley', 'ley-reforma', 'decreto-legislativo', 'decreto-ley', 'decreto-supremo', 'decreto-urgencia', 'resolucion-legislativa', 'sentencia-tc', 'ley-interpretativa'];
  for (const [k, n] of Object.entries(modif)) {
    const w = `${work}/modificatorias.json ${k}`;
    only(n, ['kind', 'label', 'title', 'published', 'approx'], w);
    if (!NORM_KINDS.includes(n.kind)) fail(w, `kind "${n.kind}" no es válido`);
    for (const f of ['label', 'title']) if (!n[f]) fail(w, `falta ${f}`);
    if (!isDate(n.published)) fail(w, `published "${n.published}" no es una fecha AAAA-MM-DD`);
  }

  // reglamentos: qué ley desarrollan, y qué norma los reemplazó o a cuál reemplazan
  for (const [k, d] of [['regulates', norma.regulates], ['replaces', norma.replaces], ['repealed.by', norma.repealed?.by]]) if (d && !works.includes(d)) fail(`${work}/norma.json`, `${k}: no existe la carpeta "${d}"`);
  if (norma.repealed && (!isDate(norma.repealed.from) || !norma.repealed.by)) fail(`${work}/norma.json`, 'repealed necesita from (una fecha) y by');

  if (norma.checked && !isDate(norma.checked)) fail(`${work}/norma.json`, 'checked no es una fecha AAAA-MM-DD');

  if (norma.about !== undefined && (typeof norma.about !== 'string' || !norma.about)) fail(`${work}/norma.json`, 'about debe ser un texto');
  // otras numeraciones de los mismos artículos (un texto único ordenado que los renumeró)
  // anexos en PDF: cada uno con su archivo en anexos/ y, si quedó sin efecto, desde cuándo y por qué norma
  for (const a of norma.annexes || []) {
    const w = `${work}/norma.json annexes ${a.id}`;
    only(a, ['id', 'name', 'title', 'file', 'source', 'note', 'until', 'norm'], w);
    if (!a.id || !a.name || !a.title || !a.source?.label || !a.source?.url) fail(w, 'faltan id, name, title o source (label y url)');
    if (!/^[a-z0-9-]+\.pdf$/.test(a.file || '') || !existsSync(join(root, work, 'anexos', a.file))) fail(w, `file: no existe anexos/${a.file}`);
    if ((a.until === undefined) !== (a.norm === undefined)) fail(w, 'until y norm van juntos');
    if (a.until !== undefined && !isDate(a.until)) fail(w, 'until no es una fecha AAAA-MM-DD');
    if (a.norm !== undefined && !modif[a.norm]) fail(w, `la norma "${a.norm}" no está en modificatorias.json`);
  }
  const numberings = norma.numbering || {};
  for (const [k, n] of Object.entries(numberings)) {
    only(n, ['label', 'title', 'present'], `${work}/norma.json numbering ${k}`);
    if (!n.label || !n.title) fail(`${work}/norma.json`, `numbering ${k}: faltan label o title`);
  }

  const listed = [], listedDisp = [];
  const walk = (nodes, w) => (nodes || []).forEach(n => {
    if (!['libro', 'seccion', 'titulo', 'capitulo', 'subcapitulo', 'disposiciones'].includes(n.kind)) fail(w, `${n.id}: kind "${n.kind}" no es válido`);
    if (!n.id || (n.kind !== 'disposiciones' && (!n.label || (!n.heading && !['titulo-preliminar', 'titulo-final'].includes(n.id))))) fail(w, `${n.id || '?'}: faltan id, label o heading`);
    only(n, ['id', 'kind', 'label', 'heading', 'note', 'articles', 'disposiciones', 'children'], `${w} ${n.id}`);
    (n.disposiciones || []).forEach(d => listedDisp.push(d));
    (n.articles || []).forEach(a => listed.push(String(a)));
    walk(n.children, w);
  });
  walk(norma.structure, `${work}/norma.json`);

  const usedNorms = new Set();
  const checkVersions = (vs, w) => {
    if (!Array.isArray(vs) || !vs.length) return fail(w, 'faltan versiones');
    let prev = '';
    vs.forEach((v, i) => {
      const wv = `${w} versión ${i + 1}`;
      only(v, ['from', 'norm', 'text', 'approx', 'status', 'note', 'heading', 'checked'], wv);
      if (!isDate(v.from)) fail(wv, `from "${v.from}" no es una fecha AAAA-MM-DD`);
      else if (v.from < prev) fail(wv, `from ${v.from} es anterior a la versión previa (${prev})`);
      prev = v.from || prev;
      if (!modif[v.norm]) fail(wv, `la norma "${v.norm}" no está en modificatorias.json`);
      usedNorms.add(v.norm);
      if (!Array.isArray(v.text) || v.text.some(t => typeof t !== 'string' || t !== t.trim() || !t)) fail(wv, 'text debe ser una lista de párrafos sin espacios sobrantes');
      if (v.status && !['void', 'restored', 'replaced', 'renumbered'].includes(v.status)) fail(wv, `status "${v.status}" no es válido`);
      if (v.checked && !isDate(v.checked)) fail(wv, 'checked no es una fecha');
      if (i === 0 && v.status) fail(wv, 'la primera versión no puede tener status');
    });
  };
  const checkParts = (parts, parentId, w) => (parts || []).forEach(p => {
    const wp = `${w} ${p.id}`;
    only(p, ['id', 'label', 'versions', 'parts'], wp);
    if (!p.id || !p.id.startsWith(parentId + '-')) fail(wp, `el id debe empezar por "${parentId}-"`);
    if (!p.label) fail(wp, 'falta label');
    checkVersions(p.versions, wp);
    checkParts(p.parts, p.id, w);
  });

  // lo que comparten los artículos y las disposiciones
  const checkProvision = (a, w) => {
    // cada id es el ancla de un pasaje en el sitio: no puede repetirse
    const ids = [], add = p => { ids.push(p.id); (p.parts || []).forEach(add); };
    add(a);
    if (a.closing) ids.push(a.closing.id);
    for (const id of new Set(ids.filter((x, i) => ids.indexOf(x) !== i))) fail(w, `el id "${id}" está repetido`);
    only(a, ['id', 'label', 'heading', 'numbers', 'versions', 'parts', 'closing', 'notes'], w);
    for (const [k, n] of Object.entries(a.numbers || {})) {
      if (!numberings[k]) fail(w, `numbers: "${k}" no está en numbering de norma.json`);
      if (typeof n !== 'string' || !n) fail(w, `numbers ${k}: el número debe ser un texto`);
    }
    if (a.heading) {
      only(a.heading, ['text', 'official', 'note', 'checked'], `${w} heading`);
      if (!a.heading.text || typeof a.heading.official !== 'boolean') fail(w, 'heading necesita text y official');
    }
    // un artículo sin texto propio antes de sus incisos (art. 13 de la Ley 29733) no lleva versions
    if (a.versions || !(a.parts || []).length) checkVersions(a.versions, w);
    // en un artículo con incisos, versions con todos los textos vacíos solo dice cuándo cambió la sumilla
    if (a.parts?.length && a.versions?.length && a.versions.every(v => v.text && !v.text.length)) {
      if (a.versions.length < 2 || a.versions.slice(1).some(v => !v.heading)) fail(w, 'si el artículo no tiene texto propio, cada versión después de la primera debe cambiar la sumilla (heading)');
    }
    checkParts(a.parts, a.id, w);
    if (a.closing) {
      const wc = `${w} closing`;
      only(a.closing, ['id', 'label', 'versions'], wc);
      if (!a.parts || !a.parts.length) fail(wc, 'closing solo tiene sentido en un artículo con incisos (parts)');
      if (a.closing.id !== `${a.id}-cierre`) fail(wc, `el id debería ser "${a.id}-cierre"`);
      if (a.closing.label !== 'Párrafo final') fail(wc, 'el label debería ser "Párrafo final"');
      checkVersions(a.closing.versions, wc);
    }
    (a.notes || []).forEach((n, i) => {
      if (!['interpretacion-autentica', 'nota'].includes(n.kind)) fail(w, `nota ${i + 1}: kind "${n.kind}" no es válido`);
      if (n.norm && !modif[n.norm]) fail(w, `nota ${i + 1}: la norma "${n.norm}" no está en modificatorias.json`);
      if (!n.text) fail(w, `nota ${i + 1}: falta text`);
    });
  };

  const files = readdirSync(join(dir, 'articulos')).filter(f => f.endsWith('.json'));
  const found = [];
  for (const f of files) {
    const w = `${work}/articulos/${f}`;
    const a = load(join(dir, 'articulos', f));
    if (!a) continue;
    const num = f.replace(/^articulo-|\.json$/g, '');
    found.push(num);
    checkProvision(a, w);
    if (a.id !== `art-${num}`) fail(w, `el id debería ser "art-${num}"`);
    // un artículo que un texto único ordenado no recogió lleva el número de la norma original: 37-a-dl-654 es «Artículo 37-A (DL 654)»
    // y 28-ley-27806 es «Artículo 28 (Ley 27806)»
    const [, base, kind, norm] = num.match(/^(.*?)(?:-(dl|ley)-(\d+))?$/);
    const label = `Artículo ${base.toUpperCase()}${norm ? ` (${kind === 'dl' ? 'DL' : 'Ley'} ${norm})` : ''}`;
    if (a.label !== label) fail(w, `el label debería ser "${label}"`);
    if (!listed.includes(num)) fail(w, 'no está listado en ningún capítulo de norma.json');
  }
  listed.filter(n => !found.includes(n)).forEach(n => fail(`${work}/norma.json`, `lista el artículo ${n}, pero falta articulos/articulo-${n}.json`));
  if (listed.length !== new Set(listed).size) fail(`${work}/norma.json`, 'hay artículos repetidos');
  const foundDisp = [], dispDir = join(dir, 'disposiciones');
  for (const f of existsSync(dispDir) ? readdirSync(dispDir).filter(f => f.endsWith('.json')) : []) {
    const w = `${work}/disposiciones/${f}`, name = f.replace(/\.json$/, '');
    const a = load(join(dispDir, f));
    if (!a) continue;
    foundDisp.push(name);
    checkProvision(a, w);
    if (a.id !== name) fail(w, `el id debería ser "${name}"`);
    if (!a.label) fail(w, 'falta label');
    if (!listedDisp.includes(name)) fail(w, 'no está listada en norma.json');
  }
  listedDisp.filter(n => !foundDisp.includes(n)).forEach(n => fail(`${work}/norma.json`, `lista ${n}, pero falta disposiciones/${n}.json`));
  if (listedDisp.length !== new Set(listedDisp).size) fail(`${work}/norma.json`, 'hay disposiciones repetidas');

  // correspondencias.json: qué artículo de la norma reemplazada estaba antes en el lugar de cada artículo
  if (norma.replaces) {
    const w = `${work}/correspondencias.json`, corr = load(join(dir, 'correspondencias.json'));
    if (corr) {
      const ids = base => {
        const all = new Set(), top = new Set(), add = p => { all.add(p.id); (p.parts || []).forEach(add); };
        for (const sub of ['articulos', 'disposiciones']) for (const f of existsSync(join(base, sub)) ? readdirSync(join(base, sub)).filter(f => f.endsWith('.json')) : []) {
          const a = load(join(base, sub, f));
          if (a) { top.add(a.id); add(a); }
        }
        return { all, top };
      };
      const now = ids(dir), old = ids(join(root, norma.replaces)), used = new Set();
      only(corr, ['norm', 'provisions', 'dropped'], w);
      if (corr.norm !== norma.replaces) fail(w, `norm debería ser "${norma.replaces}"`);
      for (const [id, c] of Object.entries(corr.provisions)) {
        only(c, ['change', 'from', 'note'], `${w} ${id}`);
        if (!now.top.has(id)) fail(w, `"${id}" no existe en ${work}`);
        if (!['nuevo', 'cambia', 'redaccion'].includes(c.change)) fail(w, `${id}: change "${c.change}" no es válido`);
        if ((c.change === 'nuevo') === !!c.from?.length) fail(w, `${id}: from va en todos los artículos, menos en los nuevos`);
        if (!c.note) fail(w, `${id}: falta note`);
        for (const o of c.from || []) { if (!old.all.has(o)) fail(w, `${id}: "${o}" no existe en ${norma.replaces}`); used.add(o.replace(/-inc-.*$/, '')); }
      }
      for (const id of now.top) if (!corr.provisions[id]) fail(w, `falta "${id}"`);
      for (const id of Object.keys(corr.dropped)) if (!old.top.has(id) || used.has(id)) fail(w, `dropped: "${id}" no existe en ${norma.replaces} o sí tiene correspondencia`);
      for (const id of old.top) if (!used.has(id) && !corr.dropped[id]) fail(w, `"${id}" de ${norma.replaces} no aparece ni en from ni en dropped`);
    }
  }
  console.log(`${work}: ${found.length} artículos, ${foundDisp.length} disposiciones y otros textos, ${Object.keys(modif).length} entradas en modificatorias.json`);
}

// revisado.json: hasta qué día se revisó El Peruano en busca de cambios. El sitio muestra esa fecha en cada artículo.
try {
  const { elPeruano } = JSON.parse(readFileSync(join(root, 'revisado.json'), 'utf8'));
  const valid = /^\d{4}-\d{2}-\d{2}$/.test(elPeruano) && new Date(elPeruano).toISOString().startsWith(elPeruano);
  if (!valid || elPeruano > new Date().toISOString().slice(0, 10)) fail('revisado.json', `elPeruano "${elPeruano}" no es una fecha válida o es futura`);
} catch (e) { fail('revisado.json', e.message); }

if (errors.length) { console.error(errors.map(e => '✗ ' + e).join('\n')); process.exit(1); }
console.log('✓ Todo en orden');
