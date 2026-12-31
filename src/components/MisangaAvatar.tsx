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
  sm: { box: 'h-10 w-10 p-1', svg: 34 },
  md: { box: 'h-14 w-14 p-1', svg: 48 },
  lg: { box: 'h-20 w-20 p-1.5', svg: 68 },
  xl: { box: 'h-24 w-24 p-2', svg: 84 },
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

const STATE_RING: Record<MisangaState, string> = {
  idle: 'ring-[var(--misanga-blue)]/30',
  greeting: 'ring-[var(--misanga-blue)]/40',
  cooking: 'ring-[var(--brand-pink)]/35',
  cheering: 'ring-[var(--herb-green)]/45',
  'timer-alert': 'ring-[var(--strawberry-alert)]',
  completed: 'ring-[var(--herb-green)]',
  empty: 'ring-[var(--misanga-blue)]/25',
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
      className={`relative inline-flex shrink-0 items-center justify-center rounded-2xl bg-[var(--bg-subtle)] shadow-sm ring-2 ${STATE_RING[state]} ${dims.box} ${className}`}
    >
      <MisangaMascot mood={mood} size={dims.svg} hopping={hopping} />
    </div>
  );
}
