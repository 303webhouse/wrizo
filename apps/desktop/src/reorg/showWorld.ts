// TO A SECTION'S OWN TOOLS (SCRIPT, tip 7; the brief's picture 12: a press on "From Your World" opens What Shows). Asked here, answered by the page (it leaves Publish and goes to the Section) and by the left
// menu (it opens on its Sections tab, where What Shows stands: reorg/WhatShows.tsx).
export const SHOW_WORLD = 'wz-show-world';
export const FRONT_SECTIONS = 'wz-front-sections';

/** After this turn, so a window that is closing is gone first. */
export function showWhatShows(section: string): void { window.setTimeout(() => window.dispatchEvent(new CustomEvent(SHOW_WORLD, { detail: section })), 0); }
