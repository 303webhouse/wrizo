// a measure, never joined: what stands in the first file, by the source it comes from (the sourcemap read by hand; no new dependency)
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
const app = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const out = fs.mkdtempSync(path.join(os.tmpdir(), 'sizes-'));
const r = spawnSync('pnpm', ['exec', 'vite', 'build', '--outDir', out, '--emptyOutDir', '--sourcemap'], { cwd: app, encoding: 'utf8', shell: process.platform === 'win32' });
if (r.status !== 0) { console.log(String(r.stdout).slice(-2000), String(r.stderr).slice(-2000)); process.exit(1); }
const assets = path.join(out, 'assets');
const entry = /\/assets\/(index-[A-Za-z0-9_-]+\.js)/.exec(fs.readFileSync(path.join(out, 'index.html'), 'utf8'))[1];
const code = fs.readFileSync(path.join(assets, entry), 'utf8'), map = JSON.parse(fs.readFileSync(path.join(assets, entry + '.map'), 'utf8'));
const B = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/';
const size = new Map(); let src = 0;
const lines = code.split('\n');
map.mappings.split(';').forEach((seg, ln) => {
  let col = 0; const marks = [];
  for (const s of seg.split(',')) {
    if (!s) continue;
    const v = []; let n = 0, shift = 0;
    for (const ch of s) { const d = B.indexOf(ch); n += (d & 31) << shift; if (d & 32) { shift += 5; continue; } v.push(n & 1 ? -(n >>> 1) : n >>> 1); n = 0; shift = 0; }
    col += v[0]; if (v.length > 1) src += v[1];
    marks.push([col, v.length > 1 ? src : -1]);
  }
  const L = (lines[ln] ?? '').length;
  marks.forEach(([c, i], k) => { const to = k + 1 < marks.length ? marks[k + 1][0] : L; if (i >= 0) size.set(i, (size.get(i) ?? 0) + Math.max(0, to - c)); });
});
const total = Buffer.byteLength(code), gz = zlib.gzipSync(code).length;
console.log(`FIRST ${entry} ${Math.round(total / 1024)} KB, squeezed ${Math.round(gz / 1024)} KB`);
const rows = [...size].map(([i, n]) => [map.sources[i].replace(/^(\.\.\/)+/, ''), n]).sort((a, b) => b[1] - a[1]);
for (const [f, n] of rows.slice(0, 70)) console.log(`SIZE ${String(Math.round(n / 1024)).padStart(4)} KB  ${f}`);
const byDir = new Map(); for (const [f, n] of rows) { const d = f.split('/').slice(0, f.startsWith('node_modules') ? 3 : 2).join('/'); byDir.set(d, (byDir.get(d) ?? 0) + n); }
for (const [d, n] of [...byDir].sort((a, b) => b[1] - a[1]).slice(0, 25)) console.log(`DIR  ${String(Math.round(n / 1024)).padStart(4)} KB  ${d}`);
console.log('FIRST-SIZES VERIFY: PASS - a measure');
