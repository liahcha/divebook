import type { BubuExpression } from '@divebook/domain';

interface BubuSvgProps {
  stage?: 1 | 2 | 3 | 4 | 5;
  expression?: BubuExpression;
  size?: number;
}

export function BubuSvg({ stage = 3, expression = 'idle', size = 84 }: BubuSvgProps) {
  const height = Math.round((size * 100) / 120);
  const isAdult = stage >= 4;
  const isLegend = stage === 5;
  const spotOpacity = stage <= 2 ? 0 : stage === 3 ? 0.68 : stage === 4 ? 0.88 : 0.96;

  return (
    <svg width={size} height={height} viewBox="0 0 120 100" role="img" aria-label={`Bubu stage ${stage} ${expression}`}>
      {isLegend && (
        <g>
          <circle cx="58" cy="54" r="38" fill="#9FDCF0" opacity="0.18" />
          <circle cx="22" cy="28" r="2.2" fill="#FFB02E" />
          <circle cx="96" cy="26" r="2.5" fill="#14C7AB" />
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
          {expression === 'happy' || expression === 'celebrate' ? (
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
