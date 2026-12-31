'use client';

import { Pause, Play, Timer, X, BellRing } from 'lucide-react';
import { useApp } from '@/store/AppContext';
import { formatTimerClock } from '@/lib/parser/timeParser';

export function TimerDock() {
  const { timers, toggleTimerPause, adjustTimer, dismissTimer, dismissDoneTimers } = useApp();

  if (timers.length === 0) return null;

  const doneCount = timers.filter((t) => t.status === 'done').length;

  return (
    <div
      className="fixed bottom-[68px] left-3 z-40 flex max-w-[calc(100vw-80px)] flex-col gap-2 md:bottom-5 md:left-[240px]"
      role="region"
      aria-label="Active cooking timers"
    >
      {doneCount > 1 && (
        <button
          type="button"
          onClick={dismissDoneTimers}
          className="font-display self-start rounded-full bg-[var(--strawberry-alert)] px-3 py-1 text-xs font-bold text-white shadow-md"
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
              className={`card-idol animate-slide-up relative w-[min(330px,calc(100vw-82px))] overflow-hidden rounded-2xl border bg-[var(--bg-surface)] p-2.5 ${
                isDone
                  ? 'timer-alert-pulse border-[var(--strawberry-alert)]'
                  : 'border-[var(--border-soft)]'
              }`}
            >
              {/* Subtle progress track */}
              <div className="absolute inset-x-0 bottom-0 h-1 bg-[var(--bg-subtle)]">
                <div
                  className={`h-full transition-all duration-500 ${
                    isDone ? 'bg-[var(--strawberry-alert)]' : 'bg-[var(--herb-green)]'
                  }`}
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl ${
                      isDone
                        ? 'bg-[var(--strawberry-alert)] text-white'
                        : 'bg-[var(--carrot-pop)]/15 text-[var(--carrot-pop)]'
                    }`}
                  >
                    {isDone ? (
                      <BellRing className="h-4 w-4 animate-bounce" />
                    ) : (
                      <Timer className="h-4 w-4" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <div className="font-display truncate text-[11px] font-bold text-[var(--text-primary)]">
                      {timer.label}
                    </div>
                    <div
                      className={`font-display text-sm font-bold tabular-nums leading-tight ${
                        isDone ? 'text-[var(--strawberry-alert)]' : 'text-[var(--text-primary)]'
                      }`}
                    >
                      {isDone ? '00:00 — Done!' : formatTimerClock(timer.remainingSeconds)}
                    </div>
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => adjustTimer(timer.id, 60)}
                    className="flex h-8 items-center justify-center rounded-full bg-[var(--bg-subtle)] px-2 text-[11px] font-bold text-[var(--text-primary)] hover:bg-[var(--border-soft)]"
                    title="Add 1 minute"
                  >
                    +1m
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTimer(timer.id, 300)}
                    className="flex h-8 items-center justify-center rounded-full bg-[var(--bg-subtle)] px-2 text-[11px] font-bold text-[var(--text-primary)] hover:bg-[var(--border-soft)]"
                    title="Add 5 minutes"
                  >
                    +5m
                  </button>
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() => toggleTimerPause(timer.id)}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--herb-soft)] text-[var(--herb-green)] hover:opacity-90"
                      aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
                    >
                      {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => dismissTimer(timer.id)}
                    className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    aria-label="Dismiss timer"
                  >
                    <X className="h-3.5 w-3.5" />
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
