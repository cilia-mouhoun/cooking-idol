'use client';

import { Pause, Play, Timer, X, Bell } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { formatTimerClock } from '@/lib/parser/timeParser';

export function TimerDock() {
  const { timers, toggleTimerPause, adjustTimer, dismissTimer, dismissDoneTimers } = useApp();

  if (timers.length === 0) return null;

  const doneCount = timers.filter((t) => t.status === 'done').length;

  return (
    <div
      className="fixed bottom-16 left-4 z-40 flex max-w-[calc(100vw-88px)] flex-col gap-2 md:bottom-6 md:left-[264px]"
      role="region"
      aria-label="Active cooking timers"
    >
      {doneCount > 1 && (
        <button
          type="button"
          onClick={dismissDoneTimers}
          className="self-start rounded-full bg-[var(--clay-alert)] px-3 py-1 text-[11px] font-medium text-[#FFFDFB]"
        >
          Dismiss {doneCount} finished timers
        </button>
      )}

      <div className="flex flex-col gap-2">
        {timers.map((timer) => {
          const isDone = timer.status === 'done';
          const isPaused = timer.status === 'paused';
          const progress =
            timer.totalSeconds > 0
              ? Math.max(
                  0,
                  Math.min(
                    100,
                    ((timer.totalSeconds - timer.remainingSeconds) / timer.totalSeconds) * 100
                  )
                )
              : 100;

          return (
            <div
              key={timer.id}
              className={`card-editorial animate-slide-up relative w-[min(320px,calc(100vw-88px))] overflow-hidden rounded-2xl border bg-[var(--bg-surface)] p-2.5 ${
                isDone
                  ? 'timer-alert-pulse border-[var(--clay-alert)]'
                  : 'border-[var(--border-soft)]'
              }`}
            >
              {/* Hairline progress track */}
              <div className="absolute inset-x-0 bottom-0 h-[2px] bg-[var(--bg-subtle)]">
                <div
                  className={`h-full transition-all duration-500 ${
                    isDone ? 'bg-[var(--clay-alert)]' : 'bg-[var(--sage)]'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full ${
                      isDone
                        ? 'bg-[var(--clay-alert)] text-[#FFFDFB]'
                        : 'bg-[var(--honey-soft)] text-[var(--honey)]'
                    }`}
                  >
                    {isDone ? (
                      <Bell className="h-3.5 w-3.5" strokeWidth={1.6} />
                    ) : (
                      <Timer className="h-3.5 w-3.5" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-[11px] font-medium text-[var(--text-secondary)]">
                      {timer.label}
                    </div>
                    <div
                      className={`font-serif text-sm font-medium tabular-nums leading-tight ${
                        isDone ? 'text-[var(--clay-alert)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {isDone ? '00:00 · Done' : formatTimerClock(timer.remainingSeconds)}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustTimer(timer.id, 60)}
                    className="flex h-7 items-center justify-center rounded-full border border-[var(--border-soft)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    title="Add 1 minute"
                  >
                    +1m
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTimer(timer.id, 300)}
                    className="flex h-7 items-center justify-center rounded-full border border-[var(--border-soft)] px-2 text-[11px] font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)]"
                    title="Add 5 minutes"
                  >
                    +5m
                  </button>
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() => toggleTimerPause(timer.id)}
                      className="flex h-7 w-7 items-center justify-center rounded-full bg-[var(--sage-soft)] text-[var(--sage)]"
                      aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
                    >
                      {isPaused ? (
                        <Play className="h-3 w-3" strokeWidth={1.6} />
                      ) : (
                        <Pause className="h-3 w-3" strokeWidth={1.6} />
                      )}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => dismissTimer(timer.id)}
                    className="flex h-7 w-7 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    aria-label="Dismiss timer"
                  >
                    <X className="h-3.5 w-3.5" strokeWidth={1.5} />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
