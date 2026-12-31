'use client';

import { ChangeEvent, useRef, useState } from 'react';
import { Download, Moon, Sun, Upload, X, Check, AlertCircle } from 'lucide-react';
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
    setFeedback({ type: 'ok', text: `Exported ${recipes.length} recipes and notes.` });
  };

  const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const result = importCookbookJson(text);
      if (result.ok) {
        setFeedback({ type: 'ok', text: `Restored ${result.count} recipes from backup.` });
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
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#2D2320]/35 p-4 backdrop-blur-[2px]"
      onClick={() => {
        setFeedback(null);
        setSettingsOpen(false);
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Personal Settings and Backup"
        className="card-editorial animate-slide-up w-full max-w-md rounded-2xl border border-[var(--border-soft)] bg-[var(--bg-surface)] p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-5 flex items-start justify-between gap-2">
          <div>
            <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
              Settings &amp; Backup
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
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
            className="flex h-8 w-8 items-center justify-center rounded-full border border-[var(--border-soft)] text-[var(--text-muted)] transition hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
          >
            <X className="h-3.5 w-3.5" strokeWidth={1.5} />
          </button>
        </div>

        <div className="space-y-4">
          {/* Theme Toggle */}
          <div className="border-b border-[var(--border-soft)] pb-4">
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Appearance
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setTheme('light')}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-full border text-[13px] font-medium tracking-wide transition ${
                  theme === 'light'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Sun className="h-3.5 w-3.5" strokeWidth={1.5} />
                Light
              </button>
              <button
                type="button"
                onClick={() => setTheme('dark')}
                className={`flex h-9 items-center justify-center gap-1.5 rounded-full border text-[13px] font-medium tracking-wide transition ${
                  theme === 'dark'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                <Moon className="h-3.5 w-3.5" strokeWidth={1.5} />
                Dark
              </button>
            </div>
          </div>

          {/* Unit Preference */}
          <div className="border-b border-[var(--border-soft)] pb-4">
            <div className="mb-2 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Default Units
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => setUnitSystem('imperial')}
                className={`flex h-9 items-center justify-center rounded-full border text-[13px] font-medium tracking-wide transition ${
                  unitSystem === 'imperial'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                Imperial (°F, cups)
              </button>
              <button
                type="button"
                onClick={() => setUnitSystem('metric')}
                className={`flex h-9 items-center justify-center rounded-full border text-[13px] font-medium tracking-wide transition ${
                  unitSystem === 'metric'
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-[var(--accent-ink)]'
                    : 'border-[var(--border-soft)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]'
                }`}
              >
                Metric (°C, g)
              </button>
            </div>
          </div>

          {/* Cookbook Backup */}
          <div>
            <div className="mb-1 text-[11px] font-medium uppercase tracking-[0.12em] text-[var(--text-muted)]">
              Cookbook Backup
            </div>
            <p className="mb-3 text-xs leading-relaxed text-[var(--text-secondary)]">
              Export all {recipes.length} recipes, chef notes, favorites, and uploaded photos as one JSON file.
            </p>
            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={handleExport}
                className="flex h-9 flex-1 items-center justify-center gap-1.5 rounded-full bg-[var(--sage)] px-4 text-[13px] font-medium tracking-wide text-[#FFFDFB] transition hover:opacity-92"
              >
                <Download className="h-3.5 w-3.5" strokeWidth={1.5} />
                Export My Cookbook (JSON)
              </button>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="flex h-9 items-center justify-center gap-1.5 rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] px-4 text-[13px] font-medium tracking-wide text-[var(--text-primary)] transition hover:border-[var(--border-strong)]"
              >
                <Upload className="h-3.5 w-3.5" strokeWidth={1.5} />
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
                className={`mt-3 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-medium ${
                  feedback.type === 'ok'
                    ? 'bg-[var(--sage-soft)] text-[var(--sage)]'
                    : 'bg-[var(--accent-soft)] text-[var(--clay-alert)]'
                }`}
              >
                {feedback.type === 'ok' ? (
                  <Check className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
                ) : (
                  <AlertCircle className="h-3.5 w-3.5 shrink-0" strokeWidth={1.7} />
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
