'use client';

import { MisangaState } from '@/types/recipe';
import { MISANGA_STATES } from '@/lib/misanga';

interface MisangaAvatarProps {
  state?: MisangaState;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const SIZE_MAP: Record<NonNullable<MisangaAvatarProps['size']>, string> = {
  sm: 'h-12 w-12 p-1',
  md: 'h-16 w-16 p-1.5',
  lg: 'h-24 w-24 p-2',
  xl: 'h-32 w-32 p-2.5',
};

export function MisangaAvatar({
  state = 'idle',
  size = 'md',
  className = '',
}: MisangaAvatarProps) {
  const config = MISANGA_STATES[state];

  return (
    <div
      className={`relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-3xl bg-[#FFF6F2] dark:bg-[#2A2522] shadow-sm ring-2 ${config.ringClass} ${SIZE_MAP[size]} ${className}`}
      aria-label={config.alt}
    >
      <img
        src={config.image}
        alt={config.alt}
        className={`h-full w-full object-contain select-none ${config.animationClass}`}
        draggable={false}
      />
    </div>
  );
}
