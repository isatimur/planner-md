// Theme registry. To add a theme: copy a theme file, give it a new id,
// import it here, and add the id to the "theme" enum in both schema files.

import washi from './washi.mjs';
import dotgrid from './dotgrid.mjs';
import academic from './academic.mjs';
import linen from './linen.mjs';
import bold from './bold.mjs';

export const THEMES = Object.fromEntries([washi, dotgrid, academic, linen, bold].map((t) => [t.id, t]));
export const THEME_IDS = Object.keys(THEMES);
export const DEFAULT_THEME = 'washi';
