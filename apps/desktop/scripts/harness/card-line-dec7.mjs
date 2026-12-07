// PROBE, NEVER MERGE (FIX, Dec 7): prints one CARD line for the launch the environment asks for (the two gpu-page states, card or software; never what the card is). Exit 0 always.
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_REORG: '1' });
const { withHarness } = await import('../runtime-verify.mjs');
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
// IS THE CARD ON? (-r-): the browser's own gpu page says how it draws; only the two states and card-or-software are printed, never what the card is
export async function readCard(app) {
  const ev = (js) => app.evalJs(js);
    let how = { compositing: 'not read', raster: 'not read' };
    try {
      await app.cdp('Page.navigate', { url: 'chrome://gpu' });
      for (let i = 0; i < 20; i += 1) {
        await sleep(1000);
      how = await ev(`(() => { let t = ''; const walk = (n) => { if (n.nodeType === 3) t += n.textContent; if (n.shadowRoot) walk(n.shadowRoot); for (const c of n.childNodes || []) walk(c); if (n.nodeType === 1 && /^(LI|DIV|TR|P|H3)$/.test(n.tagName)) t += String.fromCharCode(10); }; walk(document.body); const at = (name) => { const i = t.indexOf(name); if (i < 0) return 'not found'; const rest = t.slice(i + name.length, i + name.length + 200).split(String.fromCharCode(10)).map((l) => l.split(':').join(' ').trim()).filter(Boolean); return (rest[0] || 'not found').slice(0, 60); }; return { compositing: at('Compositing'), raster: at('Rasterization'), page: location.protocol + ' ' + t.length + ' letters' }; })()`);
        if (how.compositing !== 'not found') break;
      }
    } catch (e) { how = { compositing: 'not read', raster: 'not read', why: String(e && e.message || e).slice(0, 80) }; }
    await app.goto('/');
    const webgl = await ev("(() => { const g = document.createElement('canvas').getContext('webgl'); if (!g) return 'none'; const x = g.getExtension('WEBGL_debug_renderer_info'); const r = String(x ? g.getParameter(x.UNMASKED_RENDERER_WEBGL) : g.getParameter(g.RENDERER)); return /swiftshader|llvmpipe|software|basic render/i.test(r) ? 'software' : 'a card'; })()");
    return { ...how, webgl };
}

await withHarness(async (app) => {
  const c = await readCard(app);
  console.log(`CARD window ${process.env.WS_HEADFUL === '1' ? 'visible' : 'headless'} | asked ${process.env.WS_PROBE_GPU === '1' ? 'card on (' + (process.env.WS_PROBE_GPU_FLAGS || 'no flag') + ')' : 'card off'} | compositing: ${c.compositing} | rasterization: ${c.raster} | webgl: ${c.webgl}`);
  return [];
});
