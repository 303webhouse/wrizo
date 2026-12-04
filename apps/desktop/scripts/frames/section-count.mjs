// The top bar's "Section n of m" at 1366 and 2560 in Arbor and Flux: a Section of a set open in Draft (side branch only; never merged).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const SIZE = { 1366: 768, 2560: 1440 };

async function open(app, tone, w, theme) {
  await app.emulateDpr(1, w, SIZE[w]);
  await app.evalJs(`(() => { if (!(JSON.parse(localStorage.getItem('writer-studio-journal-entries') || '[]')).some((e) => e.id === 'sc-0')) { const W = window;
    const drawer = W.wrizoCreateDrawer('Fiction'); const mill = W.wrizoCreateProject('The Mill'); W.wrizoSetProjectDrawer(mill.id, drawer.id);
    ['Chapter One', 'Chapter Two', 'Chapter Three'].forEach((t, i) => W.wrizoCreateJournalPage({ id: 'sc-' + i, text: t + '\\nThe rain had not stopped for three days, and the river was up past the second step of the mill.', createdAt: '2026-04-01T00:00:00.000Z', source: 'page', origin: 'project', projectId: mill.id, orderIndex: i }));
    W.wrizoFlushNow(); } localStorage.setItem('wrizo-mode-page-sc-0', 'drafting'); localStorage.setItem('wrizo-tutor-disclosure-seen', '1'); localStorage.setItem('wrizo-tutor-disclosure-seen-version', '4'); return true; })()`);
  await sleep(300);
  await app.evalJs(`window.wrizoTheme.set('${theme}'); localStorage.setItem('wrizo-theme', '${theme}'); window.wrizoThemePrefs && window.wrizoThemePrefs.set({ page: '${tone}' }); history.replaceState(null, '', '/?reorg=1#/page/sc-0'); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor') && !!document.querySelector('.reorg-top-part-count') && !document.querySelector('.wz-splash')", { label: `${theme} ${w}`, timeout: 20000 }).catch(() => {});
  await app.evalJs('document.fonts && document.fonts.ready.then(() => true)');
  await sleep(1800);
  const worn = await app.evalJs("document.documentElement.getAttribute('data-theme')");
  if (worn !== theme) throw new Error(`asked ${theme}, the page wears ${worn}`);
}

const screens = {};
for (const w of [1366, 2560]) {
  screens[`arbor-${w}`] = (app, ctx) => open(app, ctx.tone, w, 'plateau');
  screens[`flux-${w}`] = (app, ctx) => open(app, ctx.tone, w, 'flux');
}
export default screens;
