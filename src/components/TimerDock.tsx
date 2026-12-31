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
      className="fixed bottom-20 left-3 z-40 flex max-w-[calc(100vw-24px)] flex-col gap-2 md:bottom-6 md:left-[264px]"
      role="region"
      aria-label="Active cooking timers"
    >
      {doneCount > 1 && (
        <button
          type="button"
          onClick={dismissDoneTimers}
          className="self-start rounded-full bg-[var(--strawberry-alert)] px-3 py-1 text-xs font-bold text-white shadow-md"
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
              ? Math.max(0, Math.min(100, ((timer.totalSeconds - timer.remainingSeconds) / timer.totalSeconds) * 100))
              : 100;

          return (
            <div
              key={timer.id}
              className={`card-idol animate-slide-up relative w-[min(360px,calc(100vw-24px))] overflow-hidden rounded-2xl border bg-[var(--bg-surface)] p-3 ${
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
                <div className="flex min-w-0 items-center gap-2.5">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                      isDone
                        ? 'bg-[var(--strawberry-alert)] text-white'
                        : 'bg-[var(--carrot-pop)]/15 text-[var(--carrot-pop)]'
                    }`}
                  >
                    {isDone ? <BellRing className="h-5 w-5 animate-bounce" /> : <Timer className="h-5 w-5" />}
                  </div>
                  <div className="min-w-0">
                    <div className="truncate text-xs font-bold text-[var(--text-primary)]">
                      {timer.label}
                    </div>
                    <div
                      className={`font-mono text-lg font-extrabold tabular-nums leading-tight ${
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
                    className="flex h-9 min-w-[38px] items-center justify-center rounded-xl bg-[var(--bg-subtle)] px-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--border-soft)]"
                    title="Add 1 minute"
                  >
                    +1m
                  </button>
                  <button
                    type="button"
                    onClick={() => adjustTimer(timer.id, 300)}
                    className="flex h-9 min-w-[38px] items-center justify-center rounded-xl bg-[var(--bg-subtle)] px-1.5 text-xs font-bold text-[var(--text-primary)] hover:bg-[var(--border-soft)]"
                    title="Add 5 minutes"
                  >
                    +5m
                  </button>
                  {!isDone && (
                    <button
                      type="button"
                      onClick={() => toggleTimerPause(timer.id)}
                      className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--herb-soft)] text-[var(--herb-green)] hover:opacity-90"
                      aria-label={isPaused ? 'Resume timer' : 'Pause timer'}
                    >
                      {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => dismissTimer(timer.id)}
                    className="flex h-9 w-9 items-center justify-center rounded-xl text-[var(--text-muted)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                    aria-label="Dismiss timer"
                  >
                    <X className="h-4 w-4" />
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
