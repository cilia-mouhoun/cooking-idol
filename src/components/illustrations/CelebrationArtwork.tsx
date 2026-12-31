'use client';

import { MisangaMascot } from '../MisangaMascot';

/**
 * Cheering blue Misanga surrounded by hand-drawn floating blush petals,
 * eucalyptus leaves, and twinkling butter-honey stars for Cook Mode completion.
 */
export function CelebrationArtwork() {
  return (
    <div className="relative mx-auto flex h-36 w-56 items-center justify-center overflow-hidden select-none">
      {/* Floating hand-drawn petals & stars */}
      <svg viewBox="0 0 220 140" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
        {/* Butter-honey stars */}
        <path d="M28 34L30.5 27L33 34L40 36.5L33 39L30.5 46L28 39L21 36.5L28 34Z" fill="#E6B555" className="sparkle-burst" />
        <path d="M188 26L190 20L192 26L198 28L192 30L190 36L188 30L182 28L188 26Z" fill="#E6B555" className="sparkle-burst-delayed" />
        <path d="M174 88L176 83L178 88L183 90L178 92L176 97L174 92L169 90L174 88Z" fill="#7DB0F2" className="sparkle-burst" />

        {/* Blush petals & sage leaves */}
        <ellipse cx="44" cy="76" rx="7" ry="4" transform="rotate(-35 44 76)" fill="#EABAC0" stroke="#332521" strokeWidth="1" className="petal-float" style={{ animationDelay: '0s' }} />
        <ellipse cx="170" cy="52" rx="7" ry="4" transform="rotate(28 170 52)" fill="#7DB0F2" stroke="#332521" strokeWidth="1" className="petal-float" style={{ animationDelay: '0.6s' }} />
        <ellipse cx="64" cy="18" rx="6.5" ry="3.5" transform="rotate(18 64 18)" fill="#7BB389" stroke="#332521" strokeWidth="1" className="petal-float" style={{ animationDelay: '1.1s' }} />
        <ellipse cx="152" cy="16" rx="6" ry="3.5" transform="rotate(-24 152 16)" fill="#EABAC0" stroke="#332521" strokeWidth="1" className="petal-float" style={{ animationDelay: '1.7s' }} />
        <circle cx="36" cy="108" r="4" fill="#C87D87" opacity="0.7" />
        <circle cx="192" cy="112" r="3.5" fill="#5B8E68" opacity="0.7" />
      </svg>

      {/* Cheering blue Misanga */}
      <div className="relative z-10">
        <MisangaMascot mood="cheering" size={114} happyEyes />
      </div>
    </div>
  );
}
