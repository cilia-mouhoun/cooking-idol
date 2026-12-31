'use client';

import { MisangaState } from '@/types/recipe';
import { MisangaMascot, MisangaMood } from './MisangaMascot';

interface MisangaAvatarProps {
  state?: MisangaState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  hopping?: boolean;
  happyEyes?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<MisangaAvatarProps['size']>, { box: string; svg: number }> = {
  sm: { box: 'h-10 w-10 p-0.5', svg: 34 },
  md: { box: 'h-14 w-14 p-1', svg: 48 },
  lg: { box: 'h-20 w-20 p-1.5', svg: 68 },
  xl: { box: 'h-28 w-28 p-2', svg: 96 },
};

const STATE_TO_MOOD: Record<MisangaState, MisangaMood> = {
  idle: 'idle',
  greeting: 'happy',
  cooking: 'idle',
  cheering: 'cheering',
  'timer-alert': 'timer-alert',
  completed: 'cheering',
  empty: 'empty',
};

export function MisangaAvatar({
  state = 'idle',
  size = 'md',
  hopping = false,
  happyEyes = false,
  className = '',
}: MisangaAvatarProps) {
  const dims = SIZE_MAP[size];
  const mood = STATE_TO_MOOD[state];

  return (
    <div
      className={`card-storybook relative inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--misanga-sky)] ${dims.box} ${className}`}
    >
      <MisangaMascot mood={mood} size={dims.svg} hopping={hopping} happyEyes={happyEyes} />
    </div>
  );
}
