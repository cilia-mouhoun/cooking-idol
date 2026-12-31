'use client';

import { Timer } from 'lucide-react';
import { UnitSystem } from '@/types/recipe';
import { tokenizeStepInstruction } from '@/lib/parser/timeParser';

interface StepTextProps {
  instruction: string;
  unitSystem: UnitSystem;
  onStartTimer?: (label: string, durationSeconds: number) => void;
  size?: 'normal' | 'cook';
}

export function StepText({
  instruction,
  unitSystem,
  onStartTimer,
  size = 'normal',
}: StepTextProps) {
  const tokens = tokenizeStepInstruction(instruction, unitSystem);
  const isCook = size === 'cook';

  return (
    <p className={isCook ? 'cook-instruction font-medium' : 'text-[15px] leading-relaxed text-[var(--ink-secondary)]'}>
      {tokens.map((token, idx) => {
        if (token.type === 'timer') {
          return (
            <button
              key={idx}
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onStartTimer?.(token.label, token.durationSeconds);
              }}
              className={`mx-1 inline-flex items-center gap-1.5 rounded-full border border-[var(--accent)]/40 bg-[var(--accent-soft)] font-extrabold text-[var(--accent)] transition hover:scale-[1.03] hover:bg-[var(--accent)] hover:text-[var(--accent-ink)] active:scale-95 ${
                isCook ? 'min-h-[44px] px-3.5 py-1 text-[17px]' : 'px-2.5 py-0.5 text-xs'
              }`}
              title={`Start timer: ${token.label}`}
            >
              <Timer className={isCook ? 'h-4 w-4 shrink-0' : 'h-3 w-3 shrink-0'} />
              <span>{token.value}</span>
            </button>
          );
        }

        if (token.type === 'temp') {
          return (
            <strong
              key={idx}
              className={`rounded-md bg-[var(--sky-soft)] px-1.5 py-0.5 font-extrabold text-[var(--sky)] ${
                isCook ? 'text-[1em]' : 'text-[0.95em]'
              }`}
            >
              {token.value}
            </strong>
          );
        }

        if (token.type === 'quantity') {
          return (
            <strong key={idx} className="font-extrabold text-[var(--cook-ink)] dark:text-white">
              {token.value}
            </strong>
          );
        }

        return <span key={idx}>{token.value}</span>;
      })}
    </p>
  );
}
