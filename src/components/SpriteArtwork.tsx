import type { SpriteKind } from '../types/scratch'

interface SpriteArtworkProps {
  kind: SpriteKind
  size?: number
  className?: string
}

export function SpriteArtwork({
  kind,
  size = 64,
  className = '',
}: SpriteArtworkProps) {
  switch (kind) {
    case 'cat':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <path
            d="M16 54C7 51 6 39 14 35"
            stroke="#EA7B1B"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <ellipse cx="36" cy="54" rx="16" ry="13" fill="#FF981F" stroke="#1E293B" strokeWidth="2.2" />
          <ellipse cx="40" cy="55" rx="9" ry="8" fill="#FFE7C2" />
          <ellipse cx="29" cy="67" rx="6" ry="4" fill="#FF981F" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="45" cy="67" rx="6" ry="4" fill="#FF981F" stroke="#1E293B" strokeWidth="2" />
          <path d="M24 27L22 10L36 20Z" fill="#FF981F" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M48 20L60 9L59 27Z" fill="#FF981F" stroke="#1E293B" strokeWidth="2.2" strokeLinejoin="round" />
          <path d="M26 23L25 14L33 20Z" fill="#FFC4A3" />
          <path d="M50 20L57 13L56 23Z" fill="#FFC4A3" />
          <ellipse cx="42" cy="31" rx="20" ry="17" fill="#FF981F" stroke="#1E293B" strokeWidth="2.2" />
          <ellipse cx="47" cy="36" rx="12" ry="9" fill="#FFFFFF" />
          <ellipse cx="39" cy="28" rx="4" ry="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
          <ellipse cx="52" cy="28" rx="4" ry="5" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="40.5" cy="28.5" r="2.2" fill="#0F172A" />
          <circle cx="53.5" cy="28.5" r="2.2" fill="#0F172A" />
          <polygon points="46,33 50,33 48,36" fill="#F43F5E" />
          <path d="M43 38C45 41 51 41 53 38" stroke="#1E293B" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M26 34L17 32M26 38L17 39" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M58 34L67 32M58 38L67 39" stroke="#1E293B" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      )

    case 'dog':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <path
            d="M17 51C10 47 10 38 16 36"
            stroke="#8B5A2B"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <ellipse cx="35" cy="54" rx="16" ry="13" fill="#C68642" stroke="#1E293B" strokeWidth="2.2" />
          <rect x="27" y="42" width="22" height="5" rx="2.5" fill="#EF4444" stroke="#1E293B" strokeWidth="1.5" />
          <circle cx="45" cy="48" r="2.6" fill="#FACC15" stroke="#1E293B" strokeWidth="1.2" />
          <ellipse cx="28" cy="67" rx="6" ry="4" fill="#A86B32" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="44" cy="67" rx="6" ry="4" fill="#A86B32" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="26" cy="27" rx="6" ry="12" transform="rotate(14 26 27)" fill="#7A491E" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="42" cy="29" rx="18" ry="16" fill="#C68642" stroke="#1E293B" strokeWidth="2.2" />
          <ellipse cx="52" cy="34" rx="11" ry="8" fill="#F5D0A9" stroke="#1E293B" strokeWidth="1.8" />
          <ellipse cx="31" cy="30" rx="5.5" ry="11" transform="rotate(10 31 30)" fill="#8B5A2B" stroke="#1E293B" strokeWidth="2" />
          <circle cx="47" cy="25" r="4.2" fill="#FFFFFF" stroke="#1E293B" strokeWidth="1.8" />
          <circle cx="48.5" cy="25" r="2.2" fill="#0F172A" />
          <ellipse cx="59" cy="31" rx="3.8" ry="2.8" fill="#1E293B" />
          <path d="M51 39C52 43 56 43 56 38" fill="#FB7185" stroke="#1E293B" strokeWidth="1.5" />
        </svg>
      )

    case 'ball':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <circle cx="40" cy="40" r="27" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.5" />
          <path
            d="M40 13C49 21 53 31 53 40C53 49 49 59 40 67C31 59 27 49 27 40C27 31 31 21 40 13Z"
            fill="#FACC15"
            stroke="#1E293B"
            strokeWidth="2"
          />
          <path d="M13 40H67" stroke="#1E293B" strokeWidth="2" />
          <circle cx="40" cy="40" r="6" fill="#F43F5E" stroke="#1E293B" strokeWidth="2" />
          <ellipse cx="30" cy="25" rx="5" ry="3" transform="rotate(-30 30 25)" fill="#FFFFFF" opacity="0.65" />
        </svg>
      )

    case 'rocket':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 80 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          className={className}
        >
          <path d="M16 40L5 34L9 40L5 46L16 40Z" fill="#F97316" stroke="#EA580C" strokeWidth="1.5" />
          <path d="M24 27L14 17L31 24Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <path d="M24 53L14 63L31 56Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" strokeLinejoin="round" />
          <path
            d="M20 28C32 21 53 23 69 40C53 57 32 59 20 52V28Z"
            fill="#F8FAFC"
            stroke="#1E293B"
            strokeWidth="2.3"
            strokeLinejoin="round"
          />
          <path d="M55 29C61 32 65 36 69 40C65 44 61 48 55 51V29Z" fill="#EF4444" stroke="#1E293B" strokeWidth="2" />
          <circle cx="41" cy="40" r="7.5" fill="#38BDF8" stroke="#1E293B" strokeWidth="2.2" />
          <circle cx="39" cy="38" r="2.2" fill="#FFFFFF" opacity="0.8" />
        </svg>
      )
  }
}
