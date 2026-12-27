// Furniture of an invented room, 4 x 3 m, for design/model.js build. Guide: docs/clean-model.md
// box(x0, x1, y0, y1, bottom, top, color, { round, part, opacity, turn, lean }): the same meters as home.json.
export default function ({ box, cylinder, picture }) {
  // Floor: a drawn texture looks better than a photo of the scan, and has no shadows of what was there.
  const planks = picture(512, 512, (g, w, h) => {
    g.fillStyle = '#8a7a68';
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) {
      const v = ((i * 5 + j * 3) % 7) * 3;
      g.fillStyle = `rgb(${178 + v},${160 + v},${138 + v})`;
      g.fillRect(((j + (i % 2) / 2) % 2) * w / 2, i * h / 8, w / 2 - 2, h / 8 - 2);
      if (i % 2 && j) g.fillRect(-w / 4, i * h / 8, w / 2 - 2, h / 8 - 2);
    }
  }, [2, 1.5]);
  box(0, 4, 0, 3, 0, 0.01, planks);

  // Window in the wall x = 0: frame, glass and blind. A see-through color needs opacity.
  for (const [y0, y1] of [[0.6, 0.66], [1.47, 1.53], [2.34, 2.4]]) box(-0.03, 0.03, y0, y1, 0.9, 2.1, '#3b3e44', { part: 'window' });
  for (const [z0, z1] of [[0.9, 0.96], [2.04, 2.1]]) box(-0.03, 0.03, 0.6, 2.4, z0, z1, '#3b3e44', { part: 'window' });
  box(-0.005, 0.005, 0.64, 2.36, 0.94, 2.06, '#a9d3dd', { opacity: 0.25 });

  // Sofa: several soft boxes, not one block.
  box(1.1, 3.1, 2.1, 2.95, 0.06, 0.3, '#59617a', { round: 0.05 });
  box(1.1, 3.1, 2.7, 2.98, 0.1, 0.8, '#5f6780', { round: 0.09 });
  for (const x of [1.32, 2.11]) {
    box(x, x + 0.77, 2.05, 2.72, 0.27, 0.47, '#717a95', { round: 0.075 });
    box(x, x + 0.77, 2.52, 2.73, 0.43, 0.86, '#69718c', { round: 0.09, lean: 8 });
  }
  for (const x of [1.08, 2.88]) box(x, x + 0.24, 2.07, 2.97, 0.05, 0.61, '#636b85', { round: 0.08 });

  // Every mesh of a device has the same part, so all of it glows or answers to a touch.
  box(3.35, 3.95, 0.05, 0.65, 0.02, 0.86, '#e3e5e7', { round: 0.03, part: 'washer' });
  box(3.4, 3.9, 0.65, 0.66, 0.74, 0.83, '#3b3f46', { part: 'washer' });

  cylinder(0.45, 0.45, 0, 0.45, 0.2, '#a78a68');
  cylinder(0.45, 0.45, 0.45, 0.6, 0.02, '#b7b0a4');
  cylinder(0.45, 0.45, 0.6, 0.82, 0.14, '#f5e7cf', { top: 0.09, part: 'lamp' });
}
