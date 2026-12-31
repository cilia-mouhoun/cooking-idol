'use client';

export type MisangaMood = 'idle' | 'happy' | 'tip' | 'cheering' | 'timer-alert' | 'empty';

interface MisangaMascotProps {
  mood?: MisangaMood;
  size?: number;
  hopping?: boolean;
  className?: string;
}

/**
 * Custom kawaii mini-chef SVG mascot inspired by Misanga.
 * Uses Cooking Idol's exact CSS custom properties so it adapts seamlessly
 * between Strawberry Cream Light Mode and Evening Berry Cocoa Dark Mode.
 */
export function MisangaMascot({
  mood = 'idle',
  size = 64,
  hopping = false,
  className = '',
}: MisangaMascotProps) {
  const motionClass = hopping
    ? 'misanga-hop'
    : mood === 'timer-alert'
      ? 'misanga-wiggle'
      : mood === 'cheering'
        ? 'misanga-celebrate'
        : mood === 'tip'
          ? 'misanga-bob'
          : 'misanga-float';

  const isAlert = mood === 'timer-alert';
  const isCheering = mood === 'cheering' || mood === 'happy';
  const isTip = mood === 'tip';
  const isEmpty = mood === 'empty';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none overflow-visible ${motionClass} ${className}`}
      role="img"
      aria-label="Chef Misanga mascot"
    >
      {/* Floating Sparkles */}
      <g className="misanga-sparkle-1">
        <path
          d="M16 30L18 24L20 30L26 32L20 34L18 40L16 34L10 32L16 30Z"
          fill={isAlert ? 'var(--strawberry-alert)' : 'var(--butter-star)'}
        />
      </g>
      <g className="misanga-sparkle-2">
        <path
          d="M102 22L103.5 17.5L105 22L109.5 23.5L105 25L103.5 29.5L102 25L97.5 23.5L102 22Z"
          fill={isAlert ? 'var(--carrot-pop)' : 'var(--brand-pink-light)'}
        />
      </g>
      {isCheering && (
        <circle cx="98" cy="44" r="3" fill="var(--butter-star)" className="misanga-sparkle-1" />
      )}

      {/* Soft ground shadow */}
      <ellipse cx="60" cy="109" rx="26" ry="5" fill="var(--brand-pink)" opacity="0.14" />

      {/* Cute Antennae with Butter-Star Tips */}
      <path
        d="M36 47L21 37"
        stroke="var(--misanga-blue)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="20" cy="36" r="4.5" fill="var(--butter-star)" stroke="#3A2520" strokeWidth="1.5" />
      <path
        d="M84 47L99 37"
        stroke="var(--misanga-blue)"
        strokeWidth="4.5"
        strokeLinecap="round"
      />
      <circle cx="100" cy="36" r="4.5" fill="var(--butter-star)" stroke="#3A2520" strokeWidth="1.5" />

      {/* Mini Wooden Spoon behind shoulder */}
      <g transform={isCheering ? 'rotate(-18 28 74)' : 'rotate(-30 28 74)'}>
        <rect x="20" y="54" width="6" height="36" rx="3" fill="#B67C4E" stroke="#3A2520" strokeWidth="1.6" />
        <ellipse cx="23" cy="51" rx="8" ry="10" fill="#CE9462" stroke="#3A2520" strokeWidth="1.6" />
        <ellipse cx="23" cy="50" rx="4.2" ry="5.5" fill="#B67C4E" opacity="0.65" />
      </g>

      {/* Little Herb-Green Boots */}
      <ellipse cx="46" cy="101" rx="11" ry="7" fill="var(--herb-green)" stroke="#3A2520" strokeWidth="2" />
      <ellipse cx="74" cy="101" rx="11" ry="7" fill="var(--herb-green)" stroke="#3A2520" strokeWidth="2" />
      <ellipse cx="43" cy="99" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.35" />
      <ellipse cx="71" cy="99" rx="3.5" ry="1.8" fill="#FFFFFF" opacity="0.35" />

      {/* Chubby Misanga Blue Body */}
      <rect
        x="30"
        y="40"
        width="60"
        height="58"
        rx="26"
        fill="var(--misanga-blue)"
        stroke="#3A2520"
        strokeWidth="2.4"
      />
      {/* Sky highlight on forehead */}
      <ellipse cx="45" cy="49" rx="9" ry="4" fill="#FFFFFF" opacity="0.28" transform="rotate(-14 45 49)" />

      {/* Cream Face Mask */}
      <path
        d="M36 58C36 49 46 45 60 45C74 45 84 49 84 58C84 68 74 74 60 74C46 74 36 68 36 58Z"
        fill="#FFFBF5"
      />

      {/* Double-breasted White Chef Coat */}
      <path
        d="M34 73C34 71 42 70 60 70C78 70 86 71 86 73L89 92C89 96 76 99 60 99C44 99 31 96 31 92L34 73Z"
        fill="#FFFFFF"
        stroke="#3A2520"
        strokeWidth="2.2"
      />
      {/* Coat buttons */}
      <circle cx="48" cy="83" r="2.2" fill="var(--border-soft)" stroke="#7C5C55" strokeWidth="1" />
      <circle cx="48" cy="90" r="2.2" fill="var(--border-soft)" stroke="#7C5C55" strokeWidth="1" />
      <circle cx="72" cy="83" r="2.2" fill="var(--border-soft)" stroke="#7C5C55" strokeWidth="1" />
      <circle cx="72" cy="90" r="2.2" fill="var(--border-soft)" stroke="#7C5C55" strokeWidth="1" />

      {/* Cute Arms */}
      <ellipse
        cx={isCheering ? 24 : 26}
        cy={isCheering ? 64 : 74}
        rx="8.5"
        ry="6.5"
        fill="#FFFFFF"
        stroke="#3A2520"
        strokeWidth="2.2"
        transform={isCheering ? 'rotate(-36 24 64)' : 'rotate(-18 26 74)'}
      />
      <ellipse
        cx={isCheering ? 96 : 94}
        cy={isCheering ? 64 : 74}
        rx="8.5"
        ry="6.5"
        fill="#FFFFFF"
        stroke="#3A2520"
        strokeWidth="2.2"
        transform={isCheering ? 'rotate(36 96 64)' : 'rotate(18 94 74)'}
      />

      {/* Strawberry Red / Pink Neckerchief Bow */}
      <path
        d="M44 72L60 76L76 72"
        stroke={isAlert ? 'var(--strawberry-alert)' : 'var(--brand-pink)'}
        strokeWidth="3.5"
        strokeLinecap="round"
      />
      <path
        d="M60 76L50 86C49 87 51 89 53 88L60 83L67 88C69 89 71 87 70 86L60 76Z"
        fill={isAlert ? 'var(--strawberry-alert)' : 'var(--brand-pink)'}
        stroke="#3A2520"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle
        cx="60"
        cy="76.5"
        r="4.2"
        fill={isAlert ? '#FF7582' : 'var(--brand-pink-light)'}
        stroke="#3A2520"
        strokeWidth="1.6"
      />

      {/* Rosy Pink Cheeks */}
      <ellipse cx="42.5" cy="63.5" rx="5.2" ry="3.2" fill="var(--brand-pink-light)" opacity="0.58" />
      <ellipse cx="77.5" cy="63.5" rx="5.2" ry="3.2" fill="var(--brand-pink-light)" opacity="0.58" />

      {/* Expressive Glossy Eyes with Blink */}
      {isCheering ? (
        <g stroke="#3A2520" strokeWidth="3" strokeLinecap="round" fill="none">
          <path d="M44 58C46 53 52 53 54 58" />
          <path d="M66 58C68 53 74 53 76 58" />
        </g>
      ) : (
        <g className={isAlert ? '' : 'misanga-eye-blink'}>
          {/* Left Eye */}
          <ellipse cx="49" cy="57" rx={isAlert ? 5.6 : 5} ry={isAlert ? 6.6 : 6} fill="#3A2520" />
          <circle cx="47.2" cy="54.6" r="2.1" fill="#FFFFFF" />
          <circle cx="51" cy="59" r="0.95" fill="#FFFFFF" />
          {/* Right Eye */}
          <ellipse cx="71" cy="57" rx={isAlert ? 5.6 : 5} ry={isAlert ? 6.6 : 6} fill="#3A2520" />
          <circle cx="69.2" cy="54.6" r="2.1" fill="#FFFFFF" />
          <circle cx="73" cy="59" r="0.95" fill="#FFFFFF" />
        </g>
      )}

      {/* Brows for expression */}
      {isAlert && (
        <g stroke="#3A2520" strokeWidth="2.4" strokeLinecap="round">
          <path d="M44 48L53 50.5" />
          <path d="M76 48L67 50.5" />
        </g>
      )}
      {isTip && (
        <g stroke="#3A2520" strokeWidth="2" strokeLinecap="round">
          <path d="M44 49Q49 46.5 53 49" />
          <path d="M67 49Q71 46.5 76 49" />
        </g>
      )}

      {/* Mouth */}
      {isAlert ? (
        <ellipse cx="60" cy="65.5" rx="4.2" ry="4.8" fill="var(--strawberry-alert)" stroke="#3A2520" strokeWidth="1.8" />
      ) : isEmpty ? (
        <path d="M56 66Q60 64 64 66" stroke="#3A2520" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      ) : isCheering || isTip ? (
        <path
          d="M53.5 63.5C53.5 68.5 66.5 68.5 66.5 63.5C63.5 65 56.5 65 53.5 63.5Z"
          fill="var(--brand-pink-light)"
          stroke="#3A2520"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      ) : (
        <path d="M55 64.5Q60 69 65 64.5" stroke="#3A2520" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      )}

      {/* Puffy Scalloped White Chef Hat (Toque) */}
      <g>
        <path
          d="M32 38C25 35 23 25 30 19C35 14 43 15 47 18C50 11 58 8 65 11C71 13 74 17 75 19C81 15 90 17 93 25C95 31 92 37 86 39V44H34V38H32Z"
          fill="#FFFFFF"
          stroke="#3A2520"
          strokeWidth="2.3"
          strokeLinejoin="round"
        />
        {/* Soft blush crease shading on chef hat */}
        <path d="M46 21C47 26 47 31 46 35" stroke="var(--border-soft)" strokeWidth="2" strokeLinecap="round" />
        <path d="M60 17C60 23 60 29 60 35" stroke="var(--border-soft)" strokeWidth="2" strokeLinecap="round" />
        <path d="M74 22C73 27 73 31 74 35" stroke="var(--border-soft)" strokeWidth="2" strokeLinecap="round" />
        {/* Hat Band */}
        <rect
          x="33"
          y="36"
          width="54"
          height="10"
          rx="4"
          fill="#FFF7FA"
          stroke="#3A2520"
          strokeWidth="2.2"
        />
        <rect x="35" y="40" width="50" height="4" rx="2" fill="var(--misanga-blue)" opacity="0.22" />
      </g>

      {/* Alert Badge */}
      {isAlert && (
        <g transform="translate(88 6)">
          <circle cx="10" cy="10" r="10" fill="var(--strawberry-alert)" stroke="#FFFFFF" strokeWidth="2" />
          <text x="10" y="14.5" textAnchor="middle" fill="#FFFFFF" fontSize="13" fontWeight="800">
            !
          </text>
        </g>
      )}
    </svg>
  );
}
