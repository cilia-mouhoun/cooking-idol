'use client';

export function CookbookIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M4 7.5C6.8 6 11 6.5 14 8.5V22.5C11 20.5 6.8 20 4 21.5V7.5Z" fill="#FFFDFB" stroke="#332521" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M24 7.5C21.2 6 17 6.5 14 8.5V22.5C17 20.5 21.2 20 24 21.5V7.5Z" fill="#EAF2FC" stroke="#332521" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M18.5 7.2V14L20.2 12.6L21.9 14V7" fill="#C87D87" stroke="#332521" strokeWidth="1.1" strokeLinejoin="round" />
      <line x1="6.8" y1="12" x2="11.2" y2="12.8" stroke="#A39089" strokeWidth="1.2" strokeLinecap="round" />
      <line x1="6.8" y1="15.5" x2="11.2" y2="16.3" stroke="#A39089" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export function RibbonHeartIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M14 23C14 23 5 17.5 5 11.2C5 8 7.5 6 10.2 6C12 6 13.3 7.1 14 8.3C14.7 7.1 16 6 17.8 6C20.5 6 23 8 23 11.2C23 17.5 14 23 14 23Z"
        fill="#E5A2AA"
        stroke="#332521"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <path d="M11 8.8L14 10.4L17 8.8" stroke="#4682D4" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="9.2" cy="10.2" r="1.4" fill="#FFFDFB" opacity="0.7" />
    </svg>
  );
}

export function EggTimerIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <path
        d="M14 5C9.8 5 7 11.5 7 16.5C7 20.8 10 23.5 14 23.5C18 23.5 21 20.8 21 16.5C21 11.5 18.2 5 14 5Z"
        fill="#EAF2FC"
        stroke="#332521"
        strokeWidth="1.5"
      />
      <path d="M7.5 16H20.5" stroke="#332521" strokeWidth="1.4" />
      <path d="M14 16V11.5" stroke="#4682D4" strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="14" cy="16" r="1.6" fill="#C95B63" />
      <path d="M11.5 19.2H16.5" stroke="#7DB0F2" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function SteamingPanIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      <path d="M10.5 10.5C9.5 8.5 12 7 11 5.2" stroke="#4682D4" strokeWidth="1.3" strokeLinecap="round" />
      <path d="M16 10.2C15 8.2 17.5 6.8 16.5 5" stroke="#4682D4" strokeWidth="1.3" strokeLinecap="round" />
      <line x1="21" y1="17.5" x2="25.5" y2="15" stroke="#332521" strokeWidth="2.2" strokeLinecap="round" />
      <path d="M4.5 14.5H21.5V17.5C21.5 20.5 19 22 13 22C7 22 4.5 20.5 4.5 17.5V14.5Z" fill="#ECF4EE" stroke="#332521" strokeWidth="1.5" strokeLinejoin="round" />
      <path d="M9.5 14.5C10.5 12.2 13 11.8 14.5 13C15.5 11.8 17.5 12.5 17 14.5" fill="#5B8E68" stroke="#332521" strokeWidth="1.2" />
    </svg>
  );
}

export function CupcakeIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      {/* Wrapper */}
      <path d="M7.5 15.5H20.5L18.8 23H9.2L7.5 15.5Z" fill="#FCF5E1" stroke="#332521" strokeWidth="1.5" strokeLinejoin="round" />
      <line x1="11.5" y1="16" x2="12" y2="22.5" stroke="#E6B555" strokeWidth="1.2" />
      <line x1="16.5" y1="16" x2="16" y2="22.5" stroke="#E6B555" strokeWidth="1.2" />
      {/* Frosting swirl */}
      <path d="M6.5 15.5C5.5 12.5 8 10 10.5 10C11.5 7.5 16.5 7.5 17.5 10C20 10 22.5 12.5 21.5 15.5H6.5Z" fill="#F8EAEB" stroke="#332521" strokeWidth="1.5" strokeLinejoin="round" />
      {/* Little berry */}
      <circle cx="14" cy="6.8" r="2.5" fill="#C95B63" stroke="#332521" strokeWidth="1.3" />
    </svg>
  );
}

export function PantryJarIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" fill="none" aria-hidden="true" className="shrink-0">
      {/* Lid */}
      <rect x="8.5" y="4.5" width="11" height="4" rx="1.6" fill="#EAF2FC" stroke="#332521" strokeWidth="1.5" />
      <line x1="11.5" y1="4.5" x2="11.5" y2="8.5" stroke="#7DB0F2" strokeWidth="1.1" />
      <line x1="16.5" y1="4.5" x2="16.5" y2="8.5" stroke="#7DB0F2" strokeWidth="1.1" />
      {/* Jar glass body */}
      <path
        d="M9 8.5H19L20.5 11.5V20.5C20.5 22.2 19.2 23.5 17.5 23.5H10.5C8.8 23.5 7.5 22.2 7.5 20.5V11.5L9 8.5Z"
        fill="#FFFDFB"
        stroke="#332521"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      {/* Blue ribbon neck band */}
      <path d="M8.4 10.6H19.6" stroke="#4682D4" strokeWidth="2.1" strokeLinecap="round" />
      {/* Warm butter label */}
      <rect x="10.2" y="13.8" width="7.6" height="5.4" rx="1.2" fill="#FCF5E1" stroke="#E6B555" strokeWidth="1.2" />
      <line x1="11.8" y1="16.5" x2="16.2" y2="16.5" stroke="#A39089" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}
