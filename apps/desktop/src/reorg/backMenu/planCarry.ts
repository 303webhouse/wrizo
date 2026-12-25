// THE PLAN STAYS OPEN FROM SECTION TO SECTION (Fable, Dec 25: "the menu keeps its tab and stays open as she moves between Sections"). A Section is a page of its own (PageEditorView is keyed by the entry), so the
// menu she had open on The Plan is remembered across that one remount, and only for a Section of the same Page, at once. Memory only: nothing is kept.
let carried: { page: string; at: number } | null = null;
export const carryPlan = (page: string): void => { carried = { page, at: Date.now() }; };
export function takeCarriedPlan(page: string): boolean {
  const yes = !!carried && carried.page === page && Date.now() - carried.at < 1500;
  carried = null;
  return yes;
}
