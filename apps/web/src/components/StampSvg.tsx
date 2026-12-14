import { INK_PRESETS, type StampDesign } from '@divebook/domain';

interface StampSvgProps {
  design: Pick<StampDesign, 'shape' | 'border' | 'ink' | 'emblem' | 'topText' | 'bottomText' | 'texture' | 'signature' | 'sigPath'>;
  size?: number;
}

export function StampSvg({ design, size = 110 }: StampSvgProps) {
  const ink = INK_PRESETS[design.ink]?.hex ?? '#C2621F';
  const dash =
    design.border === 'dashed'
      ? '6 4'
      : design.border === 'rope'
        ? '3 2.5'
        : design.border === 'bubble'
          ? '1 5'
          : undefined;
  const opacity = design.texture === 0 ? 1 : design.texture === 1 ? 0.92 : design.texture === 2 ? 0.85 : 0.76;

  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label={`Stamp ${design.topText}`}>
      <g opacity={opacity}>
        {design.shape === 'square' ? (
          <rect x="10" y="10" width="100" height="100" rx="12" fill="none" stroke={ink} strokeWidth="2.8" strokeDasharray={dash} />
        ) : design.shape === 'hexagon' ? (
          <polygon points="60,8 106,34 106,86 60,112 14,86 14,34" fill="none" stroke={ink} strokeWidth="2.8" strokeDasharray={dash} />
        ) : (
          <circle cx="60" cy="60" r="50" fill="none" stroke={ink} strokeWidth="2.8" strokeDasharray={dash} />
        )}
        {(design.border === 'double' || design.border === 'rope') && (
          <circle cx="60" cy="60" r="43" fill="none" stroke={ink} strokeWidth="1.4" />
        )}
        <text x="60" y="30" textAnchor="middle" fontSize="9.5" fontWeight="800" fill={ink} letterSpacing="0.8">
          {design.topText.slice(0, 20)}
        </text>
        <path
          d="M 34 55 C 44 42 54 42 60 46 C 66 42 76 42 86 55 C 76 62 67 66 60 66 C 53 66 44 62 34 55 Z M 60 66 L 60 77"
          fill={ink}
          stroke={ink}
          strokeWidth="2"
          strokeLinecap="round"
        />
        {design.signature && design.sigPath && (
          <path d={design.sigPath} fill="none" stroke={ink} strokeWidth="2" strokeLinecap="round" />
        )}
        <text x="60" y="96" textAnchor="middle" fontSize="8.2" fontWeight="800" fill={ink} letterSpacing="0.5">
          {design.bottomText.slice(0, 22)}
        </text>
      </g>
    </svg>
  );
}
