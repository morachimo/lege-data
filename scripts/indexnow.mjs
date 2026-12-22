// Avisa a Bing y a los demás buscadores que usan IndexNow (Google no lo usa) qué páginas de Lege cambiaron.
// Sin dependencias: `node scripts/indexnow.mjs` avisa de las páginas que cambiaron ayer, según el mapa del sitio;
// con `todas` avisa de todas, y con `--prueba` solo las cuenta. IndexNow pide no avisar de páginas sin cambios.
const site = 'https://lege.pe';
const key = '02a42c2d9ad0384815f9bfb88d49e2e8'; // es pública: IndexNow la compara con la del archivo {clave}.txt del sitio
const args = process.argv.slice(2);

const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); };
const yesterday = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
const pages = [...(await get(`${site}/sitemap.xml`)).matchAll(/<loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?/g)];
const urls = pages.filter(([, , day]) => args.includes('todas') || day === yesterday).map(([, url]) => url);
console.log(`${urls.length} de ${pages.length} páginas`);
if (urls.length && !args.includes('--prueba')) {
  if ((await get(`${site}/${key}.txt`)).trim() !== key) throw new Error('La clave publicada en el sitio no es la misma');
  for (let i = 0; i < urls.length; i += 10000) {
    const r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: new URL(site).host, key, urlList: urls.slice(i, i + 10000) }),
    });
    if (!r.ok) throw new Error(`IndexNow respondió ${r.status}: ${await r.text()}`);
    console.log(`Aviso enviado (${r.status})`);
  }
}
