'use client';

export function ScallopedBorder({ className = '' }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 600 18"
      preserveAspectRatio="none"
      className={`h-3.5 w-full ${className}`}
      aria-hidden="true"
    >
      <path
        d="M0 0 H600 V7 Q585 17 570 7 Q555 17 540 7 Q525 17 510 7 Q495 17 480 7 Q465 17 450 7 Q435 17 420 7 Q405 17 390 7 Q375 17 360 7 Q345 17 330 7 Q315 17 300 7 Q285 17 270 7 Q255 17 240 7 Q225 17 210 7 Q195 17 180 7 Q165 17 150 7 Q135 17 120 7 Q105 17 90 7 Q75 17 60 7 Q45 17 30 7 Q15 17 0 7 Z"
        fill="var(--misanga-sky)"
      />
      <path
        d="M0 7 Q15 17 30 7 Q45 17 60 7 Q75 17 90 7 Q105 17 120 7 Q135 17 150 7 Q165 17 180 7 Q195 17 210 7 Q225 17 240 7 Q255 17 270 7 Q285 17 300 7 Q315 17 330 7 Q345 17 360 7 Q375 17 390 7 Q405 17 420 7 Q435 17 450 7 Q465 17 480 7 Q495 17 510 7 Q525 17 540 7 Q555 17 570 7 Q585 17 600 7"
        fill="none"
        stroke="var(--misanga-blue-light)"
        strokeWidth="1.2"
        opacity="0.55"
      />
    </svg>
  );
}

export function SteamingMugDoodle({ className = '' }: { className?: string }) {
  return (
    <svg width="46" height="46" viewBox="0 0 56 56" fill="none" className={className} aria-hidden="true">
      <g stroke="#C87D87" strokeWidth="1.5" strokeLinecap="round">
        <path d="M21 17C19 14 23 11 21 8" className="steam-curl-1" />
        <path d="M29 16C27 12.5 31.5 9.5 29.5 6" className="steam-curl-2" />
      </g>
      {/* Saucer */}
      <ellipse cx="26" cy="44" rx="17" ry="4.5" fill="#F8EAEB" stroke="#332521" strokeWidth="1.6" />
      {/* Handle */}
      <path d="M36 27H40C43.5 27 45 29.8 44 33C43 36.2 39.5 37.5 36 37" stroke="#332521" strokeWidth="1.8" strokeLinecap="round" fill="none" />
      {/* Ceramic Mug */}
      <path d="M15 24H37V36C37 40.5 32.5 43 26 43C19.5 43 15 40.5 15 36V24Z" fill="#FFFDFB" stroke="#332521" strokeWidth="1.7" strokeLinejoin="round" />
      <ellipse cx="26" cy="24" rx="11" ry="3.2" fill="#E6B555" fillOpacity="0.45" stroke="#332521" strokeWidth="1.5" />
      {/* Tiny painted heart */}
      <path d="M26 35.8C26 35.8 22.5 33.4 22.5 31.2C22.5 29.9 23.6 29.2 24.6 29.8C25.3 30.2 25.8 30.8 26 31.2C26.2 30.8 26.7 30.2 27.4 29.8C28.4 29.2 29.5 29.9 29.5 31.2C29.5 33.4 26 35.8 26 35.8Z" fill="#C87D87" />
    </svg>
  );
}

export function CroissantBerryDoodle({ className = '' }: { className?: string }) {
  return (
    <svg width="48" height="44" viewBox="0 0 60 52" fill="none" className={className} aria-hidden="true">
      {/* Golden Croissant */}
      <path
        d="M11 36C9 29 14 21 24 19C31 17.5 38 19 42 23C46 27 47 34 43 38C39 41 34 38 30 35C24 38 14 42 11 36Z"
        fill="#F2D18E"
        stroke="#332521"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path d="M21 20.5C22.5 25 23 30.5 22 35.5" stroke="#332521" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      <path d="M31 18.8C31.5 24 31 29.5 29.5 34.5" stroke="#332521" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      <path d="M39 22C38.5 26.5 37.5 31 36 35" stroke="#332521" strokeWidth="1.4" strokeLinecap="round" opacity="0.65" />
      {/* Tiny leaf & berries */}
      <path d="M46 19C50 15 54 15.5 54.5 19.5C51 22.5 47.5 22 46 19Z" fill="#5B8E68" stroke="#332521" strokeWidth="1.4" />
      <circle cx="48" cy="39" r="4.8" fill="#C95B63" stroke="#332521" strokeWidth="1.5" />
      <circle cx="46.5" cy="37.4" r="1.2" fill="#FFFDFB" opacity="0.8" />
      <circle cx="53" cy="34" r="3.8" fill="#4682D4" stroke="#332521" strokeWidth="1.4" />
      <circle cx="51.8" cy="32.8" r="0.9" fill="#FFFDFB" opacity="0.8" />
    </svg>
  );
}

export function SteamingPotDoodle({ className = '' }: { className?: string }) {
  return (
    <svg width="34" height="32" viewBox="0 0 42 40" fill="none" className={className} aria-hidden="true">
      <g stroke="#4682D4" strokeWidth="1.3" strokeLinecap="round">
        <path d="M16 12C14.5 9.5 18 7.5 16.5 5" className="steam-curl-1" />
        <path d="M25 11.5C23.5 9 27 7 25.5 4.5" className="steam-curl-2" />
      </g>
      <path d="M7 22H11M31 22H35" stroke="#332521" strokeWidth="1.8" strokeLinecap="round" />
      <path d="M10 20H32V28C32 32.5 28 35 21 35C14 35 10 32.5 10 28V20Z" fill="#EAF2FC" stroke="#332521" strokeWidth="1.6" />
      <path d="M9 19.5C11 16 15.5 14.5 21 14.5C26.5 14.5 31 16 33 19.5H9Z" fill="#C87D87" stroke="#332521" strokeWidth="1.5" strokeLinejoin="round" />
      <circle cx="21" cy="13" r="2" fill="#E6B555" stroke="#332521" strokeWidth="1.3" />
    </svg>
  );
}

export function SparkleCluster({ className = '' }: { className?: string }) {
  return (
    <svg width="26" height="26" viewBox="0 0 32 32" fill="none" className={className} aria-hidden="true">
      <path
        d="M12 6L13.8 11.2L19 13L13.8 14.8L12 20L10.2 14.8L5 13L10.2 11.2L12 6Z"
        fill="#E6B555"
        className="sparkle-burst"
      />
      <path
        d="M23 17L24 20L27 21L24 22L23 25L22 22L19 21L22 20L23 17Z"
        fill="#7DB0F2"
        className="sparkle-burst-delayed"
      />
    </svg>
  );
}
