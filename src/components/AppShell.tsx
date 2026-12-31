'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ShoppingBasket, Flame, PlusCircle, Moon, Sun, Settings } from 'lucide-react';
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
    cookSessions,
    theme,
    toggleTheme,
    unitSystem,
    toggleUnitSystem,
    hasAlertingTimer,
    setSettingsOpen,
  } = useApp();

  const uncheckedGroceries = groceryList.filter((item) => !item.checked).length;
  const activeCookCount = cookSessions.length;

  const navItems = [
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
      href: '/cook',
      label: 'Active Cook',
      icon: Flame,
      active: pathname.startsWith('/cook'),
      badge: activeCookCount,
      highlight: activeCookCount > 0 || hasAlertingTimer,
    },
    {
      href: '/add',
      label: 'Add Recipe',
      icon: PlusCircle,
      active: pathname.startsWith('/add'),
      badge: 0,
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] md:flex">
      {/* Sleek Desktop Sidebar (max 4 items) */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-56 md:shrink-0 md:flex-col md:border-r md:border-[var(--border-soft)] md:bg-[var(--bg-surface)] md:px-3.5 md:py-5">
        <div className="mb-6 flex items-center justify-between gap-2 px-1">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] p-0.5 ring-2 ring-[var(--brand-pink)]/25">
              <MisangaMascot mood="idle" size={32} />
            </div>
            <div>
              <div className="font-display text-base font-bold leading-tight text-[var(--text-primary)]">
                Cooking Idol
              </div>
              <div className="text-[11px] font-semibold text-[var(--text-muted)]">
                with Misanga
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings and backup"
            title="Settings & Backup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] transition hover:border-[var(--brand-pink)] hover:text-[var(--brand-pink)]"
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-display flex h-10 items-center justify-between rounded-xl px-3 text-sm font-semibold transition ${
                  item.active
                    ? 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/70 hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon className="h-4 w-4" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`font-display flex h-5 min-w-[20px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold ${
                      item.highlight
                        ? hasAlertingTimer && item.href === '/cook'
                          ? 'bg-[var(--strawberry-alert)] text-white'
                          : 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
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

        <div className="mt-4 space-y-1.5 border-t border-[var(--border-soft)] pt-3">
          <button
            type="button"
            onClick={toggleUnitSystem}
            className="flex h-8 w-full items-center justify-between rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--brand-pink)]/50"
          >
            <span>Units</span>
            <span className="font-display font-bold text-[var(--brand-pink)]">
              {unitSystem === 'imperial' ? '°F / cups' : '°C / g'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-full items-center justify-between rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-secondary)] transition hover:border-[var(--brand-pink)]/50"
          >
            <span>{theme === 'light' ? 'Light Mode' : 'Dark Mode'}</span>
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5 text-[var(--text-muted)]" />
            ) : (
              <Sun className="h-3.5 w-3.5 text-[var(--butter-star)]" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 pb-24 md:pb-12">{children}</main>

      {/* Persistent Floating Timer Dock */}
      <TimerDock />

      {/* Interactive SVG Chef Misanga Companion */}
      <MisangaCompanion />

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Personal Settings & Cookbook Backup Modal */}
      <SettingsModal />

      {/* Compact Mobile Bottom Tab Bar (max 4 items) */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-md md:hidden"
        aria-label="Mobile Navigation"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`font-display relative flex h-12 flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[11px] font-semibold transition ${
                  item.active
                    ? 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="relative">
                  <Icon className="h-4 w-4" />
                  {item.badge > 0 && (
                    <span
                      className={`font-display absolute -top-1.5 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[9px] font-bold ${
                        item.highlight
                          ? hasAlertingTimer && item.href === '/cook'
                            ? 'bg-[var(--strawberry-alert)] text-white'
                            : 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                          : 'bg-[var(--herb-green)] text-white'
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
