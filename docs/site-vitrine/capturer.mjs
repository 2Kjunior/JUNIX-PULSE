// Pilote un Chrome sans fenêtre (port 9333) : node piloter.mjs '[["aller",url],["toucher",texte],["photo",fichier],["texte"]]'
import { writeFileSync } from 'node:fs';

const actions = JSON.parse(process.argv[2]);
const pages = await (await fetch('http://127.0.0.1:9333/json/list')).json();
const page = pages.find((p) => p.type === 'page');
const ws = new WebSocket(page.webSocketDebuggerUrl);
await new Promise((ok) => ws.addEventListener('open', ok));
let id = 0;
const attentes = new Map();
ws.addEventListener('message', (m) => {
  const d = JSON.parse(m.data);
  if (d.id && attentes.has(d.id)) { attentes.get(d.id)(d); attentes.delete(d.id); }
});
const cdp = (method, params = {}) => new Promise((ok) => {
  attentes.set(++id, ok);
  ws.send(JSON.stringify({ id, method, params }));
});
const pause = (ms) => new Promise((ok) => setTimeout(ok, ms));
const js = async (expression) => (await cdp('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })).result?.result?.value;

await cdp('Emulation.setDeviceMetricsOverride', { width: 390, height: 844, deviceScaleFactor: 3, mobile: true });
await cdp('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value: 'dark' }] });

for (const [verbe, arg, rang = 0] of actions) {
  if (verbe === 'aller') { await cdp('Page.navigate', { url: arg }); await pause(4000); }
  if (verbe === 'attendre') await pause(arg);
  if (verbe === 'taille') await cdp('Emulation.setDeviceMetricsOverride', { width: arg[0], height: arg[1], deviceScaleFactor: 1, mobile: false });
  if (verbe === 'js') console.log(await js(arg));
  if (verbe === 'texte') console.log((await js('document.body.innerText')).replace(/\n+/g, ' | ').slice(0, 1500));
  if (verbe === 'clic') {
    const point = { x: arg[0], y: arg[1] };
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
    await pause(60);
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
    await pause(1500);
  }
  if (verbe === 'fermer') { // ferme les bulles de visite
    for (let n = 0; n < 4; n++) {
      const p = await js(`(() => { const e = [...document.querySelectorAll('body *')].filter((x) => x.textContent.trim() === 'Passer' && x.getBoundingClientRect().width > 0).pop(); if (!e) return null; const r = e.getBoundingClientRect(); return { x: r.x + r.width / 2, y: r.y + r.height / 2 }; })()`);
      if (!p) break;
      await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...p });
      await pause(60);
      await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...p });
      await pause(1500);
    }
  }
  if (verbe === 'toucher') {
    // le plus petit élément visible qui porte ce texte (ou ce libellé)
    const point = await js(`(() => {
      const t = ${JSON.stringify(arg)};
      const c = [...document.querySelectorAll('body *')].filter((e) => {
        const r = e.getBoundingClientRect();
        const s = (e.getAttribute('aria-label') || e.textContent || '').trim();
        return r.width > 0 && r.height > 0 && s === t && getComputedStyle(e).visibility !== 'hidden';
      });
      const feuilles = c.filter((e) => !c.some((f) => f !== e && e.contains(f)));
      const e = feuilles[${rang}];
      if (!e) return null;
      e.scrollIntoView({ block: 'center' });
      const r = e.getBoundingClientRect();
      return { x: r.x + r.width / 2, y: r.y + r.height / 2 };
    })()`);
    if (!point) { console.log('INTROUVABLE : ' + arg); break; }
    await cdp('Input.dispatchMouseEvent', { type: 'mouseMoved', ...point });
    await cdp('Input.dispatchMouseEvent', { type: 'mousePressed', button: 'left', clickCount: 1, ...point });
    await pause(60);
    await cdp('Input.dispatchMouseEvent', { type: 'mouseReleased', button: 'left', clickCount: 1, ...point });
    await pause(1500);
  }
  if (verbe === 'photo') {
    const r = await cdp('Page.captureScreenshot', { format: 'jpeg', quality: 88 });
    writeFileSync(arg, Buffer.from(r.result.data, 'base64'));
    console.log('photo ' + arg);
  }
}
ws.close();
