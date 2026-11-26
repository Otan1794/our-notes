import { FileText, Link2, Image as ImageIcon, Video, CheckSquare, File, MapPin } from 'lucide-react';
import type { ItemType } from '@/types/item';

export interface ItemTypeConfig {
  label: string;
  icon: typeof FileText;
  /**
   * Height in px of this type's collapsed row in a category card. Auto-Layout
   * uses it to size cards. Leave it out unless the row is taller than the
   * standard one (DEFAULT_ITEM_ROW_PX in lib/auto-layout/blocks.ts).
   */
  collapsedRowHeight?: number;
}

/**
 * Adding a new item type (e.g. "restaurant"):
 *   1. Add 'restaurant' to ItemType in types/item.ts
 *   2. Add a RestaurantMetadata interface there
 *   3. Add an entry below with its icon, label, and a form component
 *   4. Only if its collapsed row is a different height, set collapsedRowHeight
 * Nothing in the dashboard, search, or database layer needs to change.
 */
export const ITEM_TYPE_REGISTRY: Record<ItemType, ItemTypeConfig> = {
  note: { label: 'Note', icon: FileText },
  link: { label: 'Link', icon: Link2 },
  image: { label: 'Image', icon: ImageIcon },
  video: { label: 'Video', icon: Video },
  todo: { label: 'Task', icon: CheckSquare },
  document: { label: 'Document', icon: File },
  location: { label: 'Location', icon: MapPin }
};

export function getItemTypeIcon(type: ItemType) {
  return ITEM_TYPE_REGISTRY[type]?.icon ?? File;
}