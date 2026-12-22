// Avisa a Bing y a los demás buscadores que usan IndexNow (Google no lo usa) qué páginas de Lege cambiaron.
// Sin dependencias: `node scripts/indexnow.mjs` avisa de las páginas que cambiaron desde el último aviso y hasta ayer,
// según el mapa del sitio; con `todas` avisa de todas, y con `--prueba` solo las cuenta. IndexNow pide no avisar de
// páginas sin cambios. El día del último aviso llega en DESDE (AAAA-MM-DD); si falta, avisa de todo lo anterior a hoy.
const site = 'https://lege.pe';
const key = '02a42c2d9ad0384815f9bfb88d49e2e8'; // es pública: IndexNow la compara con la del archivo {clave}.txt del sitio
const args = process.argv.slice(2);

const get = async url => { const r = await fetch(url); if (!r.ok) throw new Error(`${url}: ${r.status}`); return r.text(); };
const today = new Date().toISOString().slice(0, 10), since = process.env.DESDE || '';
const pages = [...(await get(`${site}/sitemap.xml`)).matchAll(/<loc>(.*?)<\/loc>(?:<lastmod>(.*?)<\/lastmod>)?/g)];
const urls = pages.filter(([, , day]) => args.includes('todas') || (day >= since && day < today)).map(([, url]) => url);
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
      await new Promise(ok => setTimeout(ok, 60000));
      r = await send(); answer = await r.text();
    }
    if (!r.ok) throw new Error(`IndexNow respondió ${r.status}: ${answer}`);
    console.log(`Aviso enviado (${r.status})`);
  }
}
