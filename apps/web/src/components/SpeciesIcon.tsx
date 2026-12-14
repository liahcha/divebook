import type { SpeciesIconKey } from '@divebook/domain';

interface SpeciesIconProps {
  iconKey?: SpeciesIconKey;
  speciesName?: string;
  size?: number;
}

export function inferSpeciesIconKey(name = ''): SpeciesIconKey {
  const q = name.toLowerCase();
  if (q.includes('whale shark') || q.includes('고래상어')) return 'whale_shark';
  if (q.includes('manta') || q.includes('만타')) return 'manta';
  if (q.includes('hammerhead') || q.includes('해머헤드') || q.includes('귀상어')) return 'hammerhead';
  if (q.includes('shark') || q.includes('상어') || q.includes('샤크')) return 'shark';
  if (q.includes('turtle') || q.includes('거북')) return 'turtle';
  if (q.includes('mola') || q.includes('sunfish') || q.includes('몰라') || q.includes('개복치')) return 'mola';
  if (q.includes('octopus') || q.includes('문어')) return 'octopus';
  if (q.includes('seahorse') || q.includes('pipefish') || q.includes('해마')) return 'seahorse';
  if (q.includes('nudi') || q.includes('갯민숭')) return 'nudibranch';
  if (q.includes('barracuda') || q.includes('sardine') || q.includes('trevally') || q.includes('정어리') || q.includes('바라쿠다') || q.includes('잭피쉬') || q.includes('방어')) return 'barracuda';
  if (q.includes('ray') || q.includes('가오리') || q.includes('이글레이')) return 'ray';
  if (q.includes('moray') || q.includes('eel') || q.includes('곰치') || q.includes('가든일')) return 'moray';
  if (q.includes('whale') || q.includes('lion') || q.includes('고래') || q.includes('바다사자')) return 'whale';
  if (q.includes('coral') || q.includes('anemone') || q.includes('연산호') || q.includes('산호') || q.includes('말미잘')) return 'coral';
  if (q.includes('frogfish') || q.includes('toadfish') || q.includes('scorpion') || q.includes('프로그')) return 'frogfish';
  return 'clownfish';
}

const COLORS: Record<SpeciesIconKey, [string, string]> = {
  manta:       ['#4A6FA5', '#DCE8F5'],
  whale_shark: ['#5FB6D9', '#9FDCF0'],
  hammerhead:  ['#2A4A72', '#B7CFE6'],
  shark:       ['#46667A', '#CFE0EB'],
  turtle:      ['#3FAE7E', '#2A7A58'],
  mola:        ['#5B4A8F', '#DCD4F2'],
  octopus:     ['#B06AD1', '#E8CDF5'],
  seahorse:    ['#E8745E', '#FFD3C8'],
  nudibranch:  ['#FFB02E', '#7B4FD6'],
  barracuda:   ['#1E8A94', '#C4EEF2'],
  clownfish:   ['#FF8A4C', '#FFFFFF'],
  ray:         ['#1E7594', '#BDEAF4'],
  moray:       ['#3C8B5C', '#CBE8B8'],
  whale:       ['#2A567C', '#B6D5F0'],
  coral:       ['#E86F87', '#FFD5DF'],
  frogfish:    ['#D98E1B', '#FFF0C2'],
};

/**
 * Custom vector marine life icon library for Species Encyclopedia, World Atlas & Logbook.
 */
