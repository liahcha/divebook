import type { BadgeIconKey, BadgeTier } from '@divebook/domain';

interface BadgeIconProps {
  iconKey: BadgeIconKey;
  accent?: string;
  size?: number;
  locked?: boolean;
  tier?: BadgeTier;
}

/**
 * 18 distinct flat-vector ocean badge emblems with tier frames (standard / monthly / yearly / limited).
 */
export function BadgeIcon({ iconKey, accent = '#14C7AB', size = 56, locked = false, tier = 'standard' }: BadgeIconProps) {
  const bg = locked ? '#E3EEF2' : accent;
  const fg = locked ? '#6F8B98' : '#FFFFFF';
  const sub = locked ? '#B0C1C9' : '#FFF3DF';

  const renderGlyph = () => {
    switch (iconKey) {
      case 'wave':
        return (
          <g>
            <path d="M 16 38 Q 24 26 32 34 T 48 34" fill="none" stroke={fg} strokeWidth="4" strokeLinecap="round" />
            <path d="M 18 45 Q 26 36 34 42 T 46 42" fill="none" stroke={sub} strokeWidth="3" strokeLinecap="round" />
            <circle cx="42" cy="22" r="4" fill={sub} />
          </g>
        );
      case 'mask':
        return (
          <g>
            <rect x="14" y="24" width="36" height="18" rx="9" fill="none" stroke={fg} strokeWidth="3.8" />
            <path d="M 32 42 L 32 33" stroke={fg} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="23" cy="31" r="2.2" fill={sub} />
            <circle cx="41" cy="31" r="2.2" fill={sub} />
          </g>
        );
      case 'tank':
        return (
          <g>
            <rect x="24" y="20" width="16" height="29" rx="7" fill={fg} />
            <rect x="28" y="14" width="8" height="6" rx="2" fill={sub} />
            <path d="M 24 31 H 40" stroke={bg} strokeWidth="2.5" />
            <circle cx="45" cy="19" r="2.4" fill={sub} />
            <circle cx="48" cy="26" r="1.8" fill={sub} />
          </g>
        );
      case 'century':
        return (
          <g>
            <path d="M 32 13 L 48 19 V 34 C 48 44 40 50 32 53 C 24 50 16 44 16 34 V 19 Z" fill="none" stroke={fg} strokeWidth="3" />
            <text x="32" y="38" textAnchor="middle" fontSize="14" fontWeight="900" fill={fg}>100</text>
          </g>
        );
      case 'manta':
        return (
          <g>
            <path d="M 12 31 C 21 20 28 21 32 25 C 36 21 43 20 52 31 C 43 38 37 41 32 41 C 27 41 21 38 12 31 Z" fill={fg} />
            <path d="M 32 41 L 32 50" stroke={fg} strokeWidth="2.8" strokeLinecap="round" />
            <circle cx="28" cy="30" r="1.6" fill={bg} />
            <circle cx="36" cy="30" r="1.6" fill={bg} />
          </g>
        );
      case 'turtle':
        return (
          <g>
            <ellipse cx="32" cy="35" rx="11" ry="9.5" fill={fg} />
            <circle cx="32" cy="21" r="4.5" fill={sub} />
            <ellipse cx="18" cy="31" rx="5.5" ry="2.8" transform="rotate(-24 18 31)" fill={sub} />
            <ellipse cx="46" cy="31" rx="5.5" ry="2.8" transform="rotate(24 46 31)" fill={sub} />
            <ellipse cx="23" cy="44" rx="3.8" ry="2.2" transform="rotate(24 23 44)" fill={sub} />
            <ellipse cx="41" cy="44" rx="3.8" ry="2.2" transform="rotate(-24 41 44)" fill={sub} />
          </g>
        );
      case 'mola':
        return (
          <g>
            <ellipse cx="31" cy="32" rx="12" ry="11" fill={fg} />
            <path d="M 30 22 L 36 12 L 38 23 Z" fill={sub} />
            <path d="M 30 42 L 36 52 L 38 41 Z" fill={sub} />
            <circle cx="25" cy="30" r="2.2" fill={bg} />
          </g>
        );
      case 'coral':
        return (
          <g fill="none" stroke={fg} strokeWidth="3.6" strokeLinecap="round">
            <path d="M 32 48 V 22" />
            <path d="M 32 39 L 21 28 M 21 28 V 22" />
            <path d="M 32 34 L 43 24 M 43 24 V 19" />
            <circle cx="21" cy="20" r="2.2" fill={sub} stroke="none" />
            <circle cx="32" cy="19" r="2.4" fill={sub} stroke="none" />
            <circle cx="43" cy="17" r="2.2" fill={sub} stroke="none" />
          </g>
        );
      case 'stamp':
        return (
          <g>
            <circle cx="32" cy="32" r="16" fill="none" stroke={fg} strokeWidth="3" strokeDasharray="4 2.5" />
            <circle cx="32" cy="32" r="11" fill="none" stroke={sub} strokeWidth="1.6" />
            <path d="M 27 32 L 31 36 L 38 28" fill="none" stroke={fg} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'quill':
        return (
          <g>
            <path d="M 44 17 C 35 19 26 27 22 39 L 19 46 L 26 43 C 38 39 45 29 44 17 Z" fill={fg} />
            <path d="M 20 45 L 38 25" stroke={bg} strokeWidth="2.2" strokeLinecap="round" />
            <path d="M 18 48 H 44" stroke={sub} strokeWidth="2.6" strokeLinecap="round" />
          </g>
        );
      case 'globe':
        return (
          <g fill="none" stroke={fg} strokeWidth="2.6">
            <circle cx="32" cy="32" r="15" />
            <ellipse cx="32" cy="32" rx="7" ry="15" />
            <path d="M 17 32 H 47 M 20 24 H 44 M 20 40 H 44" />
          </g>
        );
      case 'anchor':
        return (
          <g fill="none" stroke={fg} strokeWidth="3.4" strokeLinecap="round">
            <circle cx="32" cy="19" r="4" />
            <path d="M 32 23 V 46 M 24 29 H 40" />
            <path d="M 19 37 C 21 47 43 47 45 37" />
          </g>
        );
      case 'notebook':
        return (
          <g>
            <rect x="20" y="16" width="24" height="32" rx="5" fill={fg} />
            <path d="M 25 25 H 39 M 25 32 H 39 M 25 39 H 34" stroke={bg} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="20" cy="23" r="2" fill={sub} />
            <circle cx="20" cy="32" r="2" fill={sub} />
            <circle cx="20" cy="41" r="2" fill={sub} />
          </g>
        );
      case 'camera':
        return (
          <g>
            <rect x="16" y="23" width="32" height="22" rx="6" fill={fg} />
            <rect x="24" y="18" width="12" height="5" rx="2" fill={sub} />
            <circle cx="32" cy="34" r="6.5" fill={bg} />
            <circle cx="32" cy="34" r="3" fill={sub} />
          </g>
        );
      case 'flame':
        return (
          <g>
            <path d="M 32 14 C 41 24 44 31 44 37 C 44 44 39 49 32 49 C 25 49 20 44 20 37 C 20 31 24 26 27 23 C 27 28 30 29 31 26 C 32 22 31 18 32 14 Z" fill={fg} />
            <path d="M 32 32 C 36 36 37 40 32 44 C 27 40 28 36 32 32 Z" fill={sub} />
          </g>
        );
      case 'eco':
        return (
          <g>
            <path d="M 20 42 C 20 25 32 17 45 18 C 44 33 36 44 20 42 Z" fill={fg} />
            <path d="M 20 43 L 38 25" stroke={bg} strokeWidth="2.6" strokeLinecap="round" />
            <circle cx="42" cy="41" r="3.2" fill={sub} />
          </g>
        );
      case 'boat':
        return (
          <g>
            <path d="M 16 37 H 48 L 43 45 H 21 Z" fill={fg} />
            <rect x="24" y="26" width="16" height="10" rx="3" fill={sub} />
            <path d="M 16 49 Q 24 46 32 49 T 48 49" fill="none" stroke={sub} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'quiz':
      default:
        return (
          <g>
            <circle cx="32" cy="30" r="12" fill={fg} />
            <circle cx="28" cy="29" r="2" fill={bg} />
            <circle cx="36" cy="29" r="2" fill={bg} />
            <path d="M 23 41 Q 22 47 26 48 M 30 42 Q 30 48 32 49 M 34 42 Q 34 48 36 49 M 41 41 Q 42 47 38 48" fill="none" stroke={sub} strokeWidth="3" strokeLinecap="round" />
          </g>
        );
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`Badge ${iconKey}`}>
      <defs>
        <linearGradient id={`bg-${iconKey}-${tier}-${locked ? 'l' : 'u'}`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor={bg} />
          <stop offset="100%" stopColor={tier === 'limited' && !locked ? '#FFB02E' : bg} stopOpacity={tier === 'limited' ? '0.92' : '0.82'} />
        </linearGradient>
      </defs>
      {tier === 'limited' && !locked && (
        <rect x="1.5" y="1.5" width="61" height="61" rx="20" fill="none" stroke="#FFB02E" strokeWidth="2.4" strokeDasharray="5 3" />
      )}
      {tier === 'yearly' && !locked && (
        <rect x="2" y="2" width="60" height="60" rx="19.5" fill="none" stroke="#D98E1B" strokeWidth="2.2" />
      )}
      <rect x="4" y="4" width="56" height="56" rx="18" fill={`url(#bg-${iconKey}-${tier}-${locked ? 'l' : 'u'})`} />
      <rect x="8" y="8" width="48" height="48" rx="14" fill="none" stroke="#FFFFFF" strokeOpacity={locked ? 0.35 : 0.32} strokeWidth="1.5" />
      {renderGlyph()}
      {tier === 'limited' && !locked && (
        <circle cx="52" cy="12" r="5" fill="#FFB02E" stroke="#FFFFFF" strokeWidth="1.5" />
      )}
      {tier === 'monthly' && !locked && (
        <rect x="22" y="4" width="20" height="5" rx="2.5" fill="#FFFFFF" opacity="0.85" />
      )}
    </svg>
  );
}
