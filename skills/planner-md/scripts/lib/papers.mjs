// Paper sizes in millimetres, portrait, plus the ring-binder punch layout.
// A binder page keeps a punch margin on its binding side and prints small
// guide rings where the holes go.

export const PAPERS = {
  a4: { w: 210, h: 297, label: 'A4', holes: { count: 4, gap: 80 } },
  a5: { w: 148, h: 210, label: 'A5', holes: { count: 6, gap: 19 } },
  letter: { w: 215.9, h: 279.4, label: 'US Letter', holes: { count: 3, gap: 108 } },
  'half-letter': { w: 139.7, h: 215.9, label: 'Half-letter', holes: { count: 6, gap: 19 } },
};
export const PAPER_IDS = Object.keys(PAPERS);
export const DEFAULT_PAPER = 'a5';

/** Booklet imposition prints two pages side by side on a sheet twice as wide. */
export const BOOKLET_PAPERS = ['a5', 'half-letter'];
export const BOOKLET_SHEET = { a5: 'A4 landscape', 'half-letter': 'US Letter landscape' };

/** Width of the punch margin in millimetres. */
export const BINDER_MARGIN = 15;

/** Vertical centres of the guide rings in millimetres, for one paper. */
export function holePositions(paper) {
  const { count, gap } = paper.holes;
  const first = (paper.h - gap * (count - 1)) / 2;
  return Array.from({ length: count }, (_, i) => Math.round((first + i * gap) * 100) / 100);
}
