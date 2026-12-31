'use client';

import { useId } from 'react';

export type MisangaMood = 'idle' | 'happy' | 'tip' | 'cheering' | 'timer-alert' | 'empty';

interface MisangaMascotProps {
  mood?: MisangaMood;
  size?: number;
  hopping?: boolean;
  happyEyes?: boolean;
  className?: string;
}

/**
 * Classic cheerful Misanga Blue storybook SVG mascot (viewBox="0 0 140 140").
 * Hand-drawn warm espresso ink outlines (#332521), classic Misanga Blue (#4682D4) with sky highlight,
 * puffy pleated ivory chef hat, berry-red neckerchief (#C95B63), leaf-green boots (#5B8E68),
 * wooden wire whisk, glossy blinking eyes, and airbrushed rosy cheeks.
 */
export function MisangaMascot({
  mood = 'idle',
  size = 64,
  hopping = false,
  happyEyes = false,
  className = '',
}: MisangaMascotProps) {
  const uid = useId().replace(/:/g, '');
  const blueGradId = `ms-blue-${uid}`;
  const hatGradId = `ms-hat-${uid}`;
  const cheekGradId = `ms-cheek-${uid}`;

  const isAlert = mood === 'timer-alert';
  const showCrescentEyes = happyEyes || mood === 'cheering' || mood === 'happy';
  const motionClass = hopping
    ? 'misanga-hop'
    : isAlert
      ? 'misanga-wiggle'
      : 'misanga-breathe';

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 140 140"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none overflow-visible ${motionClass} ${className}`}
      role="img"
      aria-label="Chef Misanga mascot"
    >
      <defs>
        <linearGradient id={blueGradId} x1="42" y1="42" x2="98" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#7DB0F2" />
          <stop offset="48%" stopColor="#4682D4" />
          <stop offset="100%" stopColor="#3568B3" />
        </linearGradient>

        <linearGradient id={hatGradId} x1="36" y1="12" x2="104" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="72%" stopColor="#FAF3EC" />
          <stop offset="100%" stopColor="#EDE1D7" />
        </linearGradient>

        <radialGradient id={cheekGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#E094A0" stopOpacity="0.72" />
          <stop offset="72%" stopColor="#ECC0C6" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F8EAEB" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Tiny butter-honey twinkling sparkles */}
      <g className="sparkle-burst">
        <path
          d="M19 36L20.8 31L22.6 36L27.5 37.8L22.6 39.6L20.8 44.5L19 39.6L14 37.8L19 36Z"
          fill={isAlert ? '#C95B63' : '#E6B555'}
        />
      </g>
      <g className="sparkle-burst-delayed">
        <path
          d="M119 28L120.5 24L122 28L126 29.5L122 31L120.5 35L119 31L115 29.5L119 28Z"
          fill={isAlert ? '#C87D87' : '#7DB0F2'}
        />
      </g>

      {/* Soft grounded shadow */}
      <ellipse cx="70" cy="126" rx="28" ry="5.5" fill="#4682D4" opacity="0.16" />

      {/* Cheerful star-tipped blue antennae */}
      <path
        d="M42 56L24 44"
        stroke="#4682D4"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <path
        d="M42 56L24 44"
        stroke="#332521"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="22.5" cy="43" r="5" fill="#E6B555" stroke="#332521" strokeWidth="2" />

      <path
        d="M98 56L116 44"
        stroke="#4682D4"
        strokeWidth="4.8"
        strokeLinecap="round"
      />
      <path
        d="M98 56L116 44"
        stroke="#332521"
        strokeWidth="2"
        strokeLinecap="round"
        opacity="0.35"
      />
      <circle cx="117.5" cy="43" r="5" fill="#E6B555" stroke="#332521" strokeWidth="2" />

      {/* Wooden wire whisk in hand */}
      <g transform={showCrescentEyes ? 'rotate(-16 32 82)' : 'rotate(-28 32 82)'}>
        <rect
          x="25"
          y="76"
          width="6"
          height="26"
          rx="3"
          fill="#C9925F"
          stroke="#332521"
          strokeWidth="1.9"
        />
        <path
          d="M28 76C21.5 71 19 61.5 23.5 55C26 51 30 51 32.5 55C37 61.5 34.5 71 28 76Z"
          fill="#FAF5F0"
          fillOpacity="0.6"
          stroke="#332521"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M28 76C25.2 68.5 25.2 58.5 28 52.5C30.8 58.5 30.8 68.5 28 76Z"
          fill="none"
          stroke="#332521"
          strokeWidth="1.4"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>

      {/* Tiny Leaf-Green Boots */}
      <ellipse
        cx="54"
        cy="117.5"
        rx="12.5"
        ry="7.5"
        fill="#5B8E68"
        stroke="#332521"
        strokeWidth="2"
      />
      <ellipse cx="50.5" cy="115" rx="4" ry="2" fill="#FFFDFB" opacity="0.35" />
      <ellipse
        cx="86"
        cy="117.5"
        rx="12.5"
        ry="7.5"
        fill="#5B8E68"
        stroke="#332521"
        strokeWidth="2"
      />
      <ellipse cx="82.5" cy="115" rx="4" ry="2" fill="#FFFDFB" opacity="0.35" />

      {/* Classic Misanga Blue Rounded Body */}
      <rect
        x="35"
        y="46"
        width="70"
        height="69"
        rx="30"
        fill={`url(#${blueGradId})`}
        stroke="#332521"
        strokeWidth="2.1"
      />
      {/* Sky highlight */}
      <ellipse
        cx="54"
        cy="56"
        rx="11"
        ry="4.5"
        fill="#FFFDFB"
        opacity="0.32"
        transform="rotate(-14 54 56)"
      />

      {/* Warm cream face oval */}
      <path
        d="M42.5 68C42.5 57.5 54 52 70 52C86 52 97.5 57.5 97.5 68C97.5 79.5 86 86 70 86C54 86 42.5 79.5 42.5 68Z"
        fill="#FFFDFB"
      />

      {/* Double-breasted White Chef Coat */}
      <path
        d="M39.5 85C39.5 82.8 49 81.5 70 81.5C91 81.5 100.5 82.8 100.5 85L103 107.5C103 112 88.5 115 70 115C51.5 115 37 112 37 107.5L39.5 85Z"
        fill="#FFFDFB"
        stroke="#332521"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <circle cx="56" cy="96" r="2.4" fill="#EAF2FC" stroke="#705D56" strokeWidth="1.2" />
      <circle cx="56" cy="105" r="2.4" fill="#EAF2FC" stroke="#705D56" strokeWidth="1.2" />
      <circle cx="84" cy="96" r="2.4" fill="#EAF2FC" stroke="#705D56" strokeWidth="1.2" />
      <circle cx="84" cy="105" r="2.4" fill="#EAF2FC" stroke="#705D56" strokeWidth="1.2" />

      {/* Cute Paws */}
      <ellipse
        cx={showCrescentEyes ? 28 : 30.5}
        cy={showCrescentEyes ? 76 : 87}
        rx="9.5"
        ry="7"
        fill="#FFFDFB"
        stroke="#332521"
        strokeWidth="2"
        transform={showCrescentEyes ? 'rotate(-34 28 76)' : 'rotate(-16 30.5 87)'}
      />
      <ellipse
        cx={showCrescentEyes ? 112 : 109.5}
        cy={showCrescentEyes ? 76 : 87}
        rx="9.5"
        ry="7"
        fill="#FFFDFB"
        stroke="#332521"
        strokeWidth="2"
        transform={showCrescentEyes ? 'rotate(34 112 76)' : 'rotate(16 109.5 87)'}
      />

      {/* Classic Berry-Red Neckerchief & Bow */}
      <path
        d="M50 84C56 88 84 88 90 84"
        stroke="#C95B63"
        strokeWidth="4.4"
        strokeLinecap="round"
      />
      <path
        d="M70 87.5L59 98.5C57.5 100 60 102.2 62.2 100.8L70 95.5L77.8 100.8C80 102.2 82.5 100 81 98.5L70 87.5Z"
        fill="#C95B63"
        stroke="#332521"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <circle cx="70" cy="88.5" r="4.8" fill="#DC757D" stroke="#332521" strokeWidth="1.8" />

      {/* Airbrushed Rosy Blush Cheeks */}
      <ellipse cx="49" cy="74.5" rx="7.5" ry="4.5" fill={`url(#${cheekGradId})`} />
      <ellipse cx="91" cy="74.5" rx="7.5" ry="4.5" fill={`url(#${cheekGradId})`} />

      {/* Expressive Glossy Dark Eyes (crescent ^ ^ on click/happy, natural blink otherwise) */}
      {showCrescentEyes ? (
        <g stroke="#332521" strokeWidth="2.8" strokeLinecap="round" fill="none">
          <path d="M51 67.5C53.5 62 60.5 62 63 67.5" />
          <path d="M77 67.5C79.5 62 86.5 62 89 67.5" />
        </g>
      ) : (
        <g className={isAlert ? '' : 'misanga-eye-blink'}>
          <ellipse cx="57" cy="66.5" rx={isAlert ? 5.8 : 5.2} ry={isAlert ? 6.8 : 6.2} fill="#332521" />
          <circle cx="55.2" cy="64" r="2.1" fill="#FFFDFB" />
          <circle cx="59.2" cy="68.8" r="1" fill="#FFFDFB" />
          <ellipse cx="83" cy="66.5" rx={isAlert ? 5.8 : 5.2} ry={isAlert ? 6.8 : 6.2} fill="#332521" />
          <circle cx="81.2" cy="64" r="2.1" fill="#FFFDFB" />
          <circle cx="85.2" cy="68.8" r="1" fill="#FFFDFB" />
        </g>
      )}

      {isAlert && (
        <g stroke="#332521" strokeWidth="2.2" strokeLinecap="round">
          <path d="M50.5 57L59.5 59.5" />
          <path d="M89.5 57L80.5 59.5" />
        </g>
      )}

      {/* Mouth */}
      {isAlert ? (
        <ellipse cx="70" cy="76.5" rx="4.2" ry="4.8" fill="#C95B63" stroke="#332521" strokeWidth="1.8" />
      ) : mood === 'empty' ? (
        <path d="M65.5 76.5Q70 74.5 74.5 76.5" stroke="#332521" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      ) : showCrescentEyes ? (
        <path
          d="M62.5 74.2C63.8 79.8 76.2 79.8 77.5 74.2C73.8 76 66.2 76 62.5 74.2Z"
          fill="#E59AA2"
          stroke="#332521"
          strokeWidth="1.8"
          strokeLinejoin="round"
        />
      ) : (
        <path d="M64.5 75.5Q70 80 75.5 75.5" stroke="#332521" strokeWidth="2.2" strokeLinecap="round" fill="none" />
      )}

      {/* Puffy Pleated Ivory Chef Hat (Toque) */}
      <g>
        <path
          d="M38 44C29.5 40.5 27.5 28.5 35.5 21.8C41 17 49 17.5 54 20.8C57.5 12 67.5 9.2 75.5 12.2C81.5 14.5 84.5 18.5 86 21C93 16.8 103 19.2 106 27.8C108.5 34.8 105 41.5 99 44.2V51.5H41V44H38Z"
          fill={`url(#${hatGradId})`}
          stroke="#332521"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M54 24.5C55.2 30 55 35.5 54 40.5" stroke="#E0D2C8" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M70 18.5C70 25.5 70 33 70 40.2" stroke="#E0D2C8" strokeWidth="1.8" strokeLinecap="round" />
        <path d="M85.5 24.8C84.5 30.2 84.5 35.5 85.5 40.5" stroke="#E0D2C8" strokeWidth="1.8" strokeLinecap="round" />
        {/* Hat Band with Misanga Blue accent ribbon */}
        <rect x="40" y="42" width="60" height="11" rx="4.5" fill="#FFFDFB" stroke="#332521" strokeWidth="2.1" />
        <rect x="42.5" y="46.2" width="55" height="4.2" rx="2" fill="#4682D4" opacity="0.28" />
      </g>

      {isAlert && (
        <g transform="translate(104 8)">
          <circle cx="11" cy="11" r="10.5" fill="#C95B63" stroke="#FFFDFB" strokeWidth="2" />
          <text x="11" y="15.8" textAnchor="middle" fill="#FFFDFB" fontSize="13.5" fontWeight="800">
            !
          </text>
        </g>
      )}
    </svg>
  );
}
