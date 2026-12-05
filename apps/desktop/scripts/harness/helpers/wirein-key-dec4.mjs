// PROBE, NEVER MERGE (Fable, Dec 4, 10:41 pm: on Nick's PC a Wire In key costs about 41 ms against Draft's 10.6; take one thing away at a time and say what the 30 ms is).
// Flux, 2560x1440, a 20,000-word page, the caret at its end, 120 keys 90 ms apart, three rounds, the variants taken in turn on one machine so its drift falls on all alike. For each round:
//   KEY    keydown to the second frame after beforeinput (the same clock as the earlier probes; hosted, advisory: no GPU there)
//   MAIN   the main thread's own time per key over the same 120 keys (CDP Performance metrics: all tasks, script, style, layout; "rest" is mostly paint)
// Each take-away is read back from the computed style, so one that did not land fails the file rather than passing for "no difference".
Object.assign(process.env, { WS_ARBOR2: 'default', WS_MACHINA2: 'default', WS_FLUX3: 'default', WS_REORG: '1', WS_PLACE: '1' });
import { execFileSync } from 'node:child_process';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const q = (s) => JSON.stringify(s);
const VOCAB = 'the writer kept going past midnight and a quiet river ran under window of room where she had left her coat'.split(' ');
const words = (total) => { const out = []; let n = 0, i = 0; while (n < total) { const len = Math.min(60, total - n); out.push(Array.from({ length: len }, () => VOCAB[(i += 7) % VOCAB.length]).join(' ')); n += len; } return out.join('\n'); };
const KEYS = `(() => { const m = window.__k = []; const f1 = window.__f1 = []; let t0 = 0; addEventListener('keydown', () => { t0 = performance.now(); }, true); addEventListener('beforeinput', () => { const s = t0; requestAnimationFrame(() => { f1.push(performance.now() - s); requestAnimationFrame(() => m.push(performance.now() - s)); }); }, true); return true; })()`;

const ED = ":root[data-wirein][data-theme='flux'][data-flux3-jacked] .mode-pagecol[data-zoom='true'] .forward-only-editor";
const st = (sel, prop) => `(() => { const e = document.querySelector(${q(sel)}); return e ? getComputedStyle(e).${prop} : 'absent'; })()`;
// WHAT ELSE WAS BUSY (Fable, Dec 5, 3:12 am). On the box only: CPU seconds used by other work while the keys were typed. Only dev work is named (a lane's node tool, browsers, claude); everything
// else is one figure, so no list of the PC's programs ever lands in a log.
const PS = [
  '$n=@{}',
  "Get-CimInstance Win32_Process -Filter \"Name='node.exe'\" | ForEach-Object { $c=\"$($_.CommandLine)\"; $lane=''; if ($c -match 'lanes[\\/]([A-Za-z0-9_-]+)') { $lane=$matches[1] }; $tool=''; if ($c -match '(tsc|vite|esbuild|seed-guard|c13-standing|run-suite|runtime-verify|pnpm)') { $tool=$matches[1] }; $n[[int]$_.ProcessId]=(\"$lane $tool\").Trim() }",
  "Get-Process | Where-Object { $_.CPU -ne $null } | ForEach-Object { '{0}|{1}|{2:F2}|{3}' -f $_.Id, $_.ProcessName, $_.CPU, $n[[int]$_.Id] }",
].join('; ');
const cpuNow = () => {
  if (process.platform !== 'win32') return null;
  try {
    const out = new Map();
    for (const l of execFileSync('powershell.exe', ['-NoProfile', '-NonInteractive', '-Command', PS], { encoding: 'utf8', timeout: 30000 }).split(/\r?\n/)) { const [id, name, cpu, tag] = l.split('|'); if (name && name !== 'powershell') out.set(id, { name, cpu: Number(cpu), tag: tag || '' }); }
    return { at: Date.now(), out };
  } catch { return null; }
};
const busy = (a, b) => {
  if (!a || !b) return 'not read';
  const sum = new Map();
  for (const [id, p] of b.out) {
    const d = p.cpu - (a.out.get(id)?.cpu || 0);
    if (!(d > 0)) continue;
    const k = p.name === 'node' ? ('node ' + p.tag).trim() : /^(chrome|msedge|electron)$/i.test(p.name) ? 'browsers' : /^claude$/i.test(p.name) ? 'claude' : 'all else';
    sum.set(k, (sum.get(k) || 0) + d);
  }
  return 'over ' + ((b.at - a.at) / 1000).toFixed(0) + ' s: ' + ([...sum].filter(([, v]) => v >= 0.1).sort((x, y) => y[1] - x[1]).map(([k, v]) => k + ' ' + v.toFixed(1) + ' cpu-s').join(', ') || 'nothing');
};

