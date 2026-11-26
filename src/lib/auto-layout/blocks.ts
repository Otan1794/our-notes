import { ITEM_TYPE_REGISTRY } from '@/components/items/registry';
import type { Category } from '@/types/category';
import type { Item } from '@/types/item';
import type { LayoutBlock } from './engine';

/**
 * Adapters: turn things that live on the dashboard into LayoutBlocks.
 * This is the only file that needs to know what a card looks like inside.
 *
 * Adding a new kind of dashboard widget later:
 *   1. Write a `widgetToBlock(widget): LayoutBlock` below (its height, clamps, span).
 *   2. Include its blocks in collectBlocks().
 * The engine and the Auto-Layout button don't change.
 *
 * Adding a new item card shape: if its collapsed accordion row is a different
 * height, set `collapsedRowHeight` on its entry in components/items/registry.tsx.
 */

/** Height of one collapsed accordion row (48px button + borders), in px. */
export const DEFAULT_ITEM_ROW_PX = 50;

// Fixed parts of a category card, in px: padding (24) + header row (40)
// + filter/Add row (48) + list bottom padding (4).
const CARD_CHROME_PX = 116;
const EMPTY_STATE_PX = 50; // the "Nothing here yet." message
const CARD_MIN_PX = 190; // never shorter than ~4 grid rows
const CARD_MAX_PX = 650; // taller categories scroll inside the card instead

export function categoryToBlock(category: Category, items: Item[]): LayoutBlock {
  const listHeight = items.length
    ? items.reduce((sum, item) => sum + (ITEM_TYPE_REGISTRY[item.type]?.collapsedRowHeight ?? DEFAULT_ITEM_ROW_PX), 0)
    : EMPTY_STATE_PX;

  return {
    id: category.id,
    heightPx: CARD_CHROME_PX + listHeight,
    minHeightPx: CARD_MIN_PX,
    maxHeightPx: CARD_MAX_PX
  };
}

/**
 * Everything that should be arranged, in the order it should be placed.
 * Pass categories in their current visual order so Auto-Layout tidies the
 * dashboard without reshuffling it. Empty categories go last so they don't
 * take prime spots at the top.
 */
export function collectBlocks(categories: Category[], itemsByCategory: Map<string, Item[]>): LayoutBlock[] {
  const filled: LayoutBlock[] = [];
  const empty: LayoutBlock[] = [];

  for (const category of categories) {
    const items = itemsByCategory.get(category.id) ?? [];
    (items.length ? filled : empty).push(categoryToBlock(category, items));
  }

  // Future widgets: build their blocks here and add them to `filled`.
  return [...filled, ...empty];
}
