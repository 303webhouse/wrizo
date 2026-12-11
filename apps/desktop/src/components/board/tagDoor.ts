// Where she was on a Board when she left it through a chip: kept in memory only (nothing saved), and put back once when that Board is next shown.
const left = new Map<string, [number, number][]>();
const chain = (el: HTMLElement): HTMLElement[] => { const out: HTMLElement[] = []; for (let n: HTMLElement | null = el; n; n = n.parentElement) out.push(n); return out; };

export function keepPlace(boardId: string, el: HTMLElement | null): void {
  if (el) left.set(boardId, chain(el).map((n): [number, number] => [n.scrollTop, n.scrollLeft]));
}

export function takePlace(boardId: string, el: HTMLElement | null): void {
  const was = left.get(boardId);
  if (!was || !el) return;
  left.delete(boardId);
  chain(el).forEach((n, i) => { const [top, side] = was[i] ?? [0, 0]; if (top) n.scrollTop = top; if (side) n.scrollLeft = side; });
}
