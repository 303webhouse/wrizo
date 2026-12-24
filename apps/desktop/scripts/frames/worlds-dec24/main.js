// frames at 2560 x 1250: one throw (the chosen one large, the five beside it, as the lands' tray shows them), and the five side by side
var KINDS = { star: { shapes: STAR_SHAPES, gen: genStars, draw: { machina: starMachina, flux: starFlux, arbor: starArbor }, word: 'Star charts' }, town: { shapes: TOWN_SHAPES, gen: genTown, draw: { machina: townMachina, flux: townFlux, arbor: townArbor }, word: 'Towns from above' } };
var DESK = { machina: { bg: '#CDD2D7', ink: '#1B1E21', on: '#1B1E21', font: "600 30px 'IBM Plex Mono'" }, flux: { bg: '#04080F', ink: '#A9ECFF', on: '#5FD4FF', font: "600 34px 'Rajdhani'" }, arbor: { bg: '#2E2114', ink: '#EADCBB', on: '#C99A3B', font: "600 34px 'EB Garamond'" } };
var sheetAt = (kind, look, i, seed, w) => {
  const c = document.createElement('canvas'); c.width = w; c.height = Math.round(w / 1.6);
  const g = c.getContext('2d'); g.scale(w / SW, w / SW);
  const k = KINDS[kind];
  k.draw[look](g, k.gen(k.shapes[i], seed), w / SW);
  return c;
};
var small = (g, source, x, y, w, h) => { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(source, x, y, w, h); };
window.frame = (kind, look, mode, seed, chosen) => {
  const c = document.createElement('canvas'); c.width = 2560; c.height = 1250;
  const g = c.getContext('2d'), d = DESK[look];
  g.fillStyle = d.bg; g.fillRect(0, 0, 2560, 1250);
  if (mode === 'throw') {
    small(g, sheetAt(kind, look, chosen, seed, 2000), 0, 0, 2000, 1250);
    for (let i = 0; i < 5; i += 1) {
      const x = 2088, y = 1 + i * 251;
      small(g, sheetAt(kind, look, i, seed, 1152), x, y + 2, 384, 240);
      if (i === chosen) { g.strokeStyle = d.on; g.lineWidth = 5; g.strokeRect(x - 5, y - 3 + 2, 394, 250 - 4); }
    }
  } else if (mode === 'five') {
    for (let i = 0; i < 5; i += 1) small(g, sheetAt(kind, look, i, seed, 1680), 10 + (i % 3) * 850, 95 + Math.floor(i / 3) * 535, 840, 525);
    g.fillStyle = d.ink; g.font = d.font; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(KINDS[kind].word, 1710 + 420, 95 + 535 + 230);
    g.font = d.font.replace(/\d+px/, '24px'); g.fillText('five at a throw', 1710 + 420, 95 + 535 + 280);
  } else {
    small(g, sheetAt(kind, look, chosen, seed, 2560), 0, -175, 2560, 1600);
  }
  return c.toDataURL('image/png');
};
window.ready = Promise.all(["400 12px 'IBM Plex Mono'", "600 12px 'IBM Plex Mono'", "600 12px 'Rajdhani'", "500 12px 'EB Garamond'", "600 12px 'EB Garamond'", "italic 500 12px 'EB Garamond'"].map((f) => document.fonts.load(f))).then(() => true);