// what each take-away removes (css put in after the page stands), and the read that proves it is gone
export const TAKE = {
  gradient: { css: `html${ED}{ background-image:none !important; -webkit-background-clip:border-box !important; background-clip:border-box !important; color:#E8F6FA !important; }`, read: st('.forward-only-editor', 'backgroundImage'), gone: ['none'] },
  clip: { css: `html${ED}{ clip-path:none !important; }`, read: st('.forward-only-editor', 'clipPath'), gone: ['none'] },
  band: { css: "html .desk-frame-stage--prose .mode-pagecol[data-zoom='true']{ -webkit-mask-image:none !important; mask-image:none !important; }", read: st(".mode-pagecol[data-zoom='true']", 'maskImage'), gone: ['none'] },
  zoom: { css: "html .desk-frame-stage--prose .mode-pagecol[data-zoom='true'] .mode-page{ transform:none !important; }", read: st('.mode-page', 'transform'), gone: ['none'] },
  corridor: { css: 'html .flux3-corridor{ display:none !important; }', read: st('.flux3-corridor', 'display'), gone: ['none'] },
  caret: { css: 'html .flux-block-caret{ display:none !important; }', read: st('.flux-block-caret', 'display'), gone: ['none', 'absent'] },
  motion: { css: 'html .flux3-corridor .flux3-cor-frame{ animation:none !important; will-change:auto !important; }', read: st('.flux3-cor-frame', 'animationName'), gone: ['none'] },
  frames: { css: 'html .flux3-corridor .flux3-cor-frame{ display:none !important; }', read: st('.flux3-cor-frame', 'display'), gone: ['none'] },
  glow: { css: 'html .flux3-corridor .flux3-cor-glow{ display:none !important; }', read: st('.flux3-cor-glow', 'display'), gone: ['none'] },
  lane: { css: 'html .flux3-corridor .flux3-cor-lane{ display:none !important; }', read: st('.flux3-cor-lane', 'display'), gone: ['none'] },
  rails: { css: 'html .flux3-corridor .flux3-cor-rails{ display:none !important; }', read: st('.flux3-cor-rails', 'display'), gone: ['none'] },
  fluxcss: { css: 'html .flux3-corridor{ display:none !important; }', js: "document.documentElement.setAttribute('data-theme', 'none'); null", read: "document.documentElement.getAttribute('data-theme')", gone: ['none'] },
  anim: { css: 'html *, html *::before, html *::after{ animation:none !important; transition:none !important; }', js: "document.getAnimations().forEach((a) => a.cancel()); null", read: "String(document.getAnimations().filter((a) => a.playState === 'running').length)", gone: ['0'] },
  shadows: { css: 'html *, html *::before, html *::after{ text-shadow:none !important; box-shadow:none !important; filter:none !important; backdrop-filter:none !important; mix-blend-mode:normal !important; }', read: st('.flux-block-caret', 'boxShadow'), gone: ['none', 'absent'] },
  around: { css: 'html :is(.desk-rail, .chrome-top, .desk-frame-strip, .desk-frame-corkboard, .desk-frame-meter, .theme-fx-layer, .flux3-room-ground, .flux3-burst, .flux3-pop, .flux3-leave-x, .flux3-prompt-btn, .flux3-exit-line, .flux3-nudge){ display:none !important; }', read: st('.desk-rail', 'display'), gone: ['none', 'absent'] },
  signal: { css: 'html .flux3-compile{ display:none !important; }', read: st('.flux3-compile', 'display'), gone: ['none', 'absent'] },
  overlays: { css: 'html :is(.flux3-burst, .flux3-pop, .flux3-exit-line, .flux3-nudge, .flux3-leave-x, .flux3-prompt-btn){ display:none !important; }', read: st('.flux3-burst', 'display'), gone: ['none', 'absent'] },
  // the shadows group, one kind at a time (Fable's -h-: it is the shadows). Each is verified by CARRIES below, which lists what still wears the property
  noBox: { css: 'html *, html *::before, html *::after{ box-shadow:none !important; }', read: st('.flux-block-caret', 'boxShadow'), gone: ['none', 'absent'] },
  noBoxButVignette: { css: 'html *, html *::before, html *:not(body)::after{ box-shadow:none !important; }', read: st('.flux-block-caret', 'boxShadow'), gone: ['none', 'absent'] },
  noTextFilter: { css: 'html *, html *::before, html *::after{ text-shadow:none !important; filter:none !important; backdrop-filter:none !important; }', read: st('.flux-block-caret', 'textShadow'), gone: ['none', 'absent'] },
  noBlend: { css: 'html *, html *::before, html *::after{ mix-blend-mode:normal !important; }', read: "getComputedStyle(document.body, '::before').mixBlendMode", gone: ['normal'] },
  noBlendButGrain: { css: 'html *, html *:not(body)::before, html *::after{ mix-blend-mode:normal !important; }', read: "'kept the grain'", gone: ['kept the grain'] },
  // the three that stand in whole Wire In (CARRIES): the window's vignette, the window's grain, the block cursor's glow
  vignette: { css: 'html body::after{ box-shadow:none !important; }', read: "getComputedStyle(document.body, '::after').boxShadow", gone: ['none'] },
  grain: { css: 'html body::before{ display:none !important; }', read: "getComputedStyle(document.body, '::before').display", gone: ['none'] },
  caretglow: { css: 'html .flux-block-caret{ box-shadow:none !important; }', read: st('.flux-block-caret', 'boxShadow'), gone: ['none', 'absent'] },
  ground: { css: 'html .flux3-corridor{ background:transparent !important; }', read: st('.flux3-corridor', 'backgroundColor'), gone: ['rgba(0, 0, 0, 0)'] },
  // DRAWING LESS OFTEN (-p-): the frames step 22 or 11 times a 1.1 s cycle (20 and 10 a second at the plain pace) in place of every screen frame; the glow changes without its fade; and one tiny moving square
  steps20: { css: 'html .flux3-corridor .flux3-cor-frame{ animation-timing-function:steps(22, end) !important; }', read: st('.flux3-cor-frame', 'animationTimingFunction'), gone: ['steps(22)'] },
  steps10: { css: 'html .flux3-corridor .flux3-cor-frame{ animation-timing-function:steps(11, end) !important; }', read: st('.flux3-cor-frame', 'animationTimingFunction'), gone: ['steps(11)'] },
  nofade: { css: 'html .flux3-corridor .flux3-cor-glow{ transition:none !important; }', read: st('.flux3-cor-glow', 'transitionDuration'), gone: ['0s'] },
  tiny: { css: '@keyframes probe-tiny{ from{ transform:translateX(0); } to{ transform:translateX(40px); } } html .probe-tiny{ position:absolute; left:24px; top:24px; width:10px; height:10px; background:#57D0F5; will-change:transform; animation:probe-tiny 1.1s linear infinite; }', js: "(() => { const d = document.createElement('b'); d.className = 'probe-tiny'; document.querySelector('.flux3-corridor').appendChild(d); return true; })()", read: st('.probe-tiny', 'animationName'), gone: ['probe-tiny'] },
  allcss: { css: 'html .flux3-corridor{ display:none !important; }', js: "document.documentElement.removeAttribute('data-flux3-jacked'); null", read: "String(document.documentElement.hasAttribute('data-flux3-jacked'))", gone: ['false'] },
};

