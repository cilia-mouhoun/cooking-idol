'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ShoppingBasket, Flame, Plus, Moon, Sun, Settings, PackageOpen } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { TimerDock } from './TimerDock';
import { ToastContainer } from './ToastContainer';
import { MisangaCompanion } from './MisangaCompanion';
import { MisangaMascot } from './MisangaMascot';
import { SettingsModal } from './SettingsModal';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const {
    groceryList,
    pantryItems,
    cookSessions,
    theme,
    toggleTheme,
    unitSystem,
    toggleUnitSystem,
    hasAlertingTimer,
    setSettingsOpen,
  } = useApp();

  const uncheckedGroceries = groceryList.filter((item) => !item.checked).length;
  const stockedPantryCount = pantryItems.filter((item) => item.inStock).length;
  const activeCookCount = cookSessions.length;

  const sidebarNavItems = [
    {
      href: '/',
      label: 'Recipes',
      icon: BookOpen,
      active: pathname === '/' || pathname.startsWith('/recipes/'),
      badge: 0,
      highlight: false,
    },
    {
      href: '/groceries',
      label: 'Groceries',
      icon: ShoppingBasket,
      active: pathname.startsWith('/groceries'),
      badge: uncheckedGroceries,
      highlight: false,
    },
    {
      href: '/pantry',
      label: 'Pantry',
      icon: PackageOpen,
      active: pathname.startsWith('/pantry'),
      badge: stockedPantryCount,
      highlight: false,
    },
    {
      href: '/cook',
      label: 'Cook',
      icon: Flame,
      active: pathname.startsWith('/cook'),
      badge: activeCookCount,
      highlight: activeCookCount > 0 || hasAlertingTimer,
    },
    {
      href: '/add',
      label: 'Add',
      icon: Plus,
      active: pathname.startsWith('/add'),
      badge: 0,
      highlight: false,
    },
  ];

  const mobileNavItems = [
    sidebarNavItems[0],
    {
      ...sidebarNavItems[1],
      active: pathname.startsWith('/groceries') || pathname.startsWith('/pantry'),
    },
    sidebarNavItems[3],
    sidebarNavItems[4],
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] md:flex">
      {/* Cozy Storybook Desktop Sidebar */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-[var(--border-soft)] md:bg-[var(--bg-surface)] md:px-4 md:py-6">
        <div className="mb-8 flex items-center justify-between gap-2 px-1">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--misanga-sky)] p-0.5">
              <MisangaMascot mood="idle" size={32} />
            </div>
            <div className="min-w-0">
              <div className="font-serif whitespace-nowrap text-[17px] font-medium leading-none tracking-tight text-[var(--text-primary)]">
                Cooking Idol
              </div>
              <div className="mt-1 whitespace-nowrap text-[10px] font-semibold text-[var(--misanga-blue)]">
                with Chef Misanga
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings and backup"
            title="Settings & Backup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition hover:border-[var(--misanga-blue-light)] hover:text-[var(--misanga-blue)]"
          >
            <Settings className="h-3.5 w-3.5" strokeWidth={1.6} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Primary Navigation">
          {sidebarNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex h-9 items-center justify-between rounded-xl px-3 text-[13.5px] font-semibold transition ${
                  item.active
                    ? 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${item.active ? 'text-[var(--misanga-blue)]' : ''}`}
                    strokeWidth={1.7}
                  />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[10.5px] font-bold ${
                      item.highlight
                        ? hasAlertingTimer && item.href === '/cook'
                          ? 'bg-[var(--berry-alert)] text-[#FFFDFB]'
                          : 'bg-[var(--accent-rose)] text-[var(--accent-rose-ink)]'
                        : 'bg-[var(--herb-soft)] text-[var(--herb-green)]'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="mt-4 space-y-1.5 border-t border-[var(--border-soft)] pt-4">
          <button
            type="button"
            onClick={toggleUnitSystem}
            className="flex h-8 w-full items-center justify-between rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--misanga-blue-light)]"
          >
            <span>Units</span>
            <span className="text-[var(--misanga-blue)]">
              {unitSystem === 'imperial' ? '°F / cups' : '°C / g'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-full items-center justify-between rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--accent-rose)]/50"
          >
            <span>{theme === 'light' ? 'Light cream' : 'Evening cocoa'}</span>
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.6} />
            ) : (
              <Sun className="h-3.5 w-3.5 text-[var(--butter-honey)]" strokeWidth={1.6} />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 pb-24 md:pb-14">{children}</main>

      {/* Persistent Floating Timer Dock */}
      <TimerDock />

      {/* Interactive Blue Misanga Companion on Inner Pages */}
      <MisangaCompanion />

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Personal Settings & Backup Modal */}
      <SettingsModal />

      {/* Compact Mobile Bottom Tab Bar */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-sm md:hidden"
        aria-label="Mobile Navigation"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 pt-1">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition ${
                  item.active
                    ? 'bg-[var(--misanga-sky)] text-[var(--misanga-blue)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="relative">
                  <Icon className="h-4 w-4" strokeWidth={item.active ? 1.9 : 1.5} />
                  {item.badge > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                        item.highlight
                          ? hasAlertingTimer && item.href === '/cook'
                            ? 'bg-[var(--berry-alert)] text-[#FFFDFB]'
                            : 'bg-[var(--accent-rose)] text-[var(--accent-rose-ink)]'
                          : 'bg-[var(--herb-green)] text-[#FFFDFB]'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </span>
                <span className="truncate">{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
