import type { BadgeIconKey, BadgeTier } from '@divebook/domain';

interface BadgeIconProps {
  iconKey: BadgeIconKey;
  accent?: string;
  size?: number;
  locked?: boolean;
  tier?: BadgeTier;
}

/**
 * 33 distinct Duolingo-inspired flat-vector ocean & 12-month seasonal badge medallions.
 */
export function BadgeIcon({ iconKey, accent = '#14C7AB', size = 56, locked = false, tier = 'standard' }: BadgeIconProps) {
  const bg = locked ? '#DCE7EC' : accent;
  const fg = locked ? '#7B939E' : '#FFFFFF';
  const sub = locked ? '#B7C7CF' : '#FFF3DF';

  const renderGlyph = () => {
    switch (iconKey) {
      // ---- 12 DISTINCT MONTHLY SEASONAL EMBLEMS ----
      case 'm01': // Jan: Winter Snowflake Visibility
        return (
          <g stroke={fg} strokeWidth="2.8" strokeLinecap="round">
            <line x1="32" y1="16" x2="32" y2="48" />
            <line x1="18" y1="24" x2="46" y2="40" />
            <line x1="46" y1="24" x2="18" y2="40" />
            <circle cx="32" cy="32" r="4.5" fill={sub} stroke="none" />
          </g>
        );
      case 'm02': // Feb: Humpback Whale Tail
        return (
          <g>
            <path d="M 32 46 C 32 34 22 26 14 24 C 18 33 24 38 30 39 L 30 47 H 34 L 34 39 C 40 38 46 33 50 24 C 42 26 32 34 32 46 Z" fill={fg} />
            <path d="M 18 48 Q 32 43 46 48" fill="none" stroke={sub} strokeWidth="2.4" strokeLinecap="round" />
          </g>
        );
      case 'm03': // Mar: Spring Kelp Sprout
        return (
          <g fill="none" stroke={fg} strokeWidth="3.2" strokeLinecap="round">
            <path d="M 32 48 C 32 36 28 28 32 18" />
            <path d="M 31 36 C 21 34 19 26 24 23 C 29 25 31 30 31 36 Z" fill={sub} stroke="none" />
            <path d="M 33 30 C 43 28 45 20 40 17 C 35 19 33 24 33 30 Z" fill={fg} stroke="none" />
          </g>
        );
      case 'm04': // Apr: Coral Blossom
        return (
          <g>
            <circle cx="32" cy="22" r="6" fill={fg} />
            <circle cx="41" cy="29" r="6" fill={fg} />
            <circle cx="38" cy="40" r="6" fill={fg} />
            <circle cx="26" cy="40" r="6" fill={fg} />
            <circle cx="23" cy="29" r="6" fill={fg} />
            <circle cx="32" cy="32" r="5" fill={sub} />
          </g>
        );
      case 'm05': // May: Spring Dive Boat
        return (
          <g>
            <path d="M 15 38 L 49 38 L 44 46 H 20 Z" fill={fg} />
            <path d="M 24 38 V 24 H 37 L 42 38 Z" fill={sub} />
            <rect x="27" y="27" width="8" height="4" rx="1.5" fill={bg} />
          </g>
        );
      case 'm06': // Jun: Blue Hole Sunburst
        return (
          <g>
            <circle cx="32" cy="32" r="14" fill="none" stroke={fg} strokeWidth="3.2" />
            <circle cx="32" cy="32" r="8" fill={sub} />
            <circle cx="32" cy="32" r="4" fill={bg} />
          </g>
        );
      case 'm07': // Jul: Tropical Island Reef
        return (
          <g>
            <path d="M 16 44 Q 32 34 48 44 Z" fill={sub} />
            <path d="M 32 39 C 31 31 32 25 34 21" stroke={fg} strokeWidth="3.2" strokeLinecap="round" fill="none" />
            <path d="M 34 21 C 26 17 20 20 19 25 C 25 22 30 22 34 21 Z" fill={fg} />
            <path d="M 34 21 C 42 17 47 21 47 26 C 42 23 38 22 34 21 Z" fill={fg} />
          </g>
        );
      case 'm08': // Aug: Summer Sun Turtle
        return (
          <g>
            <ellipse cx="32" cy="35" rx="10" ry="9" fill={fg} />
            <circle cx="32" cy="21" r="4.2" fill={sub} />
            <ellipse cx="19" cy="31" rx="5" ry="2.6" transform="rotate(-24 19 31)" fill={sub} />
            <ellipse cx="45" cy="31" rx="5" ry="2.6" transform="rotate(24 45 31)" fill={sub} />
          </g>
        );
      case 'm09': // Sep: Drift Swirl Current
        return (
          <g fill="none" stroke={fg} strokeWidth="3.4" strokeLinecap="round">
            <path d="M 16 28 Q 28 18 40 26 Q 48 32 40 39 Q 32 45 24 38" />
            <path d="M 40 20 L 45 26 L 38 28" stroke={sub} strokeWidth="2.8" />
          </g>
        );
      case 'm10': // Oct: Autumn Soft Coral Fan
        return (
          <g fill="none" stroke={fg} strokeWidth="3.4" strokeLinecap="round">
            <path d="M 32 48 V 22" />
            <path d="M 32 38 L 20 28 M 32 34 L 44 24 M 32 29 L 23 20" />
            <circle cx="20" cy="26" r="2.8" fill={sub} stroke="none" />
            <circle cx="32" cy="19" r="3" fill={sub} stroke="none" />
            <circle cx="44" cy="22" r="2.8" fill={sub} stroke="none" />
          </g>
        );
      case 'm11': // Nov: Night Dive Crescent & Plankton
        return (
          <g>
            <path d="M 37 19 A 13 13 0 1 0 44 41 A 10 10 0 1 1 37 19 Z" fill={fg} />
            <circle cx="42" cy="24" r="2.4" fill={sub} />
            <circle cx="46" cy="31" r="1.8" fill={sub} />
          </g>
        );
      case 'm12': // Dec: Holiday Sea Star
        return (
          <g>
            <path d="M 32 15 L 36.8 26.5 L 49 27.6 L 39.8 35.8 L 42.5 48 L 32 41.5 L 21.5 48 L 24.2 35.8 L 15 27.6 L 27.2 26.5 Z" fill={fg} />
            <circle cx="32" cy="33" r="4.2" fill={sub} />
          </g>
        );

      // ---- COMMUNITY CONTRIBUTOR / VERIFIER / TECH EMBLEMS ----
      case 'map_pin':
        return (
          <g>
            <path d="M 32 16 C 23.5 16 18 22 18 29.5 C 18 39 32 49 32 49 C 32 49 46 39 46 29.5 C 46 22 40.5 16 32 16 Z" fill={fg} />
            <circle cx="32" cy="29" r="5.5" fill={bg} />
            <circle cx="32" cy="29" r="2.5" fill={sub} />
          </g>
        );
      case 'peer_check':
        return (
          <g>
            <path d="M 32 14 L 47 20 V 33 C 47 43 40 49 32 52 C 24 49 17 43 17 33 V 20 Z" fill={fg} />
            <path d="M 25 32 L 30 37 L 40 26" fill="none" stroke={bg} strokeWidth="3.8" strokeLinecap="round" strokeLinejoin="round" />
          </g>
        );
      case 'tech_twin':
        return (
          <g>
            <rect x="19" y="21" width="11" height="27" rx="5.5" fill={fg} />
            <rect x="34" y="21" width="11" height="27" rx="5.5" fill={fg} />
            <path d="M 24.5 16 H 39.5" stroke={sub} strokeWidth="3.2" strokeLinecap="round" />
            <path d="M 19 32 H 45" stroke={bg} strokeWidth="2.4" />
          </g>
        );

      // ---- CORE LIFETIME EMBLEMS ----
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
          <g fill="none" stroke={fg} strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="32" cy="19" r="4" />
            <path d="M 32 23 V 46 M 24 29 H 40" />
            <path d="M 20 39 C 20 46 26 49 32 49 C 38 49 44 46 44 39" />
          </g>
        );
      case 'notebook':
        return (
          <g>
            <rect x="19" y="16" width="26" height="32" rx="4" fill={fg} />
            <path d="M 24 25 H 40 M 24 32 H 40 M 24 39 H 34" stroke={bg} strokeWidth="2.5" strokeLinecap="round" />
          </g>
        );
      case 'flame':
        return (
          <g>
            <path d="M 32 14 C 40 22 45 29 45 36 C 45 43.5 39 49 32 49 C 25 49 19 43.5 19 36 C 19 30 23 25 27 21 C 27 25 29 27 31 27 C 30 22 30 18 32 14 Z" fill={fg} />
            <path d="M 32 32 C 35 35 37 38 37 41 C 37 44 34.8 46 32 46 C 29.2 46 27 44 27 41 C 27 38 29 35 32 32 Z" fill={sub} />
          </g>
        );
      case 'camera':
        return (
          <g>
            <rect x="15" y="23" width="34" height="23" rx="6" fill={fg} />
            <path d="M 24 23 L 27 18 H 37 L 40 23 Z" fill={sub} />
            <circle cx="32" cy="34.5" r="7" fill={bg} />
            <circle cx="32" cy="34.5" r="3.5" fill={sub} />
          </g>
        );
      case 'eco':
        return (
          <g>
            <path d="M 45 18 C 28 18 18 28 19 45 C 36 46 46 36 45 18 Z" fill={fg} />
            <path d="M 21 43 L 39 25" stroke={bg} strokeWidth="2.8" strokeLinecap="round" />
          </g>
        );
      case 'quiz':
        return (
          <g>
            <circle cx="32" cy="32" r="16" fill="none" stroke={fg} strokeWidth="3.2" />
            <text x="32" y="38" textAnchor="middle" fontSize="20" fontWeight="900" fill={fg}>?</text>
          </g>
        );
      case 'boat':
        return (
          <g>
            <path d="M 14 38 L 50 38 L 45 46 H 19 Z" fill={fg} />
            <path d="M 22 38 V 25 H 38 L 43 38 Z" fill={sub} />
          </g>
        );
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 64 64" role="img" aria-label={`Badge ${iconKey}`}>
      {/* Tactile Duolingo 3D Drop Rim */}
      <circle cx="32" cy="34.5" r="28" fill="#17323D" opacity={locked ? 0.08 : 0.16} />

      {/* Main Medallion Body */}
      <circle cx="32" cy="32" r="28" fill={bg} />

      {/* Glossy Top Crescent Highlight (Duolingo Tactile Sheen) */}
      {!locked && (
        <path d="M 12 24 A 24 24 0 0 1 52 24 Q 32 16 12 24 Z" fill="#FFFFFF" opacity="0.22" />
      )}

      {/* Tier Decorative Rings */}
      {tier === 'limited' && (
        <>
          <circle cx="32" cy="32" r="29.5" fill="none" stroke={locked ? '#C7D6DD' : '#FFB02E'} strokeWidth="2.8" strokeDasharray="5 3" />
          <circle cx="52" cy="12" r="7" fill={locked ? '#B0C1C9' : '#FFB02E'} stroke="#FFFFFF" strokeWidth="1.5" />
          <path d="M 52 8.2 L 53.1 10.7 L 55.8 11 L 53.8 12.8 L 54.3 15.4 L 52 14 L 49.7 15.4 L 50.2 12.8 L 48.2 11 L 50.9 10.7 Z" fill="#FFFFFF" />
        </>
      )}
      {tier === 'yearly' && (
        <circle cx="32" cy="32" r="29.5" fill="none" stroke={locked ? '#C7D6DD' : '#D98E1B'} strokeWidth="3.2" />
      )}
      {tier === 'monthly' && (
        <rect x="20" y="3" width="24" height="6" rx="3" fill={locked ? '#B0C1C9' : '#17323D'} stroke="#FFFFFF" strokeWidth="1.2" />
      )}
      {tier === 'standard' && (
        <circle cx="32" cy="32" r="24" fill="none" stroke="#FFFFFF" strokeWidth="1.4" opacity="0.35" />
      )}

      {renderGlyph()}
    </svg>
  );
}
