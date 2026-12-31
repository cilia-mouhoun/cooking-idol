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
 * Bespoke hand-illustrated Japanese/French stationery-style SVG mascot for Cooking Idol.
 * Styled in soft ivory cream, powdery dusty blush, dusty-rose silk bow, and warm espresso ink.
 */
export function MisangaMascot({
  mood = 'idle',
  size = 44,
  hopping = false,
  happyEyes = false,
  className = '',
}: MisangaMascotProps) {
  const uid = useId().replace(/:/g, '');
  const hatGradId = `hat-grad-${uid}`;
  const bodyGradId = `body-grad-${uid}`;
  const cheekGradId = `cheek-grad-${uid}`;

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
      viewBox="0 0 120 120"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`select-none overflow-visible ${motionClass} ${className}`}
      role="img"
      aria-label="Chef Misanga mascot"
    >
      <defs>
        {/* Puffy ivory chef hat shading */}
        <linearGradient id={hatGradId} x1="30" y1="10" x2="92" y2="48" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="72%" stopColor="#FAF4EE" />
          <stop offset="100%" stopColor="#EDE2D9" />
        </linearGradient>

        {/* Soft cream-to-blush rounded mascot body */}
        <linearGradient id={bodyGradId} x1="60" y1="40" x2="60" y2="104" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFDFB" />
          <stop offset="68%" stopColor="#F8EEEA" />
          <stop offset="100%" stopColor="#EFE0DA" />
        </linearGradient>

        {/* Delicate airbrushed rosy cheeks */}
        <radialGradient id={cheekGradId} cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#D69595" stopOpacity="0.65" />
          <stop offset="70%" stopColor="#E6B8B8" stopOpacity="0.28" />
          <stop offset="100%" stopColor="#F6EAE8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Delicate grounded contact shadow */}
      <ellipse cx="60" cy="108" rx="22" ry="4" fill="#6F5E58" opacity="0.14" />

      {/* Tiny wooden wire whisk tucked gently beside shoulder */}
      <g transform={showCrescentEyes ? 'rotate(-16 27 72)' : 'rotate(-26 27 72)'}>
        {/* Slender wooden handle */}
        <rect
          x="22"
          y="64"
          width="5.2"
          height="22"
          rx="2.6"
          fill="#BD895A"
          stroke="#3A2D29"
          strokeWidth="1.5"
        />
        {/* Delicate wire whisk loops */}
        <path
          d="M24.6 64C19.5 60 17.5 52.5 21 47C23.2 43.5 26 43.5 28.2 47C31.7 52.5 29.7 60 24.6 64Z"
          fill="none"
          stroke="#3A2D29"
          strokeWidth="1.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M24.6 64C22.2 58 22.2 50 24.6 45C27 50 27 58 24.6 64Z"
          fill="none"
          stroke="#3A2D29"
          strokeWidth="1.1"
          strokeLinecap="round"
          opacity="0.72"
        />
      </g>

      {/* Soft rounded feet */}
      <ellipse
        cx="48"
        cy="101.5"
        rx="8.5"
        ry="5.2"
        fill="#D9BEB6"
        stroke="#3A2D29"
        strokeWidth="1.8"
      />
      <ellipse
        cx="72"
        cy="101.5"
        rx="8.5"
        ry="5.2"
        fill="#D9BEB6"
        stroke="#3A2D29"
        strokeWidth="1.8"
      />

      {/* Rounded cream-blush mascot body */}
      <path
        d="M32 70C32 50 43.5 41 60 41C76.5 41 88 50 88 70C88 89 79.5 100 60 100C40.5 100 32 89 32 70Z"
        fill={`url(#${bodyGradId})`}
        stroke="#3A2D29"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Petite rounded paws */}
      <ellipse
        cx={showCrescentEyes ? 28.5 : 30}
        cy={showCrescentEyes ? 69 : 75}
        rx="7"
        ry="5.2"
        fill="#FFFDFB"
        stroke="#3A2D29"
        strokeWidth="1.8"
        transform={showCrescentEyes ? 'rotate(-30 28.5 69)' : 'rotate(-16 30 75)'}
      />
      <ellipse
        cx={showCrescentEyes ? 91.5 : 90}
        cy={showCrescentEyes ? 69 : 75}
        rx="7"
        ry="5.2"
        fill="#FFFDFB"
        stroke="#3A2D29"
        strokeWidth="1.8"
        transform={showCrescentEyes ? 'rotate(30 91.5 69)' : 'rotate(16 90 75)'}
      />

      {/* Minimal linen apron hint */}
      <path
        d="M42 79C48 81.5 72 81.5 78 79L80 96.5C74 99 46 99 40 96.5L42 79Z"
        fill="#FFFDFB"
        stroke="#D9C9BE"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />

      {/* Petite dusty-rose silk neckerchief & tiny knotted bow */}
      <path
        d="M39 74C45 77.8 75 77.8 81 74"
        stroke={isAlert ? '#B85B5B' : '#B87878'}
        strokeWidth="3.8"
        strokeLinecap="round"
      />
      <path
        d="M39 74C45 77.8 75 77.8 81 74"
        stroke="#3A2D29"
        strokeWidth="1.1"
        strokeLinecap="round"
        opacity="0.28"
      />
      {/* Left bow loop */}
      <path
        d="M59.5 76.5C54 73.2 49.5 75.5 50.2 79.4C50.9 82.6 55.6 81.8 59.5 78.2Z"
        fill={isAlert ? '#B85B5B' : '#B87878'}
        stroke="#3A2D29"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Right bow loop */}
      <path
        d="M60.5 76.5C66 73.2 70.5 75.5 69.8 79.4C69.1 82.6 64.4 81.8 60.5 78.2Z"
        fill={isAlert ? '#B85B5B' : '#B87878'}
        stroke="#3A2D29"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Silk tails */}
      <path
        d="M58.5 79.5L54.5 87.5"
        stroke={isAlert ? '#B85B5B' : '#B87878'}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M61.5 79.5L65.5 87.5"
        stroke={isAlert ? '#B85B5B' : '#B87878'}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* Center silk knot */}
      <circle
        cx="60"
        cy="77.2"
        r="2.9"
        fill={isAlert ? '#C96D6D' : '#CC9292'}
        stroke="#3A2D29"
        strokeWidth="1.5"
      />

      {/* Soft airbrushed rosy cheeks */}
      <ellipse cx="42.5" cy="64.5" rx="7.2" ry="4.5" fill={`url(#${cheekGradId})`} />
      <ellipse cx="77.5" cy="64.5" rx="7.2" ry="4.5" fill={`url(#${cheekGradId})`} />

      {/* Expressive eyes (crescent ^ ^ on click/happy, glossy blink otherwise) */}
      {showCrescentEyes ? (
        <g stroke="#3A2D29" strokeWidth="2.1" strokeLinecap="round" fill="none">
          <path d="M44.5 60C46.5 55.8 51.5 55.8 53.5 60" />
          <path d="M66.5 60C68.5 55.8 73.5 55.8 75.5 60" />
        </g>
      ) : (
        <g className={isAlert ? '' : 'misanga-eye-blink'}>
          {/* Left glossy espresso eye */}
          <ellipse cx="49" cy="59" rx={isAlert ? 4.3 : 3.9} ry={isAlert ? 5.1 : 4.7} fill="#2D2320" />
          <circle cx="47.8" cy="57.2" r="1.5" fill="#FFFFFF" />
          <circle cx="50.3" cy="60.6" r="0.7" fill="#FFFFFF" />
          {/* Right glossy espresso eye */}
          <ellipse cx="71" cy="59" rx={isAlert ? 4.3 : 3.9} ry={isAlert ? 5.1 : 4.7} fill="#2D2320" />
          <circle cx="69.8" cy="57.2" r="1.5" fill="#FFFFFF" />
          <circle cx="72.3" cy="60.6" r="0.7" fill="#FFFFFF" />
        </g>
      )}

      {/* Subtle delicate brows on alert/tip */}
      {isAlert && (
        <g stroke="#3A2D29" strokeWidth="1.5" strokeLinecap="round">
          <path d="M44.5 51.5L52 53" />
          <path d="M75.5 51.5L68 53" />
        </g>
      )}

      {/* Sweet tiny storybook mouth */}
      {isAlert ? (
        <ellipse
          cx="60"
          cy="66.2"
          rx="2.8"
          ry="3.2"
          fill="#B85B5B"
          stroke="#3A2D29"
          strokeWidth="1.4"
        />
      ) : mood === 'empty' ? (
        <path
          d="M57 66.5Q60 65.2 63 66.5"
          stroke="#3A2D29"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      ) : showCrescentEyes ? (
        <path
          d="M55.8 64.8C56.8 68.5 63.2 68.5 64.2 64.8"
          stroke="#3A2D29"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="#E5B0B0"
        />
      ) : (
        <path
          d="M56.2 65.2Q60 68.2 63.8 65.2"
          stroke="#3A2D29"
          strokeWidth="1.7"
          strokeLinecap="round"
          fill="none"
        />
      )}

      {/* Puffy pleated ivory chef hat (toque) */}
      <g>
        <path
          d="M34 39C26.5 36.2 24.5 26 31.5 20.2C36 16.4 42.5 16.8 46.5 19.6C49.5 12.2 58 9.6 64.8 12.2C70 14.2 72.5 17.5 73.8 19.8C79.5 16.2 88.2 18.2 90.8 25.5C92.8 31.2 90 36.8 85 39.2V45.5H35V39H34Z"
          fill={`url(#${hatGradId})`}
          stroke="#3A2D29"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Delicate pleated fold lines */}
        <path d="M46.5 22.5C47.5 27 47.4 31.5 46.5 35.8" stroke="#D9C9BE" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M60 17.5C60 23.2 60 29.4 60 35.5" stroke="#D9C9BE" strokeWidth="1.5" strokeLinecap="round" />
        <path d="M73.2 22.8C72.4 27.2 72.4 31.5 73.2 35.8" stroke="#D9C9BE" strokeWidth="1.5" strokeLinecap="round" />
        {/* Clean hat band with subtle blush stitch */}
        <rect
          x="35"
          y="36.8"
          width="50"
          height="9.4"
          rx="4"
          fill="#FFFDFB"
          stroke="#3A2D29"
          strokeWidth="1.8"
        />
        <line
          x1="39.5"
          y1="42.2"
          x2="80.5"
          y2="42.2"
          stroke="#D9BEB6"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
      </g>

      {/* Subtle delicate timer dot indicator */}
      {isAlert && (
        <circle cx="90" cy="18" r="7" fill="#B85B5B" stroke="#FFFDFB" strokeWidth="1.8" />
      )}
    </svg>
  );
}
