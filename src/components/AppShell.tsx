'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { BookOpen, ShoppingBasket, Flame, Plus, Moon, Sun, Settings } from 'lucide-react';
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

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] md:flex">
      {/* Serene Matte Desktop Sidebar */}
      <aside className="hidden md:sticky md:top-0 md:flex md:h-screen md:w-60 md:shrink-0 md:flex-col md:border-r md:border-[var(--border-soft)] md:bg-[var(--bg-surface)] md:px-4 md:py-6">
        <div className="mb-8 flex items-center justify-between gap-2 px-1">
          <Link href="/" className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-0.5">
              <MisangaMascot mood="idle" size={30} />
            </div>
            <div className="min-w-0">
              <div className="font-serif whitespace-nowrap text-[16px] font-medium leading-none tracking-tight text-[var(--text-primary)]">
                Cooking Idol
              </div>
              <div className="mt-1 whitespace-nowrap text-[9.5px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
                Personal Cookbook
              </div>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setSettingsOpen(true)}
            aria-label="Open settings and backup"
            title="Settings & Backup"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
          >
            <Settings className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1" aria-label="Primary Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex h-9 items-center justify-between rounded-lg px-3 text-[13px] font-medium tracking-wide transition ${
                  item.active
                    ? 'bg-[var(--accent-soft)] text-[var(--text-primary)]'
                    : 'text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <Icon
                    className={`h-4 w-4 ${item.active ? 'text-[var(--accent-primary)]' : ''}`}
                    strokeWidth={1.5}
                  />
                  {item.label}
                </span>
                {item.badge > 0 && (
                  <span
                    className={`flex h-4.5 min-w-[18px] items-center justify-center rounded-full px-1.5 text-[10px] font-semibold ${
                      item.highlight
                        ? hasAlertingTimer && item.href === '/cook'
                          ? 'bg-[var(--clay-alert)] text-[#FFFDFB]'
                          : 'bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                        : 'bg-[var(--sage-soft)] text-[var(--sage)]'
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
            className="flex h-8 w-full items-center justify-between rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)]"
          >
            <span>Units</span>
            <span className="text-[var(--text-primary)]">
              {unitSystem === 'imperial' ? 'Imperial' : 'Metric'}
            </span>
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            className="flex h-8 w-full items-center justify-between rounded-lg border border-[var(--border-soft)] bg-[var(--bg-canvas)] px-3 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)]"
          >
            <span>{theme === 'light' ? 'Light linen' : 'Velvet dark'}</span>
            {theme === 'light' ? (
              <Moon className="h-3.5 w-3.5 text-[var(--text-muted)]" strokeWidth={1.5} />
            ) : (
              <Sun className="h-3.5 w-3.5 text-[var(--honey)]" strokeWidth={1.5} />
            )}
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="min-w-0 flex-1 pb-24 md:pb-14">{children}</main>

      {/* Persistent Floating Timer Dock */}
      <TimerDock />

      {/* Bespoke Storybook SVG Misanga Companion */}
      <MisangaCompanion />

      {/* Toast Notifications */}
      <ToastContainer />

      {/* Personal Settings & Backup Modal */}
      <SettingsModal />

      {/* Quiet Mobile Bottom Tab Bar */}
      <nav
        className="pb-safe fixed inset-x-0 bottom-0 z-30 border-t border-[var(--border-soft)] bg-[var(--bg-surface)]/95 backdrop-blur-sm md:hidden"
        aria-label="Mobile Navigation"
      >
        <div className="mx-auto grid max-w-lg grid-cols-4 gap-1 px-2 pt-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`relative flex h-12 flex-col items-center justify-center gap-0.5 rounded-lg px-1 text-[10px] font-medium tracking-wide transition ${
                  item.active
                    ? 'text-[var(--accent-primary)]'
                    : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
                }`}
              >
                <span className="relative">
                  <Icon className="h-4 w-4" strokeWidth={item.active ? 1.8 : 1.5} />
                  {item.badge > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-2.5 flex h-3.5 min-w-[14px] items-center justify-center rounded-full px-1 text-[9px] font-semibold ${
                        item.highlight
                          ? hasAlertingTimer && item.href === '/cook'
                            ? 'bg-[var(--clay-alert)] text-[#FFFDFB]'
                            : 'bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                          : 'bg-[var(--sage)] text-[#FFFDFB]'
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