export function SpeciesIcon({ iconKey, speciesName, size = 34 }: SpeciesIconProps) {
  const key = iconKey ?? inferSpeciesIconKey(speciesName);
  const [c1, c2] = COLORS[key];

  const renderCreature = () => {
    switch (key) {
      case 'manta':
        return (
          <g>
            <path d="M 7 21 C 14 12 20 13 24 16 C 28 13 34 12 41 21 C 34 27 29 30 24 30 C 19 30 14 27 7 21 Z" fill={c1} />
            <ellipse cx="24" cy="22" rx="7" ry="4.5" fill={c2} />
            <path d="M 24 30 V 39" stroke={c1} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="21" cy="20.5" r="1.2" fill="#17323D" />
            <circle cx="27" cy="20.5" r="1.2" fill="#17323D" />
          </g>
        );
      case 'whale_shark':
        return (
          <g>
            <path d="M 9 25 C 9 16 17 13 26 14 C 34 15 39 19 39 25 C 39 30 33 34 23 34 C 14 34 9 31 9 25 Z" fill={c1} />
            <path d="M 37 24 L 43 18 L 42 30 Z" fill="#4A9FC4" />
            <path d="M 11 28 C 16 33 30 33 36 28 C 32 34 15 34 11 28 Z" fill={c2} />
            <circle cx="26" cy="18" r="1.3" fill="#FFF" /><circle cx="31" cy="20" r="1.4" fill="#FFF" /><circle cx="28" cy="23" r="1.2" fill="#FFF" />
            <circle cx="15" cy="23" r="2" fill="#17323D" /><circle cx="14.4" cy="22.3" r="0.7" fill="#FFF" />
          </g>
        );
      case 'hammerhead':
        return (
          <g>
            <rect x="8" y="13" width="14" height="5" rx="2.5" fill={c1} />
            <path d="M 15 17 C 21 17 31 19 37 25 C 31 30 22 31 15 28 Z" fill={c1} />
            <path d="M 24 19 L 28 11 L 31 20 Z" fill={c1} />
            <path d="M 36 25 L 43 19 L 41 31 Z" fill={c2} />
            <circle cx="10" cy="15.5" r="1.2" fill="#17323D" /><circle cx="20" cy="15.5" r="1.2" fill="#17323D" />
          </g>
        );
      case 'shark':
        return (
          <g>
            <path d="M 9 26 C 14 18 26 17 36 24 C 28 31 16 31 9 26 Z" fill={c1} />
            <path d="M 22 19 L 26 11 L 29 19 Z" fill={c1} />
            <path d="M 35 24 L 42 18 L 41 30 Z" fill={c1} />
            <path d="M 12 27 C 19 30 28 30 34 26 C 28 31 17 31 12 27 Z" fill={c2} />
            <circle cx="15" cy="24" r="1.5" fill="#17323D" />
          </g>
        );
      case 'turtle':
        return (
          <g>
            <ellipse cx="14" cy="23" rx="6" ry="3" transform="rotate(-24 14 23)" fill={c1} />
            <ellipse cx="34" cy="23" rx="6" ry="3" transform="rotate(24 34 23)" fill={c1} />
            <ellipse cx="24" cy="26" rx="9.5" ry="8.5" fill={c2} />
            <ellipse cx="24" cy="26" rx="6" ry="5" fill={c1} opacity="0.4" />
            <circle cx="24" cy="14" r="5" fill={c1} />
            <circle cx="22.3" cy="13.5" r="1.1" fill="#17323D" /><circle cx="25.7" cy="13.5" r="1.1" fill="#17323D" />
          </g>
        );
      case 'mola':
        return (
          <g>
            <ellipse cx="23" cy="24" rx="10" ry="9" fill={c1} />
            <path d="M 22 16 L 27 7 L 30 17 Z" fill={c2} />
            <path d="M 22 32 L 27 41 L 30 31 Z" fill={c2} />
            <circle cx="18" cy="22" r="1.8" fill="#17323D" /><circle cx="17.5" cy="21.4" r="0.6" fill="#FFF" />
          </g>
        );
      case 'octopus':
        return (
          <g>
            <circle cx="24" cy="20" r="10" fill={c1} />
            <path d="M 16 28 Q 13 36 16 39 M 21 29 Q 20 37 22 39 M 27 29 Q 28 37 26 39 M 32 28 Q 35 36 32 39" fill="none" stroke={c1} strokeWidth="3.2" strokeLinecap="round" />
            <circle cx="20.5" cy="20" r="1.8" fill="#17323D" /><circle cx="27.5" cy="20" r="1.8" fill="#17323D" />
            <circle cx="24" cy="24" r="2.2" fill={c2} opacity="0.7" />
          </g>
        );
      case 'seahorse':
        return (
          <g>
            <path d="M 25 12 C 30 12 31 18 27 22 C 23 26 29 30 27 36 C 26 39 21 39 20 36" fill="none" stroke={c1} strokeWidth="5" strokeLinecap="round" />
            <path d="M 22 14 L 16 16" stroke={c1} strokeWidth="3" strokeLinecap="round" />
            <circle cx="25" cy="14" r="1.3" fill="#17323D" />
            <path d="M 28 21 L 33 23 L 28 26 Z" fill={c2} />
          </g>
        );
      case 'nudibranch':
        return (
          <g>
            <ellipse cx="24" cy="28" rx="13" ry="6.5" fill={c1} />
            <path d="M 15 22 L 13 17 M 19 21 L 18 16" stroke={c2} strokeWidth="2.4" strokeLinecap="round" />
            <circle cx="26" cy="25" r="2.2" fill={c2} /><circle cx="31" cy="27" r="1.8" fill={c2} /><circle cx="21" cy="27" r="1.7" fill="#FFF" />
          </g>
        );
      case 'barracuda':
        return (
          <g>
            <path d="M 8 24 C 15 19 28 19 36 24 C 28 29 15 29 8 24 Z" fill={c1} />
            <path d="M 35 24 L 41 19 L 41 29 Z" fill={c1} />
            <path d="M 17 21 V 27 M 22 20.5 V 27.5 M 27 21 V 27" stroke={c2} strokeWidth="1.8" />
            <circle cx="13" cy="23.5" r="1.3" fill="#17323D" />
          </g>
        );
      case 'ray':
        return (
          <g>
            <ellipse cx="24" cy="23" rx="13" ry="9" fill={c1} />
            <path d="M 24 31 V 40" stroke={c1} strokeWidth="2.5" strokeLinecap="round" />
            <circle cx="19" cy="21" r="1.6" fill={c2} /><circle cx="29" cy="21" r="1.6" fill={c2} /><circle cx="24" cy="26" r="1.5" fill={c2} />
          </g>
        );
      case 'moray':
        return (
          <g>
            <path d="M 12 36 C 12 24 18 16 28 16 C 34 16 37 19 37 23 C 37 27 33 28 28 28 C 23 28 22 32 22 36" fill="none" stroke={c1} strokeWidth="7" strokeLinecap="round" />
            <circle cx="31" cy="20.5" r="1.6" fill="#FFB02E" />
            <path d="M 32 24 H 37" stroke={c2} strokeWidth="1.8" strokeLinecap="round" />
          </g>
        );
      case 'whale':
        return (
          <g>
            <path d="M 9 25 C 9 16 18 13 27 15 C 33 16 37 21 37 26 C 37 31 30 34 21 34 C 13 34 9 30 9 25 Z" fill={c1} />
            <path d="M 36 25 L 43 19 L 42 29 Z" fill={c1} />
            <path d="M 11 28 C 17 32 28 32 33 28" stroke={c2} strokeWidth="3.5" strokeLinecap="round" />
            <circle cx="16" cy="23" r="1.6" fill="#17323D" />
          </g>
        );
      case 'coral':
        return (
          <g fill="none" stroke={c1} strokeWidth="3.6" strokeLinecap="round">
            <path d="M 24 38 V 16" />
            <path d="M 24 30 L 14 21 V 16" />
            <path d="M 24 27 L 34 19 V 14" />
            <circle cx="14" cy="14" r="2.2" fill={c2} stroke="none" />
            <circle cx="24" cy="13" r="2.4" fill={c2} stroke="none" />
            <circle cx="34" cy="12" r="2.2" fill={c2} stroke="none" />
          </g>
        );
      case 'frogfish':
        return (
          <g>
            <ellipse cx="25" cy="27" rx="11" ry="9" fill={c1} />
            <path d="M 18 19 Q 14 12 10 15" fill="none" stroke={c2} strokeWidth="2.2" strokeLinecap="round" />
            <circle cx="10" cy="15" r="2" fill={c2} />
            <circle cx="19" cy="25" r="1.6" fill="#17323D" />
            <circle cx="28" cy="28" r="2.4" fill={c2} opacity="0.6" />
          </g>
        );
      case 'clownfish':
      default:
        return (
          <g>
            <ellipse cx="22" cy="24" rx="11" ry="7.5" fill={c1} />
            <path d="M 32 24 L 39 18 V 30 Z" fill={c1} />
            <rect x="18" y="17" width="3.5" height="14" rx="1.5" fill={c2} />
            <rect x="25" y="18" width="3" height="12" rx="1.5" fill={c2} />
            <circle cx="15" cy="23" r="1.6" fill="#17323D" />
          </g>
        );
    }
  };

  return (
    <svg width={size} height={size} viewBox="0 0 48 48" style={{ display: 'inline-block', verticalAlign: 'middle', flexShrink: 0 }} aria-hidden="true">
      <rect x="2" y="2" width="44" height="44" rx="14" fill={c2} fillOpacity="0.45" />
      {renderCreature()}
    </svg>
  );
}
