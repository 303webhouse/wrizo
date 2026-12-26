// NOMAD'S OLD LOOK IS READ BY A LIST, AND THE LIST ONLY SHRINKS (Fable, Dec 25, 9:09 am). No browser.
//   L1  every name on harness/nomad-old-look.txt is a check that exists, once, in order
//   L2  it is no longer than it was: MOST goes down with it and never up
//   L3  no check of the new look is on it, and none of them asks for the look by its address once the switch is on
//   L4  the harness opens a listed check with the old look and any other as a writer gets it; the app reads the pin, and an address wins over it
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { oldLookNames, readsOldLook } from '../runtime-verify.mjs';
const HERE = path.dirname(fileURLToPath(import.meta.url)), SRC = path.resolve(HERE, '..', '..', 'src'), MOST = 52;
let fails = 0, count = 0;
const ok = (name, pass, got) => { count += 1; if (!pass) fails += 1; console.log(`${pass ? 'PASS' : 'FAIL'}  ${name}${pass ? '' : `  ${JSON.stringify(got).slice(0, 600)}`}`); };
const names = oldLookNames(), gone = (list) => list.filter((n) => !existsSync(path.join(HERE, n))), tidy = (list) => new Set(list).size === list.length && list.join() === [...list].sort().join();
ok('L1 every name is a check that exists, once, in order', names.length > 0 && gone(names).length === 0 && tidy(names), { gone: gone(names), tidy: tidy(names) });
ok(`L2 no longer than it was (${names.length} of at most ${MOST})`, names.length <= MOST, names.length);
if (names.length < MOST) console.log(`  NOTE: ${names.length} names now; bring MOST down to it`);
const NEW = readdirSync(HERE).filter((n) => /^nomad-(no-paper|land|land-board|land-pages|desk|goal|rooms)-dec25\.mjs$/.test(n)), land = readFileSync(path.join(SRC, 'nomad', 'newLand.ts'), 'utf8'), on = /^const ON = true;/m.test(land);
const asks = NEW.filter((n) => readFileSync(path.join(HERE, n), 'utf8').split('\n').some((l) => !l.trim().startsWith('//') && /[?&]land=1/.test(l)));
ok('L3 no check of the new look is listed, and with the switch on none asks for it by its address', NEW.length >= 6 && !NEW.some((n) => names.includes(n)) && (!on || asks.length === 0), { NEW, on, asks });
const harness = readFileSync(path.join(HERE, '..', 'runtime-verify.mjs'), 'utf8');
ok('L4 the harness pins a listed check and no other; the app reads the pin, the address first', readsOldLook(`/x/${names[0]}`) && !readsOldLook('/x/nomad-desk-dec25.mjs') && !readsOldLook(null) && harness.includes("if (readsOldLook(process.argv[1])) flags += \"window.__wrizoLand='0';\";") && /get\('land'\) \?\? .*__wrizoLand/.test(land), {});
// the mutants: a name twice, a name with no file, one name too many
ok('MUT each of the three goes RED', !tidy([...names, names[0]]) && gone(['nomad-no-such-check.mjs']).length === 1 && !(MOST + 1 <= MOST), {});
console.log(`NOMAD-OLD-LOOK-UNIT VERIFY: ${fails ? 'FAIL' : 'PASS'} - ${count - fails} of ${count}`);
process.exitCode = fails ? 1 : 0;
