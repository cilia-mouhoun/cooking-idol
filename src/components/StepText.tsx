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
          : 'text-[14.5px] leading-relaxed text-[var(--text-secondary)]'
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
              className={`mx-1 inline-flex items-center gap-1 rounded-full border border-[var(--butter-honey)]/55 bg-[var(--butter-soft)] font-bold text-[#7A5610] transition hover:border-[var(--misanga-blue)] hover:bg-[var(--misanga-blue)] hover:text-[#FFFDFB] active:scale-95 dark:text-[var(--butter-honey)] ${
                isCook ? 'h-8 px-3 text-[13px]' : 'h-6 px-2.5 text-[11.5px]'
              }`}
              title={`Start timer: ${token.label}`}
            >
              <Timer className="h-3 w-3 shrink-0" strokeWidth={1.8} />
              <span>{token.value}</span>
            </button>
          );
        }

        if (token.type === 'temp') {
          return (
            <strong
              key={idx}
              className="rounded-md bg-[var(--misanga-sky)] px-1.5 py-0.5 font-bold text-[var(--misanga-blue)]"
            >
              {token.value}
            </strong>
          );
        }

        if (token.type === 'quantity') {
          return (
            <strong key={idx} className="font-bold text-[var(--text-primary)]">
              {token.value}
            </strong>
          );
        }

        return <span key={idx}>{token.value}</span>;
      })}
    </p>
  );
}
