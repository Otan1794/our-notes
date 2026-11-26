'use client';

import { useState } from 'react';
import { ChevronRight, Clock, Star } from 'lucide-react';
import type { Item, TodoMetadata } from '@/types/item';
import { getItemTypeIcon } from './registry';
import { getDueDateUrgency } from '@/lib/due-date';
import { ItemDialog } from './ItemDialog';

/**
 * The compact list of items inside a category card. Each row is one line;
 * tapping it opens the whole item in a modal (ItemDialog) instead of
 * expanding inside the card, so nothing is squeezed by the card's size.
 */

const RADIUS = 16;
const RIM = 'rgba(255, 255, 255, 0.9)'; // bright glass edge
const DIVIDER = 'rgba(31, 41, 55, 0.09)'; // hairline between rows

export function ItemList({ items }: { items: Item[] }) {
  const [openId, setOpenId] = useState<string | null>(null);

  // Look the item up on every render rather than storing it, so the modal
  // always shows fresh data after an edit or favorite, and closes by itself
  // if the item is deleted, archived or moved out of this category.
  const openItem = items.find((item) => item.id === openId) ?? null;

  return (
    <>
      <ul
        className="overflow-hidden"
        style={{
          borderRadius: RADIUS,
          border: `1px solid ${RIM}`,
          background: 'linear-gradient(135deg, rgba(255,255,255,0.84), rgba(255,255,255,0.54))'
        }}
      >
        {items.map((item, index) => (
          <ItemRow key={item.id} item={item} showDivider={index > 0} onOpen={() => setOpenId(item.id)} />
        ))}
      </ul>

      <ItemDialog item={openItem} onClose={() => setOpenId(null)} />
    </>
  );
}

function ItemRow({ item, showDivider, onOpen }: { item: Item; showDivider: boolean; onOpen: () => void }) {
  const Icon = getItemTypeIcon(item.type);

  // Small at-a-glance status so a row still tells you something without opening it.
  const todo = item.type === 'todo' ? (item.metadata as TodoMetadata) : null;
  const checklist = todo?.checklist ?? [];
  const doneCount = checklist.filter((l) => l.done).length;
  const overdue = todo?.dueDate ? getDueDateUrgency(todo.dueDate) === 'overdue' : false;

  return (
    <li style={showDivider ? { borderTop: `1px solid ${DIVIDER}` } : undefined}>
      <button
        onClick={onOpen}
        aria-haspopup="dialog"
        className="flex min-h-[48px] w-full items-center justify-between gap-3 px-3 py-2.5 text-left transition hover:bg-white/50 active:bg-white/60"
      >
        <span className="flex min-w-0 items-center gap-3">
          <Icon size={18} className="shrink-0 text-teal" />
          <span className="truncate font-display text-sm font-semibold text-ink">{item.title}</span>
        </span>

        <span className="flex shrink-0 items-center gap-2">
          {overdue && <Clock size={14} className="text-coral" aria-label="Overdue" />}
          {checklist.length > 0 && (
            <span className="text-xs tabular-nums text-muted">
              {doneCount}/{checklist.length}
            </span>
          )}
          {item.isFavorite && <Star size={14} className="fill-coral text-coral" aria-label="Favorite" />}
          <ChevronRight size={18} className="text-muted" />
        </span>
      </button>
    </li>
  );
}
