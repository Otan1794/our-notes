import type { GridLayoutItem } from '@/services/layouts';

/**
 * Auto-Layout engine. Pure functions only: no React, no app types.
 *
 * It knows nothing about categories, items or widgets. It receives a list of
 * "blocks" (an id plus how tall its content wants to be) and returns grid
 * positions. Anything that can sit on the dashboard grid, now or later,
 * becomes a LayoutBlock through an adapter (see blocks.ts) and the engine
 * handles it the same way.
 */

/**
 * The one place the grid's geometry is defined. DashboardGrid reads these
 * too, so the engine's maths and what react-grid-layout draws never drift apart.
 */
export const GRID = {
  cols: 12,
  rowHeight: 40, // px per grid row
  margin: 10 // px gap between cards (react-grid-layout's default, made explicit)
} as const;

export interface LayoutBlock {
  /** Must match the react-grid-layout item key (the category id today). */
  id: string;
  /** Height the content would like, in px. */
  heightPx: number;
  /** Optional clamps so one huge or empty block can't distort the layout. */
  minHeightPx?: number;
  maxHeightPx?: number;
  /**
   * How many of the profile's columns this block spans (default 1).
   * This is the hook for future wide widgets, such as a calendar spanning two columns.
   */
  span?: number;
}

/** A screen-size preset: how many equal columns the cards are packed into. */
export interface LayoutProfile {
  id: string;
  columns: number; // ideally divides GRID.cols evenly (1, 2, 3, 4, 6, 12)
  minWidth: number; // used when the container is at least this wide (px)
}

/**
 * Data-driven: to support another screen size, add a row. Keep them sorted
 * by minWidth, smallest first.
 */
export const LAYOUT_PROFILES: readonly LayoutProfile[] = [
  { id: 'compact', columns: 2, minWidth: 0 }, // small tablets, narrow windows
  { id: 'standard', columns: 3, minWidth: 900 }, // laptops, most desktop windows
  { id: 'wide', columns: 4, minWidth: 1400 } // large monitors
];

/**
 * The phone shows a single stacked list, but it reads its order from the same
 * saved layout the desktop grid uses (and the layout may be shared with your
 * partner's computer). So a phone builds the layout for a typical desktop.
 */
const STACKED_PROFILE_ID = 'standard';

export function pickProfile({
  containerWidth,
  stacked
}: {
  containerWidth: number;
  stacked: boolean;
}): LayoutProfile {
  if (stacked) {
    return LAYOUT_PROFILES.find((p) => p.id === STACKED_PROFILE_ID) ?? LAYOUT_PROFILES[0];
  }
  let chosen = LAYOUT_PROFILES[0];
  for (const profile of LAYOUT_PROFILES) {
    if (containerWidth >= profile.minWidth) chosen = profile;
  }
  return chosen;
}

/** A card N rows tall is N * rowHeight + (N - 1) * margin px, so invert that. */
export function pxToRows(px: number): number {
  return Math.max(1, Math.ceil((px + GRID.margin) / (GRID.rowHeight + GRID.margin)));
}

const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);

/**
 * Masonry packing: blocks are placed in the order given, each into whichever
 * column(s) are currently shortest. That fills the grid evenly without gaps
 * and keeps the reading order close to the input order.
 */
export function computeAutoLayout(blocks: LayoutBlock[], profile: LayoutProfile): GridLayoutItem[] {
  const columns = clamp(Math.floor(profile.columns), 1, GRID.cols);
  const unit = Math.max(1, Math.floor(GRID.cols / columns)); // grid columns per profile column
  const columnHeights: number[] = new Array(columns).fill(0); // in grid rows

  return blocks.map((block) => {
    const span = clamp(Math.round(block.span ?? 1), 1, columns);
    const rows = pxToRows(clamp(block.heightPx, block.minHeightPx ?? 0, block.maxHeightPx ?? Infinity));

    // Find the leftmost run of `span` columns whose tallest column is lowest.
    let bestStart = 0;
    let bestY = Infinity;
    for (let start = 0; start <= columns - span; start++) {
      const y = Math.max(...columnHeights.slice(start, start + span));
      if (y < bestY) {
        bestY = y;
        bestStart = start;
      }
    }
    for (let c = bestStart; c < bestStart + span; c++) columnHeights[c] = bestY + rows;

    return { i: block.id, x: bestStart * unit, y: bestY, w: span * unit, h: rows };
  });
}
