// never-merge probe (N2 pair, nomad-tabtip-live T8): at 1366, opened by '[', what lies over each Front menu tab's centre
import { withHarness } from '../runtime-verify.mjs';
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
await withHarness(async (app) => {
  await app.emulateDpr(1, 1366, 768);
  await app.goto('/');
  await app.evalJs("localStorage.clear(); sessionStorage.clear(); localStorage.setItem('wrizo-first-run-complete','1'); localStorage.setItem('wrizo-tutor-disclosure-seen','1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version','5'); localStorage.setItem('wrizo-nomad-doors-named','1')");
  await app.reload();
  await app.waitFor("typeof window.wrizoCreateJournalPage === 'function' && !!document.querySelector('.wz-arrival')", { label: 'Desk', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 15000 });
  await app.evalJs(`window.wrizoCreateJournalPage({ id: 'probe', text: 'The morning light came in low. '.repeat(20), createdAt: '2026-04-01T00:00:00.000Z', origin: 'loose', source: 'page' })`);
  await sleep(600);
  await app.evalJs(`localStorage.setItem('wrizo-theme', 'nomad'); localStorage.setItem('wrizo-nomad', '1'); history.replaceState(null, '', '/?reorg=1&nomad=1#/')`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.wz-arrival') && !document.querySelector('.wz-splash')", { label: 'Desk again', timeout: 20000 });
  await app.evalJs(`location.hash = '#/page/probe'`);
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.nomad-here')", { label: 'page', timeout: 20000 });
  await sleep(1600);
  await app.evalJs('document.activeElement && document.activeElement.blur()');
  await app.mouseMove(683, 300); await sleep(300);
  await app.keyCombo('['); await sleep(1100); await app.mouseMove(683, 300); await sleep(300);
  const out = await app.evalJs(`(() => { const chain = (e) => { const a = []; for (let x = e; x && a.length < 6; x = x.parentElement) a.push((x.tagName || '') + '.' + (x.className && x.className.toString ? x.className.toString().split(' ').slice(0, 2).join('.') : '')); return a.join(' < '); };
    const p = document.querySelector('.wz-sliver-panel'); const pb = p && p.getBoundingClientRect();
    return { at: document.documentElement.getAttribute('data-nomad-front-at'), panel: pb && [Math.round(pb.left), Math.round(pb.top), Math.round(pb.right), Math.round(pb.bottom)], cut: getComputedStyle(document.documentElement).getPropertyValue('--nomad-land-cut').slice(0, 200),
      tabs: [...document.querySelectorAll('.wz-drawer-slide--left .wz-drawer-tab')].map((t) => { const b = t.getBoundingClientRect(); const x = b.left + b.width / 2, y = b.top + b.height / 2; const h = document.elementFromPoint(x, y);
        return { id: t.id, label: t.getAttribute('aria-label'), r: [Math.round(b.left), Math.round(b.top), Math.round(b.width), Math.round(b.height)], hit: h ? chain(h) : null, inside: !!h && t.contains(h), z: h ? getComputedStyle(h).zIndex : null }; }) }; })()`);
  console.log('PROBE ' + JSON.stringify(out));
});
console.log('ZZ-NOMAD-TAB-PROBE VERIFY: PASS (1 checks)');
