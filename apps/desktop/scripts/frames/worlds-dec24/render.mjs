// draws the frames in headless Edge and writes them as PNG: node render.mjs kind:look:mode:seed:chosen ...   (under this lane's box turn)
import { spawn, execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, 'frames'); mkdirSync(out, { recursive: true });
const udd = path.join(here, `edge-${process.pid}`);
const browser = ['C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe'].find(existsSync);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const url = `file:///${path.join(here, 'worlds.html').replace(/\\/g, '/')}`;
const proc = spawn(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--no-default-browser-check', '--disable-extensions', '--disable-background-networking', `--user-data-dir=${udd}`, '--remote-debugging-port=0', url], { stdio: 'ignore' });

let failed = 0;
try {
  let port = 0;
  for (let i = 0; i < 100 && !port; i += 1) { const f = path.join(udd, 'DevToolsActivePort'); if (existsSync(f)) port = Number(readFileSync(f, 'utf8').split('\n')[0]); if (!port) await sleep(100); }
  let wsUrl = '';
  for (let i = 0; i < 100 && !wsUrl; i += 1) { try { wsUrl = (await (await fetch(`http://127.0.0.1:${port}/json`)).json()).find((t) => t.type === 'page' && t.url.endsWith('worlds.html'))?.webSocketDebuggerUrl ?? ''; } catch {} if (!wsUrl) await sleep(100); }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const errors = [];
  ws.onmessage = (ev) => { const m = JSON.parse(ev.data); if (m.id && pending.has(m.id)) { pending.get(m.id)(m); pending.delete(m.id); } else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description ?? m.params.exceptionDetails.text); };
  const cdp = (method, params = {}) => new Promise((resolve) => { pending.set(++id, resolve); ws.send(JSON.stringify({ id, method, params })); });
  const ev = async (expression) => { const m = await cdp('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (m.result?.exceptionDetails) throw new Error(m.result.exceptionDetails.exception?.description ?? m.result.exceptionDetails.text); return m.result?.result?.value; };
  await cdp('Runtime.enable');
  await cdp('Page.enable');
  await cdp('Page.navigate', { url });
  await sleep(600);
  for (let i = 0; i < 100 && (await ev("typeof window.frame")) !== 'function'; i += 1) await sleep(100);
  await ev('window.ready');
  if (errors.length) console.log('page errors:', errors.join('\n'));
  for (const want of process.argv.slice(2)) {
    const [kind, look, mode, seed, chosen] = want.split(':');
    const t = Date.now();
    try {
      const data = await ev(`window.frame('${kind}', '${look}', '${mode}', ${Number(seed)}, ${Number(chosen)})`);
      const file = path.join(out, `${kind}-${look}-${mode}.png`);
      writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
      console.log('made', path.basename(file), `${Date.now() - t} ms`);
    } catch (e) { failed += 1; console.log('FAILED', want, String(e.message).slice(0, 900)); }
  }
  cdp('Browser.close');
  await sleep(800);
} finally {
  // only this run's own browser: its process tree, and anything still holding this run's own profile
  try { execFileSync('taskkill', ['/pid', String(proc.pid), '/t', '/f'], { stdio: 'ignore' }); } catch {}
  try { execFileSync('powershell.exe', ['-NoProfile', '-Command', `Get-CimInstance Win32_Process -Filter "Name='msedge.exe' or Name='chrome.exe'" | Where-Object { $_.CommandLine -like '*${path.basename(udd)}*' } | ForEach-Object { try { Stop-Process -Id $_.ProcessId -Force -ErrorAction Stop } catch {} }`], { stdio: 'ignore' }); } catch {}
  await sleep(500);
  try { rmSync(udd, { recursive: true, force: true }); } catch {}
}
process.exitCode = failed ? 1 : 0;
