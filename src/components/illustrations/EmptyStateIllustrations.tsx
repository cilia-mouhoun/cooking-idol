'use client';

import { MisangaMascot } from '../MisangaMascot';

/**
 * Hand-drawn woven market basket filled with baguette, leafy greens & tomatoes,
 * with cheerful Misanga Blue peeking happily from behind.
 */
export function EmptyGroceryBasket() {
  return (
    <div className="relative mx-auto flex h-36 w-48 items-end justify-center select-none">
      {/* Misanga peeking behind the basket */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2">
        <MisangaMascot mood="happy" size={88} />
      </div>

      {/* Woven Market Basket + Produce */}
      <svg
        width="168"
        height="92"
        viewBox="0 0 180 96"
        fill="none"
        className="relative z-10"
        aria-hidden="true"
      >
        {/* Baguette */}
        <g transform="rotate(-24 128 36)">
          <rect x="114" y="8" width="22" height="58" rx="11" fill="#E8BE7D" stroke="#332521" strokeWidth="2" />
          <line x1="118" y1="20" x2="131" y2="16" stroke="#B68247" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="119" y1="31" x2="132" y2="27" stroke="#B68247" strokeWidth="1.6" strokeLinecap="round" />
          <line x1="119" y1="42" x2="132" y2="38" stroke="#B68247" strokeWidth="1.6" strokeLinecap="round" />
        </g>

        {/* Leafy greens */}
        <path d="M52 46C40 30 46 14 59 18C65 10 78 16 74 34L66 48Z" fill="#5B8E68" stroke="#332521" strokeWidth="1.9" strokeLinejoin="round" />
        <path d="M62 24L61 44" stroke="#332521" strokeWidth="1.3" strokeLinecap="round" opacity="0.55" />

        {/* Ripe tomatoes */}
        <circle cx="94" cy="40" r="14" fill="#C95B63" stroke="#332521" strokeWidth="1.9" />
        <circle cx="89.5" cy="35" r="3" fill="#FFFDFB" opacity="0.55" />
        <path d="M90 27L94 31L98 27" stroke="#5B8E68" strokeWidth="2" strokeLinecap="round" />

        {/* Basket body */}
        <path
          d="M28 46H152L139 84C137.5 88 134 90 129.5 90H50.5C46 90 42.5 88 41 84L28 46Z"
          fill="#EBD3B5"
          stroke="#332521"
          strokeWidth="2.1"
          strokeLinejoin="round"
        />
        {/* Woven pattern */}
        <line x1="34" y1="59" x2="146" y2="59" stroke="#C5A37E" strokeWidth="1.6" />
        <line x1="39" y1="73" x2="141" y2="73" stroke="#C5A37E" strokeWidth="1.6" />
        <line x1="56" y1="48" x2="62" y2="88" stroke="#C5A37E" strokeWidth="1.5" />
        <line x1="80" y1="48" x2="82" y2="88" stroke="#C5A37E" strokeWidth="1.5" />
        <line x1="100" y1="48" x2="98" y2="88" stroke="#C5A37E" strokeWidth="1.5" />
        <line x1="124" y1="48" x2="118" y2="88" stroke="#C5A37E" strokeWidth="1.5" />

        {/* Basket rim + ribbon bow */}
        <rect x="22" y="40" width="136" height="11" rx="5.5" fill="#F2DEC4" stroke="#332521" strokeWidth="2.1" />
        <circle cx="90" cy="46" r="4" fill="#4682D4" stroke="#332521" strokeWidth="1.5" />
      </svg>
    </div>
  );
}

/**
 * Curious Misanga Blue peeking beside a magnifying glass & wooden whisk.
 */
export function EmptySearchScene() {
  return (
    <div className="relative mx-auto flex h-32 w-44 items-center justify-center select-none">
      <MisangaMascot mood="empty" size={96} />
      <svg
        width="64"
        height="64"
        viewBox="0 0 68 68"
        fill="none"
        className="absolute right-0 bottom-0"
        aria-hidden="true"
      >
        <line x1="38" y1="38" x2="56" y2="56" stroke="#C9925F" strokeWidth="5.5" strokeLinecap="round" />
        <line x1="38" y1="38" x2="56" y2="56" stroke="#332521" strokeWidth="1.8" strokeLinecap="round" opacity="0.45" />
        <circle cx="27" cy="27" r="16" fill="#EAF2FC" fillOpacity="0.82" stroke="#332521" strokeWidth="2.2" />
        <path d="M19 22C20.5 18 24 16 28 16.5" stroke="#FFFDFB" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </div>
  );
}

/**
 * Hand-drawn linen recipe card tied with a soft dusty-rose blush ribbon.
 */
export function EmptyFavoritesCard() {
  return (
    <svg
      width="136"
      height="112"
      viewBox="0 0 150 120"
      fill="none"
      className="mx-auto select-none"
      aria-hidden="true"
    >
      {/* Back tilted card */}
      <rect
        x="26"
        y="22"
        width="96"
        height="72"
        rx="10"
        transform="rotate(-8 26 22)"
        fill="#EAF2FC"
        stroke="#332521"
        strokeWidth="1.9"
      />
      {/* Front cream recipe card */}
      <rect x="28" y="24" width="96" height="72" rx="10" fill="#FFFDFB" stroke="#332521" strokeWidth="2" />
      <line x1="42" y1="44" x2="108" y2="44" stroke="#E8DCD4" strokeWidth="2" strokeLinecap="round" />
      <line x1="42" y1="58" x2="102" y2="58" stroke="#E8DCD4" strokeWidth="2" strokeLinecap="round" />
      <line x1="42" y1="72" x2="88" y2="72" stroke="#E8DCD4" strokeWidth="2" strokeLinecap="round" />

      {/* Dusty-rose ribbon tied around corner */}
      <path d="M76 24V96" stroke="#C87D87" strokeWidth="5" opacity="0.85" />
      <path d="M76 24C64 11 54 17 59 24C63 29 70 27 76 24Z" fill="#DF9BA4" stroke="#332521" strokeWidth="1.6" />
      <path d="M76 24C88 11 98 17 93 24C89 29 82 27 76 24Z" fill="#DF9BA4" stroke="#332521" strokeWidth="1.6" />
      <circle cx="76" cy="24" r="4.2" fill="#C87D87" stroke="#332521" strokeWidth="1.6" />

      {/* Tiny butter-honey sparkle */}
      <path d="M130 24L132 18L134 24L140 26L134 28L132 34L130 28L124 26L130 24Z" fill="#E6B555" className="sparkle-burst" />
      <circle cx="18" cy="78" r="3" fill="#7DB0F2" className="sparkle-burst-delayed" />
    </svg>
  );
}

/**
 * Hand-drawn wooden pantry shelf with three pastel jars and cheerful Misanga peeking behind.
 */
export function EmptyPantryShelf() {
  return (
    <div className="relative mx-auto flex h-36 w-52 items-end justify-center select-none">
      <div className="absolute top-0 left-1/2 -translate-x-1/2">
        <MisangaMascot mood="happy" size={84} />
      </div>

      <svg
        width="196"
        height="86"
        viewBox="0 0 200 88"
        fill="none"
        className="relative z-10"
        aria-hidden="true"
      >
        {/* Left honey-gold mason jar */}
        <rect x="28" y="34" width="34" height="32" rx="7" fill="#FCF5E1" stroke="#332521" strokeWidth="2" />
        <rect x="31" y="27" width="28" height="8" rx="3" fill="#EAF2FC" stroke="#332521" strokeWidth="1.9" />
        <rect x="34" y="46" width="22" height="10" rx="2.5" fill="#E6B555" fillOpacity="0.65" stroke="#332521" strokeWidth="1.2" />

        {/* Middle herb-green jar */}
        <rect x="81" y="24" width="38" height="42" rx="8" fill="#ECF4EE" stroke="#332521" strokeWidth="2" />
        <rect x="85" y="17" width="30" height="8" rx="3" fill="#4682D4" stroke="#332521" strokeWidth="1.9" />
        <path d="M92 48C94 40 100 37 107 40C106 47 101 52 92 48Z" fill="#5B8E68" stroke="#332521" strokeWidth="1.3" />

        {/* Right dusty-rose tin */}
        <rect x="137" y="32" width="34" height="34" rx="6" fill="#F8EAEB" stroke="#332521" strokeWidth="2" />
        <rect x="135" y="26" width="38" height="7" rx="3" fill="#DF9BA4" stroke="#332521" strokeWidth="1.9" />
        <circle cx="154" cy="49" r="5" fill="#FFFDFB" stroke="#C87D87" strokeWidth="1.5" />

        {/* Wooden shelf */}
        <rect x="14" y="65" width="172" height="10" rx="5" fill="#E5C8A8" stroke="#332521" strokeWidth="2" />
        <path d="M34 75V83M166 75V83" stroke="#C5A37E" strokeWidth="4" strokeLinecap="round" />
      </svg>
    </div>
  );
}
