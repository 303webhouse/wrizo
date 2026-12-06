import { useEffect, useState } from 'react';

// THE SHELF LINE (FIX, piece E; Nick's ruling 12, Dec 5): she signed in to an account she already had from the intake, and her 100 words went on her Shelf as a new Page. One line says so, once
// ("Your 100 words are a new Page on your Shelf. · Open Shelf"). In memory only: a reload does not bring it back, and nothing is saved.
let on = false;
const subs = new Set<(v: boolean) => void>();
const tell = (): void => subs.forEach((fn) => fn(on));
export function raiseShelfNote(): void { on = true; tell(); }
export function dropShelfNote(): void { on = false; tell(); }
export function useShelfNote(): boolean {
  const [v, setV] = useState(on);
  useEffect(() => {
    subs.add(setV);
    setV(on);
    return () => { subs.delete(setV); };
  }, []);
  return v;
}
