import type { BubuCosmetics, BubuExpression } from '@divebook/domain';

interface BubuSvgProps {
  stage?: 1 | 2 | 3 | 4 | 5;
  expression?: BubuExpression;
  size?: number;
  cosmetics?: Partial<BubuCosmetics>;
}

export function BubuSvg({ stage = 3, expression = 'idle', size = 84, cosmetics }: BubuSvgProps) {
  const height = Math.round((size * 100) / 120);
  const isAdult = stage >= 4;
  const isLegend = stage === 5;
  const spotOpacity = stage <= 2 ? 0 : stage === 3 ? 0.68 : stage === 4 ? 0.88 : 0.96;

  return (
    <svg width={size} height={height} viewBox="0 0 120 100" role="img" aria-label={`Bubu stage ${stage} ${expression}`}>
      {/* Aura / Trail Layer (Back) */}
      {(isLegend || cosmetics?.aura === 'stars') && (
        <g>
          <circle cx="58" cy="54" r="39" fill="#9FDCF0" opacity="0.18" />
          <path d="M 19 25 L 21 29 L 25 30 L 21 32 L 19 36 L 17 32 L 13 30 L 17 29 Z" fill="#FFB02E" />
          <path d="M 97 22 L 99 25 L 102 26 L 99 28 L 97 31 L 95 28 L 92 26 L 95 25 Z" fill="#14C7AB" />
          <circle cx="104" cy="68" r="2.2" fill="#FFB02E" opacity="0.85" />
        </g>
      )}
      {cosmetics?.aura === 'bubbles' && (
        <g fill="none" stroke="#14C7AB" strokeWidth="1.5" opacity="0.8">
          <circle cx="15" cy="48" r="4" />
          <circle cx="12" cy="36" r="2.6" />
          <circle cx="105" cy="34" r="3.4" />
          <circle cx="108" cy="24" r="2" />
        </g>
      )}
      {cosmetics?.aura === 'plankton' && (
        <g>
          <circle cx="58" cy="54" r="41" fill="#5B4A8F" opacity="0.12" />
          <circle cx="16" cy="40" r="2.4" fill="#5FD3C0" />
          <circle cx="24" cy="76" r="2" fill="#B9F2E0" />
          <circle cx="102" cy="32" r="2.6" fill="#5FD3C0" />
          <circle cx="96" cy="75" r="2.1" fill="#B9F2E0" />
        </g>
      )}

      {/* Back Cosmetics (Behind dorsal / body) */}
      {stage > 1 && cosmetics?.back === 'tank' && (
        <g>
          <rect x="64" y="22" width="16" height="10" rx="5" fill="#FFB02E" transform="rotate(14 72 27)" />
          <rect x="78" y="25" width="4" height="5" rx="1.5" fill="#6F8B98" transform="rotate(14 80 27)" />
        </g>
      )}
      {stage > 1 && cosmetics?.back === 'shell_pack' && (
        <g>
          <ellipse cx="70" cy="34" rx="11" ry="8" fill="#3FAE7E" transform="rotate(16 70 34)" />
          <path d="M 64 33 L 76 35 M 70 28 L 69 40" stroke="#2A7A58" strokeWidth="1.5" />
        </g>
      )}
      {stage > 1 && cosmetics?.back === 'camera' && (
        <g>
          <rect x="62" y="22" width="14" height="10" rx="3" fill="#17323D" transform="rotate(10 69 27)" />
          <circle cx="69" cy="27" r="3.2" fill="#5FD3C0" />
        </g>
      )}

      {stage === 1 ? (
        <g>
          <path d="M 35 60 C 35 35 45 27 60 27 C 75 27 85 35 85 60 Z" fill="#5FB6D9" />
          <ellipse cx="60" cy="60" rx="18" ry="11" fill="#9FDCF0" />
          <circle cx="51" cy="49" r="5.2" fill="#17323D" />
          <circle cx="49.3" cy="47.2" r="1.8" fill="#FFFFFF" />
          <circle cx="69" cy="49" r="5.2" fill="#17323D" />
          <circle cx="67.3" cy="47.2" r="1.8" fill="#FFFFFF" />
          <path d="M 55.5 56 Q 60 60 64.5 56" fill="none" stroke="#17323D" strokeWidth="2.2" strokeLinecap="round" />
          <path d="M 30 62 L 40 55 L 49 63 L 60 56 L 71 63 L 80 55 L 90 62 C 90 79 78 88 60 88 C 42 88 30 79 30 62 Z" fill="#FAF4E8" />
        </g>
      ) : (
        <g>
          <path d="M 88 55 C 98 44 107 40 109 47 C 110 53 103 56 99 58 C 105 61 108 67 104 72 C 99 75 93 68 88 63 Z" fill="#4A9FC4" />
          <path d="M 22 57 C 22 39 36 31 56 32 C 76 33 93 43 94 57 C 94 69 78 78 55 78 C 33 78 22 71 22 57 Z" fill="#5FB6D9" />
          <path d="M 48 32 C 70 33 88 41 93 53 C 82 44 65 40 44 39 Z" fill="#4A9FC4" opacity="0.42" />
          <path d="M 25 63 C 36 73 72 74 88 64 C 80 76 36 78 25 63 Z" fill="#9FDCF0" />
          {spotOpacity > 0 && (
            <g fill="#FFFFFF" opacity={spotOpacity}>
              <circle cx="58" cy="39" r="2.1" />
              <circle cx="66" cy="43" r="2.7" />
              <circle cx="76" cy="47" r="2.4" />
              <circle cx="71" cy="54" r="2.2" />
              <circle cx="83" cy="54" r="1.9" />
            </g>
          )}
          <path d={isAdult ? 'M 58 33 C 62 20 74 21 76 35 Z' : 'M 60 33 C 63 24 72 25 74 34 Z'} fill="#4A9FC4" />
          <ellipse cx="44" cy="72" rx="10" ry="4.8" transform="rotate(18 44 72)" fill="#4A9FC4" />
          <ellipse cx="70" cy="72" rx="9" ry="4.4" transform="rotate(-14 70 72)" fill="#4A9FC4" />
          <g opacity={expression === 'happy' || expression === 'celebrate' ? 0.9 : 0.7}>
            <ellipse cx="30.5" cy="57.5" rx="4.6" ry="2.7" fill="#FF9DB1" />
            <ellipse cx="63.5" cy="57.5" rx="4.6" ry="2.7" fill="#FF9DB1" />
          </g>
          {expression === 'celebrate' ? (
            <>
              <path d="M 38 47 L 39.6 50.8 L 43.5 51.4 L 40.4 53.8 L 41.2 57.6 L 38 55.6 L 34.8 57.6 L 35.6 53.8 L 32.5 51.4 L 36.4 50.8 Z" fill="#FFB02E" />
              <path d="M 56 47 L 57.6 50.8 L 61.5 51.4 L 58.4 53.8 L 59.2 57.6 L 56 55.6 L 52.8 57.6 L 53.6 53.8 L 50.5 51.4 L 54.4 50.8 Z" fill="#FFB02E" />
              <path d="M 41 58.5 Q 47 66.5 53 58.5 Z" fill="#FF9DB1" stroke="#17323D" strokeWidth="2" strokeLinejoin="round" />
            </>
          ) : expression === 'happy' ? (
            <>
              <path d="M 33.2 53.2 Q 38 47 42.8 53.2" fill="none" stroke="#17323D" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M 51.2 53.2 Q 56 47 60.8 53.2" fill="none" stroke="#17323D" strokeWidth="2.6" strokeLinecap="round" />
              <path d="M 41 58.5 Q 47 65.5 53 58.5" fill="none" stroke="#17323D" strokeWidth="2.4" strokeLinecap="round" />
            </>
          ) : (
            <>
              <circle cx="38" cy="52" r="5.4" fill="#17323D" />
              <circle cx="36.3" cy="50.2" r="1.9" fill="#FFFFFF" />
              <circle cx="56" cy="52" r="5.4" fill="#17323D" />
              <circle cx="54.3" cy="50.2" r="1.9" fill="#FFFFFF" />
              <path d="M 42.5 59 Q 47 63.2 51.5 59" fill="none" stroke="#17323D" strokeWidth="2.2" strokeLinecap="round" />
            </>
          )}

          {/* Face Cosmetics */}
          {cosmetics?.face === 'mask' && (
            <g>
              <rect x="29" y="45" width="36" height="14" rx="7" fill="#EAFAF7" fillOpacity="0.45" stroke="#14C7AB" strokeWidth="2.6" />
              <path d="M 47 59 V 53" stroke="#14C7AB" strokeWidth="2.4" strokeLinecap="round" />
            </g>
          )}
          {cosmetics?.face === 'sunglasses' && (
            <g>
              <rect x="30" y="47" width="15" height="9" rx="4" fill="#17323D" />
              <rect x="49" y="47" width="15" height="9" rx="4" fill="#17323D" />
              <path d="M 45 50 H 49" stroke="#FFB02E" strokeWidth="2.4" />
            </g>
          )}
          {cosmetics?.face === 'snorkel' && (
            <path d="M 65 56 C 72 56 74 44 74 28 L 78 24" fill="none" stroke="#14C7AB" strokeWidth="3.2" strokeLinecap="round" />
          )}

          {/* Head Cosmetics */}
          {cosmetics?.head === 'beanie' && (
            <g>
              <path d="M 35 35 C 37 22 57 22 60 34 Z" fill="#14C7AB" />
              <rect x="34" y="32" width="27" height="5" rx="2.5" fill="#0D9E88" />
              <circle cx="47.5" cy="22" r="3.4" fill="#FFB02E" />
            </g>
          )}
          {cosmetics?.head === 'crown' && (
            <path d="M 38 33 L 40 21 L 46 27 L 50 18 L 54 27 L 60 21 L 61 33 Z" fill="#FFB02E" stroke="#D98E1B" strokeWidth="1.4" strokeLinejoin="round" />
          )}
          {cosmetics?.head === 'straw_hat' && (
            <g>
              <ellipse cx="48" cy="32" rx="19" ry="4.5" fill="#E2D0AA" />
              <path d="M 38 31 C 39 21 57 21 58 31 Z" fill="#FAF4E8" stroke="#E2D0AA" strokeWidth="1.5" />
              <path d="M 38 29 H 58" stroke="#C94F3D" strokeWidth="2.5" />
            </g>
          )}
        </g>
      )}
    </svg>
  );
}

