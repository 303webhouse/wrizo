// B2 (Nick, Dec 2; Fable, Dec 2, 11:14 pm): a Page with a row and no saved stage opens in Draft, a new Project's first Page included. A harness file that reads Free Write
// puts the page's own device mark on it, as her choosing Free Write would, and loads it again: the same mount the old default gave. No check line changes for it.
// A screenplay has only Draft, and a surface that is not a Page has no stage: both are left alone. Not a test file (run-suite reads harness/*.mjs only).
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// the page's id, read from the address. No pattern, so no backslash can be lost on the way into the page.
export const PAGE_ID = "location.hash.indexOf('#/page/') === 0 ? location.hash.slice(7).split('?')[0].split('/')[0] : null";

export async function freeWriteStage(app) {
  const id = await app.evalJs(PAGE_ID);
  if (!id || id === 'new' || (await app.evalJs("!!document.querySelector('.script-sheet')"))) return false;
  await app.evalJs(`localStorage.setItem(${JSON.stringify(`wrizo-mode-page-${id}`)}, 'journal'); window.wrizoFlushNow && window.wrizoFlushNow(); null`);
  await app.reload();
  await app.waitFor("!!document.querySelector('.forward-only-editor')", { label: 'the page again, in Free Write', timeout: 20000 });
  await app.waitFor("!document.querySelector('.wz-splash')", { label: 'splash gone', timeout: 20000 });
  await sleep(300);
  return true;
}