// what is drawn right now that carries a shadow, a filter or a blend (the element or its ::before / ::after), with its size on screen
const CARRIES = `(() => { const out = new Map(); for (const e of document.querySelectorAll('html, body, body *')) { for (const p of [null, '::before', '::after']) {
  const c = getComputedStyle(e, p); if (p && (c.content === 'none' || c.content === 'normal')) continue; if (c.display === 'none' || c.visibility === 'hidden') continue;
  if (e.checkVisibility && e !== document.documentElement && !e.checkVisibility({ opacityProperty: true, visibilityProperty: true })) continue;
  const has = [['box-shadow', c.boxShadow, 'none'], ['text-shadow', c.textShadow, 'none'], ['filter', c.filter, 'none'], ['backdrop-filter', c.backdropFilter, 'none'], ['blend', c.mixBlendMode, 'normal']].filter((x) => x[1] && x[1] !== x[2]).map((x) => x[0]);
  if (!has.length) continue; const r = e.getBoundingClientRect(); const fixed = p && c.position === 'fixed';
  const k = e.tagName.toLowerCase() + (typeof e.className === 'string' && e.className ? '.' + e.className.trim().split(/\s+/)[0] : '') + (p || '') + ' ' + has.join('+') + ' ' + (fixed ? innerWidth + 'x' + innerHeight : Math.round(r.width) + 'x' + Math.round(r.height));
  out.set(k, (out.get(k) || 0) + 1); } }
  return [...out].map(([k, n]) => (n > 1 ? n + ' of ' : '') + k).slice(0, 16).join(' ; ') || 'nothing'; })()`;

