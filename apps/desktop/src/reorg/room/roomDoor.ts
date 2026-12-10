import { useSyncExternalStore } from 'react';
import { PLANS_GATE } from '../../store/plansGate';
import { useTheme } from '../../store/theme';

// THE PROJECT ROOM'S DOOR (build step 3's last slice, T3; Fable, Dec 9; mockup C11). Which Project's room is up, over which screen, and, at a Project's arrival only, the type whose lines it may show (a Project does
// not remember its type: Nick, Nov 30). Behind ?plans=1, Machina. In this session only: nothing here is stored, and the room reads and never writes.

export interface RoomArrival { typeId: string; pageIds: readonly string[]; boardIds: readonly string[]; /** the Plan Board that came, where one did */ planBoardId?: string }
export interface RoomOpen { drawerId: string; /** the pathname the room lies over: leaving it closes the room */ at: string; arrival: RoomArrival | null }

let state: RoomOpen | null = null;
const listeners = new Set<() => void>();
const set = (next: RoomOpen | null): void => { state = next; listeners.forEach((l) => l()); };
const subscribe = (l: () => void): (() => void) => { listeners.add(l); return () => { listeners.delete(l); }; };

// A Project of fewer than four things arrives without the room (Fable, Dec 10, 7:31 am: the text first). Its type is still at hand, so the FIRST look from its row says the lines; in this session only, never stored.
const waiting = new Map<string, RoomArrival>();
export const holdArrival = (drawerId: string, arrival: RoomArrival): void => { waiting.set(drawerId, arrival); };
export const openRoom = (drawerId: string, at: string, arrival: RoomArrival | null = null): void => {
  const first = arrival ?? waiting.get(drawerId) ?? null;
  waiting.delete(drawerId);
  set({ drawerId, at, arrival: first });
};
export const closeRoom = (): void => { if (state) set(null); };
export const useRoom = (): RoomOpen | null => useSyncExternalStore(subscribe, () => state);

/** The room and its doors are here: the switch, and Machina. */
export function useRoomOn(): boolean {
  const theme = useTheme();
  return PLANS_GATE && theme === 'machina';
}
