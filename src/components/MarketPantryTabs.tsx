'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { ShoppingBasket } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { PantryJarIcon } from './illustrations/CategoryIcons';

export function MarketPantryTabs() {
  const pathname = usePathname();
  const { groceryList, pantryItems } = useApp();

  const onPantry = pathname.startsWith('/pantry');
  const uncheckedCount = groceryList.filter((i) => !i.checked).length;
  const stockedCount = pantryItems.filter((i) => i.inStock).length;

  return (
    <div
      className="inline-flex rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] p-1 shadow-xs"
      role="tablist"
      aria-label="Market list and pantry switcher"
    >
      <Link
        href="/groceries"
        role="tab"
        aria-selected={!onPantry}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition ${
          !onPantry
            ? 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <ShoppingBasket className="h-3.5 w-3.5" strokeWidth={1.8} />
        <span>Market List</span>
        {uncheckedCount > 0 && (
          <span className="rounded-full bg-[var(--bg-surface)] px-1.5 py-0.5 text-[10px] leading-none text-[var(--herb-green)]">
            {uncheckedCount}
          </span>
        )}
      </Link>

      <Link
        href="/pantry"
        role="tab"
        aria-selected={onPantry}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3.5 text-xs font-bold transition ${
          onPantry
            ? 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
            : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
        }`}
      >
        <PantryJarIcon size={16} />
        <span>My Pantry</span>
        <span
          className={`rounded-full px-1.5 py-0.5 text-[10px] leading-none ${
            onPantry
              ? 'bg-[var(--bg-surface)] text-[var(--misanga-blue)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
          }`}
        >
          {stockedCount}
        </span>
      </Link>
    </div>
  );
}
