// A CHECK THAT READS BOTH ROOMS (Fable, Dec 4, 12:42 pm: "Day must not go untested. In the same tip, name the checks that read both rooms from now on, and make them do it").
// runtime-verify pins Arbor's and Machina's room to night. bothRooms runs a scenario once by night and once by day, each in a fresh browser: every check it records is
// named with its room, and the room is READ BACK - every Arbor or Machina page the run opened must have worn the room asked for.
// Use it in place of withHarness: `await bothRooms(checks, async (app) => { ... });` where `checks` is the file's own array of { name, pass, detail }.
import { withHarness } from '../../runtime-verify.mjs';

export const ROOMS = ['night', 'day'];

export async function bothRooms(checks, scenario, opts = {}) {
  for (const room of ROOMS) {
    const from = checks.length;
    console.log(`--- room: ${room} ---`);
    try {
      await withHarness(async (app) => {
        await scenario(app, room);
        const worn = await app.roomsWorn();
        const pass = worn.length > 0 && worn.every((w) => w.endsWith(`:${room}`));
        checks.push({ name: `ROOM (premise): every Arbor or Machina page this run opened wore ${room}`, pass, detail: JSON.stringify(worn) });
        console.log(`${pass ? 'PASS' : 'FAIL'}  [${room}] rooms worn ${JSON.stringify(worn)}`);
      }, { ...opts, room });
    } finally {
      for (const c of checks.slice(from)) c.name = `[${room}] ${c.name}`;
    }
  }
}
