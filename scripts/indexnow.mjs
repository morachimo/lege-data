// Avisa a Bing y a los demás buscadores que usan IndexNow (Google no lo usa) qué páginas de Lege cambiaron.
// Sin dependencias: `node scripts/indexnow.mjs` avisa de las páginas que cambiaron desde el último aviso y hasta ayer,
// según el mapa del sitio; con `todas` avisa de todas, y con `--prueba` solo las cuenta. IndexNow pide no avisar de
// páginas sin cambios. Con `cambios <antes> <después>` avisa solo de las páginas cuyos archivos cambiaron entre esos dos
// commits, después de esperar a que el sitio publique los textos nuevos. El día del último aviso llega en DESDE (AAAA-MM-DD); si falta, avisa de todo lo anterior a hoy.
import { execFileSync } from 'node:child_process';

const site = 'https://lege.pe';
const key = '02a42c2d9ad0384815f9bfb88d49e2e8'; // es pública: IndexNow la compara con la del archivo {clave}.txt del sitio
const args = process.argv.slice(2);

const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); };
const today = new Date().toISOString().slice(0, 10), since = process.env.DESDE || '';
const wait = ms => new Promise(ok => setTimeout(ok, ms));

// Las direcciones de los archivos que cambiaron: la página de cada artículo y, de cada ley, su portada y sus reformas.
function changedPages([before, after]) {
  const files = execFileSync('git', ['diff', '--name-only', '--no-renames', before, after], { encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n');
  const articles = files.map(f => f.match(/^([a-z0-9-]+)\/(?:articulos|disposiciones)\/([a-z0-9-]+)\.json$/)).filter(Boolean);
  const laws = new Set([...articles.map(m => m[1]), ...files.map(f => f.match(/^([a-z0-9-]+)\/(?:norma|modificatorias|correspondencias)\.json$/)?.[1]).filter(Boolean)]);
  return [...articles.map(m => `${site}/${m[1]}/${m[2]}/`), ...[...laws].flatMap(l => [`${site}/${l}/`, `${site}/${l}/reformas/`])];
}
// Espera hasta 20 minutos a que alguna de las primeras páginas se vea distinta: el sitio se publica entero de una vez.
async function published(list) {
  const look = () => Promise.all(list.slice(0, 3).map(async url => { const r = await fetch(url); return r.ok ? r.text() : `${r.status}`; }));
  const old = await look();
  for (let n = 0; n < 40; n++) {
    await wait(30000);
    if ((await look()).some((text, i) => text !== old[i] && !/^5\d\d$/.test(text))) return true;
  }
  return false;
}
const changed = args[0] === 'cambios' && changedPages(args.slice(1));
if (changed && !changed.length) { console.log('No cambió ningún texto'); process.exit(); }
if (changed && !await published(changed)) { console.log('El sitio no mostró los cambios en 20 minutos: quedan para el aviso diario'); process.exit(); }

const pages = [...(await get(`${site}/sitemap.xml`)).matchAll(/<loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?/g)];
const urls = pages.filter(([, url, day]) => changed ? changed.includes(url) : args.includes('todas') || (day >= since && day < today)).map(([, url]) => url);
console.log(`${urls.length} de ${pages.length} páginas`);
if (urls.length && !args.includes('--prueba')) {
  if ((await get(`${site}/${key}.txt`)).trim() !== key) throw new Error('La clave publicada en el sitio no es la misma');
  for (let i = 0; i < urls.length; i += 10000) {
    const send = () => fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(site).host, key, urlList: urls.slice(i, i + 10000) }),
    });
    let r = await send(), answer = await r.text();
    // la primera vez, IndexNow tarda en comprobar la clave y pide volver a intentarlo
    for (let n = 1; n < 6 && answer.includes('SiteVerificationNotCompleted'); n++) {
      console.log('IndexNow todavía comprueba la clave; nuevo intento en un minuto');
      await wait(60000);
      r = await send(); answer = await r.text();
    }
    if (!r.ok) throw new Error(`IndexNow respondió ${r.status}: ${answer}`);
    console.log(`Aviso enviado (${r.status})`);
  }
}
