'use client';

import { Dialog, DialogContent, DialogTitle } from '@/components/ui/dialog';
import type { Item } from '@/types/item';
import { ItemCard } from './ItemCard';

/**
 * Full view of one item in a modal. Pass the item to show, or null to keep it
 * closed. The body is mounted only while open, so a playing video stops and a
 * map iframe is dropped as soon as the modal closes.
 *
 * Whatever ItemCard can render (video, link, map, task, note...) shows here at
 * full size, so a new item type needs no changes in this file.
 */
export function ItemDialog({ item, onClose }: { item: Item | null; onClose: () => void }) {
  return (
    <Dialog open={item !== null} onOpenChange={(open) => !open && onClose()}>
      {/* max-w-2xl overrides the default max-w-md so videos and maps have room. */}
      <DialogContent className="max-w-2xl">
        {item && (
          <>
            {/* pr-8 keeps a long title clear of the close button */}
            <DialogTitle className="break-words pr-8 font-display text-lg font-semibold text-ink">
              {item.title}
            </DialogTitle>
            <div className="mt-3">
              <ItemCard item={item} bare expanded />
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