// BARE WIRE IN (Fable, Dec 5, 1:23 am): everything Wire In adds, taken away at once: the corridor, the band mask, the zoom, the dim ink and its clip, the signal blocks, the block cursor, the burst edge and quiet words, and any shadow, filter or blend
export const BARE = ['corridor', 'band', 'zoom', 'gradient', 'clip', 'signal', 'caret', 'overlays', 'shadows'];
export const bareBut = (...back) => BARE.filter((k) => !back.includes(k));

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

export async function measure(name, VARIANTS) {
  const { withHarness } = await import('../../runtime-verify.mjs');
  let good = true;
  const keys = {}, main = {}, first = {};
  await withHarness(async (app) => {
    const ev = (js) => app.evalJs(js);
    const how = await readCard(app);
    const webgl = how.webgl;
    const asked = process.env.WS_PROBE_GPU === '1';
    console.log(`CARD asked ${asked ? 'ON' : 'off'} | compositing: ${how.compositing} | rasterization: ${how.raster} | webgl drawn by: ${webgl} | gpu page: ${how.page || 'not opened'}${how.why ? ' (' + how.why + ')' : ''}`);
    if (asked && process.platform === 'win32' && !/^hardware accelerated/i.test(how.compositing)) { good = false; console.log('KEY-BAD the card was asked for and is not drawing'); }
    await app.emulateDpr(1, 2560, 1440);
    await app.goto('/');
    await ev("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-splash-hold','50'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-theme','flux'); true");
    await app.reload();
    await app.waitFor('!!window.wrizoCreateJournalPage', { label: 'the seams', timeout: 20000 });
    await ev(`(() => { const page = (id, text) => window.wrizoCreateJournalPage({ id, text, createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'loose' });
      page('lp-big', ${q(words(20000))}); page('lp-small', ${q(words(200))}); window.wrizoFlushNow(); return true; })()`);
    await app.cdp('Performance.enable', {});
    const metrics = async () => Object.fromEntries((await app.cdp('Performance.getMetrics', {})).metrics.map((m) => [m.name, m.value]));
    const stand = async (v) => {
      const theme = v.theme || 'flux', id = v.page || 'lp-big';
      await ev(`localStorage.setItem('wrizo-theme', '${theme}'); localStorage.setItem('wrizo-mode-page-${id}', '${v.mode}'); history.replaceState(null, '', '/#/page/${id}'); null`);
      await app.reload();
      await app.waitFor("!!document.querySelector('.forward-only-editor') && !document.querySelector('.wz-splash')", { label: 'the page', timeout: 60000 });
      await sleep(900);
      if (v.mode === 'drafting') await ev("document.querySelector('.reorg-top .desk-mode-tab[data-mode-key=\"draft\"]')?.click(); null");
      await ev('document.fonts && document.fonts.ready.then(() => true)');
      await sleep(1500);
      for (const k of v.take || []) {
        await ev(`(() => { const s = document.createElement('style'); s.textContent = ${q(TAKE[k].css)}; document.head.appendChild(s); return true; })()`);
        if (TAKE[k].js) await ev(TAKE[k].js);
      }
      await sleep(800);
    };
    for (let i = 0; i < 3; i += 1) {
      for (const v of VARIANTS) {
        await stand(v);
        await ev("document.querySelector('.forward-only-editor').focus(); true");
        await app.cdp('Input.dispatchKeyEvent', { type: 'rawKeyDown', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
        await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: 'End', code: 'End', windowsVirtualKeyCode: 35, modifiers: 2 });
        await app.mouseMove(2552, 1432);
        await sleep(2000);
        const len = () => ev("document.querySelector('.forward-only-editor').textContent.length");
        const len0 = await len();
        await ev(KEYS);
        const cpu0 = cpuNow();
        const a = await metrics();
        for (let k = 0; k < 120; k += 1) {
          const c = k % 7 === 6 ? ' ' : 'a';
          await app.cdp('Input.dispatchKeyEvent', { type: 'keyDown', key: c, text: c, unmodifiedText: c, code: c === ' ' ? 'Space' : 'KeyA', windowsVirtualKeyCode: c === ' ' ? 32 : 65 });
          await app.cdp('Input.dispatchKeyEvent', { type: 'keyUp', key: c, code: c === ' ' ? 'Space' : 'KeyA', windowsVirtualKeyCode: c === ' ' ? 32 : 65 });
          await sleep(90);
        }
        const b = await metrics();
        const cpu1 = cpuNow();
        const live = await ev("(() => { const c = document.querySelector('.flux3-corridor'); return (() => { const g = {}; for (const x of document.getAnimations()) { if (x.playState !== 'running') continue; const k = x.animationName || x.transitionProperty || 'script'; g[k] = (g[k] || 0) + 1; } return Object.entries(g).map(([k, n]) => n + ' ' + k).join(' + ') || 'nothing running'; })() + (c ? (c.hasAttribute('data-run') ? ', corridor run' : ', corridor at rest') : '') + ', ' + document.querySelectorAll('.flux3-compile-word').length + ' signal words, on screen: ' + (['flux-block-caret', 'flux3-burst', 'flux3-pop', 'flux3-exit-line', 'flux3-leave-x', 'flux3-nudge'].filter((n) => { const e = document.querySelector('.' + n); return e && e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden' && getComputedStyle(e).opacity !== '0'; }).join(' ') || 'none'); })()");
        await sleep(800);
        const m = await ev('window.__k');
        const f1 = [...await ev('window.__f1')].sort((x, y) => x - y);
        console.log(`FIRST ${v.name} round ${i + 1}: first frame after the key, median ${f1[Math.floor(f1.length / 2)]?.toFixed(1)} ms (a quarter under ${f1[Math.floor(f1.length * 0.25)]?.toFixed(1)}, three quarters under ${f1[Math.floor(f1.length * 0.75)]?.toFixed(1)})`);
        const s = [...m].sort((x, y) => x - y);
        const grew = (await len()) - len0;
        const per = (n) => ((b[n] - a[n]) * 1000) / 120;
        const mm = { task: per('TaskDuration'), script: per('ScriptDuration'), style: per('RecalcStyleDuration'), layout: per('LayoutDuration') };
        mm.rest = mm.task - mm.script - mm.style - mm.layout;
        const worn = await ev("[document.documentElement.getAttribute('data-theme'), document.documentElement.hasAttribute('data-flux3-jacked'), !!document.querySelector(\".mode-pagecol[data-zoom='true']\")]");
        const reads = [];
        for (const k of v.take || []) { const r = await ev(TAKE[k].read); reads.push(`${k}=${r}`); if (!TAKE[k].gone.includes(r)) good = false; }
        const wantJack = (v.theme || 'flux') === 'flux' && v.mode === 'journal' && !(v.take || []).includes('allcss');
        const wantZoom = v.mode === 'journal';
        if (worn[0] !== ((v.take || []).includes('fluxcss') ? 'none' : (v.theme || 'flux')) || worn[1] !== wantJack || worn[2] !== wantZoom || m.length < 110 || grew < 110) { good = false; console.log(`KEY-BAD ${v.name}: stood ${worn}, ${m.length} keys, grew ${grew}`); }
        (keys[v.name] ||= []).push(m);
        (first[v.name] ||= []).push(f1);
        if (cpu0) console.log(`BUSY ${v.name} round ${i + 1}: ${busy(cpu0, cpu1)}`);
        if (i === 0) console.log(`CARRIES ${v.name}: ${await ev(CARRIES)}`);
        (main[v.name] ||= []).push(mm);
        console.log(`KEY ${v.name} round ${i + 1}: median ${s[Math.floor(s.length / 2)]?.toFixed(1)} ms, p95 ${s[Math.floor(s.length * 0.95)]?.toFixed(1)} | main per key: all ${mm.task.toFixed(1)}, script ${mm.script.toFixed(1)}, style ${mm.style.toFixed(1)}, layout ${mm.layout.toFixed(1)}, rest ${mm.rest.toFixed(1)} | theme ${worn[0]}, jacked ${worn[1]}, zoomed ${worn[2]}, ${live}${reads.length ? ' | ' + reads.join(', ') : ''}`);
      }
    }
    return [];
  });
  for (const v of VARIANTS) {
    const all = (keys[v.name] || []).flat().sort((a, b) => a - b);
    const rounds = (keys[v.name] || []).map((m) => [...m].sort((a, b) => a - b)[Math.floor(m.length / 2)]?.toFixed(1));
    const avg = (n) => ((main[v.name] || []).reduce((t, m) => t + m[n], 0) / Math.max(1, (main[v.name] || []).length)).toFixed(1);
    const f = (first[v.name] || []).flat().sort((a, b) => a - b);
    console.log(`FIRST-ALL ${v.name}: first frame after the key, median ${f[Math.floor(f.length / 2)]?.toFixed(1)} ms (a quarter under ${f[Math.floor(f.length * 0.25)]?.toFixed(1)}, three quarters under ${f[Math.floor(f.length * 0.75)]?.toFixed(1)}), p95 ${f[Math.floor(f.length * 0.95)]?.toFixed(1)}`);
    console.log(`KEY-ALL ${v.name}: median ${all[Math.floor(all.length / 2)]?.toFixed(1)} ms (rounds ${rounds.join(' ')}), p95 ${all[Math.floor(all.length * 0.95)]?.toFixed(1)} | main per key: all ${avg('task')}, script ${avg('script')}, style ${avg('style')}, layout ${avg('layout')}, rest ${avg('rest')}`);
  }
  console.log(good ? `\n${name} VERIFY: PASS (the measures were taken; the numbers are the answer)` : `\n${name} VERIFY: FAIL - a measure was not taken`);
  process.exit(good ? 0 : 1);
}
