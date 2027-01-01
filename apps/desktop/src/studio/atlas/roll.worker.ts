// A random land takes a fifth of a second or more to work out, and five of them a second: they are worked out beside her window, not in it (lands.ts). (Fable, Dec 30, 2026)
import type { Sheet } from './measure';
import { roll, type RollShape } from './roll';
export interface RollAsk { id: number; seed: number; how: { shape: RollShape; mountains: number; water: number; woods: number }; /** how large a land, and where */ S: Sheet }
self.onmessage = (e: MessageEvent<RollAsk>) => { const land = roll(e.data.seed, e.data.how, e.data.S), from = land.from!; (self as unknown as Worker).postMessage({ id: e.data.id, land }, [land.d.buffer, from.h.buffer, from.damp.buffer, from.fen.buffer] as Transferable[]); };
