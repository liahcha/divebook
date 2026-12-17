export type AppIconName =
  | 'feed'
  | 'gallery'
  | 'trips'
  | 'world'
  | 'stamp'
  | 'bubu'
  | 'plus'
  | 'settings'
  | 'user'
  | 'scuba'
  | 'freedive'
  | 'pin'
  | 'heart'
  | 'heartFilled'
  | 'book'
  | 'computer'
  | 'gear'
  | 'undo'
  | 'camera'
  | 'species'
  | 'compass'
  | 'shield'
  | 'award'
  | 'sparkle'
  | 'check'
  | 'warn'
  | 'globe'
  | 'resort'
  | 'qr'
  | 'quiz'
  | 'flame'
  | 'tank'
  | 'mail'
  | 'logout'
  | 'external'
  | 'google'
  | 'apple'
  | 'boat'
  | 'checklist'
  | 'moon'
  | 'sun'
  | 'edit'
  | 'users'
  | 'trophy'
  | 'bolt'
  | 'chat'
  | 'target'
  | 'back';

interface AppIconProps {
  name: AppIconName;
  size?: number;
  color?: string;
  accent?: string;
}

/**
 * Dive Book bespoke vector icon library — zero raw OS emojis in UI chrome.
 */
export function AppIcon({ name, size = 18, color = 'currentColor', accent = '#14C7AB' }: AppIconProps) {
  const stroke = {
    fill: 'none',
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
  };

  const renderPath = () => {
    switch (name) {
      case 'feed':
        return (
          <g>
            <rect x="3" y="3" width="18" height="14" rx="4" fill={accent} fillOpacity="0.14" stroke={color} strokeWidth="2" />
            <circle cx="8.5" cy="8.5" r="1.5" fill={color} />
            <path d="M 4 14 L 9.5 10 L 13.5 13 L 16.5 10.5 L 20 13.5" {...stroke} />
            <path d="M 5 20.5 H 19" {...stroke} />
          </g>
        );
      case 'gallery':
        return (
          <g {...stroke}>
            <rect x="3" y="3" width="7" height="7" rx="2" fill={accent} fillOpacity="0.16" />
            <rect x="14" y="3" width="7" height="7" rx="2" />
            <rect x="3" y="14" width="7" height="7" rx="2" />
            <rect x="14" y="14" width="7" height="7" rx="2" fill={accent} fillOpacity="0.16" />
          </g>
        );
      case 'trips':
        return (
          <g {...stroke}>
            <rect x="4" y="7" width="16" height="13" rx="3" fill={accent} fillOpacity="0.14" />
            <path d="M 9 7 V 5 C 9 4 10 3.5 11 3.5 H 13 C 14 3.5 15 4 15 5 V 7" />
            <path d="M 9 7 V 20 M 15 7 V 20" />
          </g>
        );
      case 'world':
      case 'globe':
        return (
          <g {...stroke}>
            <circle cx="12" cy="12" r="9" fill={accent} fillOpacity="0.14" />
            <ellipse cx="12" cy="12" rx="4.2" ry="9" />
            <path d="M 3.5 12 H 20.5 M 5 7.5 H 19 M 5 16.5 H 19" />
          </g>
        );
      case 'stamp':
        return (
          <g {...stroke}>
            <circle cx="12" cy="12" r="8.5" strokeDasharray="3 2" fill={accent} fillOpacity="0.14" />
            <circle cx="12" cy="12" r="5" />
            <path d="M 10 12 L 11.5 13.5 L 14.5 10.5" />
          </g>
        );
      case 'bubu':
        return (
          <g>
            <path d="M 4 13 C 4 8.5 8 6.5 13 7 C 17 7.5 19.5 10 19.5 13 C 19.5 16 16.5 18 12 18 C 7 18 4 16.5 4 13 Z" fill="#5FB6D9" />
            <path d="M 19 12.5 L 22 10 L 21.5 15 Z" fill="#4A9FC4" />
            <circle cx="9.2" cy="12" r="1.4" fill="#17323D" />
            <circle cx="13.2" cy="12" r="1.4" fill="#17323D" />
            <circle cx="15.5" cy="9.5" r="0.9" fill="#FFFFFF" />
          </g>
        );
      case 'plus':
        return <path d="M 12 5 V 19 M 5 12 H 19" {...stroke} strokeWidth={2.5} />;
      case 'settings':
        return (
          <g {...stroke}>
            <circle cx="12" cy="12" r="3.2" fill={accent} fillOpacity="0.2" />
            <path d="M 12 3 V 5.2 M 12 18.8 V 21 M 3 12 H 5.2 M 18.8 12 H 21 M 5.6 5.6 L 7.2 7.2 M 16.8 16.8 L 18.4 18.4 M 18.4 5.6 L 16.8 7.2 M 7.2 16.8 L 5.6 18.4" />
          </g>
        );
      case 'user':
        return (
          <g {...stroke}>
            <circle cx="12" cy="8.5" r="3.8" fill={accent} fillOpacity="0.16" />
            <path d="M 5 20 C 5.5 16 8.2 14.5 12 14.5 C 15.8 14.5 18.5 16 19 20" />
          </g>
        );
      case 'scuba':
        return (
          <g {...stroke}>
            <rect x="4" y="8" width="16" height="8" rx="4" fill={accent} fillOpacity="0.16" />
            <path d="M 12 16 V 12.5 M 20 11 V 5" />
          </g>
        );
      case 'freedive':
        return (
          <g {...stroke}>
            <path d="M 12 4 C 15 8 18 11 18 14.5 C 18 17.8 15.3 20 12 20 C 8.7 20 6 17.8 6 14.5 C 6 11 9 8 12 4 Z" fill="#7B4FD6" fillOpacity="0.18" />
            <path d="M 10 15.5 Q 12 17.5 14 15.5" />
          </g>
        );
      case 'pin':
        return (
          <g {...stroke}>
            <path d="M 12 21 C 12 21 18 15.4 18 10 A 6 6 0 1 0 6 10 C 6 15.4 12 21 12 21 Z" fill={accent} fillOpacity="0.18" />
            <circle cx="12" cy="10" r="2.2" />
          </g>
        );
      case 'heart':
        return <path d="M 12 20 C 12 20 4 14.8 4 9.2 A 4.4 4.4 0 0 1 12 6.8 A 4.4 4.4 0 0 1 20 9.2 C 20 14.8 12 20 12 20 Z" {...stroke} />;
      case 'heartFilled':
        return <path d="M 12 20 C 12 20 4 14.8 4 9.2 A 4.4 4.4 0 0 1 12 6.8 A 4.4 4.4 0 0 1 20 9.2 C 20 14.8 12 20 12 20 Z" fill="#E05A63" stroke="#E05A63" strokeWidth="1.8" />;
      case 'book':
        return (
          <g {...stroke}>
            <path d="M 4 5.5 C 6.5 4.5 9.5 4.5 12 6 C 14.5 4.5 17.5 4.5 20 5.5 V 18.5 C 17.5 17.5 14.5 17.5 12 19 C 9.5 17.5 6.5 17.5 4 18.5 Z" fill={accent} fillOpacity="0.12" />
            <path d="M 12 6 V 19" />
          </g>
        );
      case 'computer':
        return (
          <g {...stroke}>
            <rect x="6" y="6" width="12" height="12" rx="3.5" fill={accent} fillOpacity="0.16" />
            <path d="M 9 3 H 15 M 9 21 H 15 M 9.5 12 H 14.5 M 12 9.5 V 12" />
          </g>
        );
      case 'gear':
        return (
          <g {...stroke}>
            <rect x="7" y="6" width="10" height="14" rx="4" fill={accent} fillOpacity="0.16" />
            <path d="M 10 3 H 14 M 12 3 V 6 M 7 12 H 17" />
          </g>
        );
      case 'undo':
        return <path d="M 9 7 L 4 11.5 L 9 16 M 5 11.5 H 14.5 A 5 5 0 0 1 14.5 21 H 11" {...stroke} />;
      case 'camera':
        return (
          <g {...stroke}>
            <rect x="3" y="7" width="18" height="13" rx="3.5" fill={accent} fillOpacity="0.14" />
            <path d="M 8 7 L 9.5 4.5 H 14.5 L 16 7" />
            <circle cx="12" cy="13.5" r="3" />
          </g>
        );
      case 'species':
        return (
          <g {...stroke}>
            <path d="M 4 12 C 7.5 7 13.5 7 17 12 C 13.5 17 7.5 17 4 12 Z" fill={accent} fillOpacity="0.18" />
            <path d="M 17 12 L 21 8.5 V 15.5 Z" />
            <circle cx="8.5" cy="11.5" r="1" fill={color} />
          </g>
        );
      case 'compass':
        return (
          <g {...stroke}>
            <circle cx="12" cy="12" r="9" fill={accent} fillOpacity="0.12" />
            <polygon points="15.5,8.5 13.5,13.5 8.5,15.5 10.5,10.5" fill={accent} stroke={color} strokeWidth="1.5" />
          </g>
        );
      case 'shield':
        return <path d="M 12 3 L 19 6 V 11.5 C 19 16 15.8 19.3 12 21 C 8.2 19.3 5 16 5 11.5 V 6 Z" {...stroke} fill={accent} fillOpacity="0.14" />;
      case 'award':
        return (
          <g {...stroke}>
            <circle cx="12" cy="9.5" r="5.5" fill={accent} fillOpacity="0.18" />
            <path d="M 9 14.5 L 7.5 21 L 12 18.5 L 16.5 21 L 15 14.5" />
          </g>
        );
      case 'sparkle':
        return <path d="M 12 3 L 14.2 9.8 L 21 12 L 14.2 14.2 L 12 21 L 9.8 14.2 L 3 12 L 9.8 9.8 Z" fill={accent} fillOpacity="0.22" stroke={color} strokeWidth="1.8" strokeLinejoin="round" />;
      case 'check':
        return <path d="M 5 12.5 L 9.5 17 L 19 7.5" {...stroke} strokeWidth={2.4} />;
      case 'warn':
        return (
          <g {...stroke}>
            <path d="M 12 4 L 21 19 H 3 Z" fill="#E05A63" fillOpacity="0.14" />
            <path d="M 12 10 V 14 M 12 17 H 12.01" />
          </g>
        );
      case 'resort':
        return (
          <g {...stroke}>
            <path d="M 3 18 H 21 M 5 18 V 10 L 12 5 L 19 10 V 18" fill={accent} fillOpacity="0.14" />
            <rect x="9.5" y="12.5" width="5" height="5.5" rx="1" />
          </g>
        );
      case 'qr':
        return (
          <g {...stroke}>
            <rect x="4" y="4" width="6" height="6" rx="1" />
            <rect x="14" y="4" width="6" height="6" rx="1" />
            <rect x="4" y="14" width="6" height="6" rx="1" />
            <path d="M 14 14 H 17 V 17 H 20 M 14 20 H 20" />
          </g>
        );
      case 'quiz':
        return (
          <g {...stroke}>
            <circle cx="12" cy="12" r="9" fill="#B06AD1" fillOpacity="0.16" />
            <path d="M 9.5 9.5 C 9.5 7.8 10.8 7 12.2 7 C 13.7 7 14.8 7.9 14.8 9.3 C 14.8 10.8 12.2 11.2 12.2 13" />
            <circle cx="12.2" cy="16.5" r="0.8" fill={color} />
          </g>
        );
      case 'flame':
        return <path d="M 12 3 C 16 7 18 10.5 18 14 A 6 6 0 0 1 6 14 C 6 10.8 8 8.5 9.5 7 C 9.5 9.2 11 9.5 11.5 8 C 12 6.5 11.6 4.8 12 3 Z" fill="#FFB02E" fillOpacity="0.28" stroke={color} strokeWidth="2" strokeLinejoin="round" />;
      case 'tank':
        return (
          <g {...stroke}>
            <rect x="8" y="7" width="8" height="14" rx="3.5" fill={accent} fillOpacity="0.2" />
            <path d="M 10 4 H 14 M 12 4 V 7 M 8 13 H 16" />
          </g>
        );
      case 'mail':
        return (
          <g {...stroke}>
            <rect x="3" y="5" width="18" height="14" rx="3" fill={accent} fillOpacity="0.12" />
            <path d="M 4 7 L 12 13 L 20 7" />
          </g>
        );
      case 'logout':
        return <path d="M 10 5 H 6 A 2 2 0 0 0 4 7 V 17 A 2 2 0 0 0 6 19 H 10 M 15 8 L 20 12 L 15 16 M 9 12 H 20" {...stroke} />;
      case 'external':
        return <path d="M 14 4 H 20 V 10 M 10 14 L 20 4 M 18 14 V 19 A 1 1 0 0 1 17 20 H 5 A 1 1 0 0 1 4 19 V 7 A 1 1 0 0 1 5 6 H 10" {...stroke} />;
      case 'google':
        return (
          <g>
            <circle cx="12" cy="12" r="8.5" fill="none" stroke={color} strokeWidth="2.2" strokeDasharray="42 12" />
            <path d="M 12 12 H 20" {...stroke} strokeWidth={2.2} />
          </g>
        );
      case 'apple':
        return (
          <g {...stroke}>
            <path d="M 12 7 C 14.5 7 17.5 8.5 17.5 13 C 17.5 17 15 20 13 20 C 12 20 11.5 19.5 10.8 19.5 C 10.1 19.5 9.5 20 8.6 20 C 6.8 20 4.8 16.8 4.8 13 C 4.8 8.8 7.5 7 9.8 7 C 10.8 7 11.2 7.4 12 7 Z" fill={color} fillOpacity="0.14" />
            <path d="M 12 7 C 12 5 13.5 3.5 15 3.5" />
          </g>
        );
      case 'boat':
        return (
          <g {...stroke}>
            <path d="M 3 15 H 21 L 18.5 19 H 5.5 Z" fill={accent} fillOpacity="0.16" />
            <path d="M 7 15 V 9 H 16 L 18 15 M 10 9 V 6 H 13" />
          </g>
        );
      case 'checklist':
        return (
          <g {...stroke}>
            <rect x="4" y="4" width="16" height="16" rx="3" fill={accent} fillOpacity="0.12" />
            <path d="M 8 9 L 9.5 10.5 L 12 8 M 14 9.5 H 17 M 8 14.5 L 9.5 16 L 12 13.5 M 14 15 H 17" />
          </g>
        );
      case 'moon':
        return <path d="M 18 14.5 A 7 7 0 1 1 9.5 6 A 5.5 5.5 0 0 0 18 14.5 Z" {...stroke} fill={accent} fillOpacity="0.18" />;
      case 'sun':
        return (
          <g {...stroke}>
            <circle cx="12" cy="12" r="4" fill="#FFB02E" fillOpacity="0.28" />
            <path d="M 12 3 V 5 M 12 19 V 21 M 3 12 H 5 M 19 12 H 21 M 5.6 5.6 L 7 7 M 17 17 L 18.4 18.4 M 18.4 5.6 L 17 7 M 7 17 L 5.6 18.4" />
          </g>
        );
      case 'edit':
        return <path d="M 4 20 H 8 L 19 9 L 15 5 L 4 16 Z M 13.5 6.5 L 17.5 10.5" {...stroke} fill={accent} fillOpacity="0.12" />;
      case 'users':
        return (
          <g {...stroke}>
            <circle cx="9" cy="8.5" r="3.2" fill={accent} fillOpacity="0.22" />
            <path d="M 3.5 19 C 3.5 15.8 6 14 9 14 C 12 14 14.5 15.8 14.5 19" />
            <circle cx="16.5" cy="9.5" r="2.5" />
            <path d="M 15.5 14.5 C 18.2 14.7 20.5 16.3 20.5 19" />
          </g>
        );
      case 'trophy':
        return (
          <g {...stroke}>
            <path d="M 7 4 H 17 V 9 C 17 12.3 14.8 14.5 12 14.5 C 9.2 14.5 7 12.3 7 9 Z" fill="#FFB02E" fillOpacity="0.24" />
            <path d="M 7 6 H 4.5 C 4.5 9.2 5.6 10.5 7.2 10.8 M 17 6 H 19.5 C 19.5 9.2 18.4 10.5 16.8 10.8" />
            <path d="M 12 14.5 V 18.5 M 8.5 19.5 H 15.5" />
          </g>
        );
      case 'bolt':
        return <path d="M 13 2.5 L 5.5 13 H 11.5 L 10.5 21.5 L 18.5 11 H 12.5 Z" {...stroke} fill="#FFB02E" fillOpacity="0.28" />;
      case 'chat':
        return (
          <g {...stroke}>
            <path d="M 4 6.5 C 4 5.1 5.1 4 6.5 4 H 17.5 C 18.9 4 20 5.1 20 6.5 V 14.5 C 20 15.9 18.9 17 17.5 17 H 9 L 4.5 20.2 V 17 C 4.2 16.5 4 15.6 4 14.5 Z" fill={accent} fillOpacity="0.14" />
            <path d="M 8 9.5 H 16 M 8 13 H 13" />
          </g>
        );
      case 'target':
        return (
          <g {...stroke}>
            <circle cx="12" cy="12" r="8.5" fill={accent} fillOpacity="0.12" />
            <circle cx="12" cy="12" r="4.8" />
            <circle cx="12" cy="12" r="1.6" fill={accent} />
          </g>
        );
      case 'back':
      default:
        return <path d="M 15 6 L 9 12 L 15 18" {...stroke} strokeWidth={2.4} />;
    }
  };

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }}
      aria-hidden="true"
    >
      {renderPath()}
    </svg>
  );
}
