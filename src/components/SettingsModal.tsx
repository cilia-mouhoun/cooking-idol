'use client';

import { ChangeEvent, useRef, useState } from 'react';
import { Download, Moon, Sun, Upload, X, CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '@/store/AppContext';

export function SettingsModal() {
  const {
    settingsOpen,
    setSettingsOpen,
    theme,
    setTheme,
    unitSystem,
    setUnitSystem,
    recipes,
    exportCookbookJson,
    importCookbookJson,
  } = useApp();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  if (!settingsOpen) return null;

  const handleExport = () => {
    const json = exportCookbookJson();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const dateStamp = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `cooking-idol-backup-${dateStamp}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    setFeedback({ type: 'ok', text: `Exported ${recipes.length} recipes & notes safely!` });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importCookbookJson(text);
      if (result.ok) {
        setFeedback({ type: 'ok', text: `Imported ${result.count} recipes from backup.` });
      } else {
        setFeedback({ type: 'err', text: result.error ?? 'Import failed.' });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Could not read that backup file.' });
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4"
      onClick={() => {
        setFeedback(null);
        setSettingsOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Personal Settings and Backup"
        className="card-idol animate-slide-up w-full max-w-md rounded-3xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-4 flex items-center justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
              Settings &amp; Backup
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              Personal preferences stored locally on your device.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setFeedback(null);
              setSettingsOpen(false);
            }}
            aria-label="Close settings"
            className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--bg-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-4">
          {/* Theme Toggle */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5">
            <div className="font-display mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Appearance
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition ${
                  theme === 'light'
                    ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-soft)]'
                }`}
              >
                <Sun className="h-4 w-4" />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-full text-sm font-semibold transition ${
                  theme === 'dark'
                    ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-soft)]'
                }`}
              >
                <Moon className="h-4 w-4" />
                Dark
              </button>
            </div>
          </div>

          {/* Unit Preference */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5">
            <div className="font-display mb-2 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Default Units
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className={`flex h-9 items-center justify-center rounded-full text-sm font-semibold transition ${
                  unitSystem === 'imperial'
                    ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-soft)]'
                }`}
              >
                Imperial (°F, cups)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className={`flex h-9 items-center justify-center rounded-full text-sm font-semibold transition ${
                  unitSystem === 'metric'
                    ? 'bg-[var(--brand-pink)] text-[var(--brand-pink-ink)]'
                    : 'bg-[var(--bg-surface)] text-[var(--text-secondary)] border border-[var(--border-soft)]'
                }`}
              >
                Metric (°C, g)
              </button>
            </div>
          </div>

          {/* Cookbook Backup */}
          <div className="rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-canvas)] p-3.5">
            <div className="font-display mb-1 text-xs font-semibold uppercase tracking-wide text-[var(--text-muted)]">
              Cookbook Backup
            </div>
            <p className="mb-3 text-xs text-[var(--text-secondary)]">
              Saves all {recipes.length} recipes, chef notes, favorites, and uploaded photos into one JSON file.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleExport}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--herb-green)] px-3.5 text-xs font-semibold text-white transition hover:opacity-95"
              >
                <Download className="h-3.5 w-3.5" />
                Export My Cookbook (JSON)
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-3.5 text-xs font-semibold text-[var(--text-primary)] transition hover:border-[var(--brand-pink)]"
              >
                <Upload className="h-3.5 w-3.5" />
                Import Backup
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                onChange={handleImportFile}
                className="hidden"
                aria-label="Import cookbook backup JSON"
              />
            </div>

            {feedback && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold ${
                  feedback.type === 'ok'
                    ? 'bg-[var(--herb-soft)] text-[var(--herb-green)]'
                    : 'bg-[var(--strawberry-alert)]/12 text-[var(--strawberry-alert)]'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" />
                )}
                <span>{feedback.text}</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
