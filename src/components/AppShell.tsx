'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ShoppingBasket, Flame, PlusCircle, Moon, Sun } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { TimerDock } from './TimerDock';
import { ToastContainer } from './ToastContainer';

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { groceryList, cookSessions, theme, toggleTheme, unitSystem, toggleUnitSystem, hasAlertingTimer } =
    useApp();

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
      label: '+ Import',
      icon: PlusCircle,
      active: pathname.startsWith('/add'),
      badge: 0,
      highlight: false,
    },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] md:flex">
      {/* Desktop Sidebar (max 4 items, flat & calm) */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-[var(--border-soft)] md:bg-[var(--bg-surface)] md:px-4 md:py-6">
        <Link href="/" className="mb-8 flex items-center gap-3 px-2">
          <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-[var(--bg-subtle)] p-1 ring-2 ring-[var(--brand-pink)]/30">
            <img
              src="/misanga/misanga-cheer.png"
              alt="Cooking Idol mascot Misanga"
              className="h-full w-full object-contain"
            />
          </div>
          <div>
            <div className="text-lg font-extrabold tracking-tight text-[var(--text-primary)]">
              Cooking Idol
            </div>
            <div className="text-[11px] font-semibold text-[var(--text-muted)]">
              with Chef Misanga
            </div>
          </div>
        </Link>

        <nav className="flex flex-1 flex-col gap-1.5" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex min-h-[52px] items-center justify-between rounded-2xl px-3.5 text-sm font-bold transition ${
                  item.active
                    ? 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]/70 hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-5 w-5" />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`flex h-6 min-w-[24px] items-center justify-center rounded-full px-1.5 text-xs font-extrabold ${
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

        <div className="mt-6 space-y-2 border-t border-[var(--border-soft)] pt-4">
          <button
            type="button"
            onClick={toggleUnitSystem}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-secondary)] transition hover:border-[var(--brand-pink)]/50"
          >
            <span>Default Units</span>
            <span className="rounded-lg bg-[var(--bg-subtle)] px-2 py-0.5 text-[var(--text-primary)]">
              {unitSystem === 'imperial' ? 'Imperial (°F)' : 'Metric (°C)'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex min-h-[44px] w-full items-center justify-between rounded-xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-secondary)] transition hover:border-[var(--brand-pink)]/50"
          >
            <span>{theme === 'light' ? 'Light Mode' : 'Dark Mode'}</span>
            {theme === 'light' ? (
              <Moon className="h-4 w-4 text-[var(--text-muted)]" />
            ) : (
              <Sun className="h-4 w-4 text-[var(--butter-star)]" />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 pb-28 md:pb-12">{children}</main>

      {/* Persistent Floating Timer Dock */}
      <TimerDock />

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Mobile Bottom Tab Bar (max 4 items) */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-md md:hidden"
        aria-label="Mobile Navigation"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 pt-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl px-1 text-[11px] font-bold transition ${
                  item.active
                    ? 'bg-[var(--bg-subtle)] text-[var(--brand-pink)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" />
                  {item.badge > 0 && (
                    <span
                      className={`absolute -top-2 -right-2.5 flex h-4 min-w-[16px] items-center justify-center rounded-full px-1 text-[10px] font-extrabold ${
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
