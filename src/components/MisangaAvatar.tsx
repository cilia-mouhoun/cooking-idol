'use client';

import { MisangaState } from '@/types/recipe';
import { MisangaMascot, MisangaMood } from './MisangaMascot';

interface MisangaAvatarProps {
  state?: MisangaState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  hopping?: boolean;
  className?: string;
}

const SIZE_MAP: Record<NonNullable<MisangaAvatarProps['size']>, { box: string; svg: number }> = {
  sm: { box: 'h-10 w-10 p-1', svg: 32 },
  md: { box: 'h-14 w-14 p-1', svg: 44 },
  lg: { box: 'h-16 w-16 p-1.5', svg: 52 },
  xl: { box: 'h-24 w-24 p-2', svg: 78 },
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
  className = '',
}: MisangaAvatarProps) {
  const dims = SIZE_MAP[size];
  const mood = STATE_TO_MOOD[state];

  return (
    <div
      className={`card-editorial relative inline-flex shrink-0 items-center justify-center rounded-full border border-[var(--border-soft)] bg-[var(--bg-surface)] ${dims.box} ${className}`}
    >
      <MisangaMascot mood={mood} size={dims.svg} hopping={hopping} />
    </div>
  );
}