export function FriendSvg({ name, size = 56 }: { name: 'mochi' | 'tobi' | 'bori' | 'pico' | 'sumi'; size?: number }) {
  const height = Math.round((size * 100) / 120);
  const colors: Record<typeof name, [string, string]> = {
    mochi: ['#4A6FA5', '#DCE8F5'],
    tobi: ['#3FAE7E', '#2A7A58'],
    bori: ['#B06AD1', '#E8CDF5'],
    pico: ['#FF8A6B', '#FFC9B8'],
    sumi: ['#5B4A8F', '#B9F2E0'],
  };
  const [c1, c2] = colors[name];
  return (
    <svg width={size} height={height} viewBox="0 0 120 100" role="img" aria-label={name}>
      <ellipse cx="60" cy="54" rx="30" ry="24" fill={c1} />
      <ellipse cx="60" cy="60" rx="18" ry="12" fill={c2} opacity="0.85" />
      <circle cx="50" cy="50" r="4" fill="#17323D" />
      <circle cx="48.8" cy="48.6" r="1.4" fill="#FFF" />
      <circle cx="70" cy="50" r="4" fill="#17323D" />
      <circle cx="68.8" cy="48.6" r="1.4" fill="#FFF" />
      <ellipse cx="43" cy="56" rx="3.8" ry="2.2" fill="#FF9DB1" opacity="0.75" />
      <ellipse cx="77" cy="56" rx="3.8" ry="2.2" fill="#FF9DB1" opacity="0.75" />
      <path d="M 56 57 Q 60 61 64 57" fill="none" stroke="#17323D" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}
