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
    <p
      className={
        isCook
          ? 'cook-instruction font-medium'
          : 'text-[15px] leading-relaxed text-[var(--text-secondary)]'
      }
    >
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
              className={`font-display mx-1 inline-flex items-center gap-1 rounded-full border border-[var(--brand-pink)]/35 bg-[var(--bg-subtle)] font-semibold text-[var(--brand-pink)] transition hover:bg-[var(--brand-pink)] hover:text-[var(--brand-pink-ink)] active:scale-95 ${
                isCook ? 'h-9 px-3 text-sm' : 'h-7 px-2.5 text-xs'
              }`}
              title={`Start timer: ${token.label}`}
            >
              <Timer className={isCook ? 'h-3.5 w-3.5 shrink-0' : 'h-3 w-3 shrink-0'} />
              <span>{token.value}</span>
            </button>
          );
        }

        if (token.type === 'temp') {
          return (
            <strong
              key={idx}
              className={`font-display rounded-md bg-[var(--misanga-sky)] px-1.5 py-0.5 font-semibold text-[var(--misanga-blue)] ${
                isCook ? 'text-[0.95em]' : 'text-[0.92em]'
              }`}
            >
              {token.value}
            </strong>
          );
        }

        if (token.type === 'quantity') {
          return (
            <strong key={idx} className="font-extrabold text-[var(--text-primary)]">
              {token.value}
            </strong>
          );
        }

        return <span key={idx}>{token.value}</span>;
      })}
    </p>
  );
}
