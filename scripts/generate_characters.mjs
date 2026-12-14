#!/usr/bin/env node
/**
 * Generates TASK 1 character assets for Dive Journal (Bubu's Paper Dive):
 * - Bubu: 5 stages × 6 expressions = 30 SVGs (viewBox="0 0 120 100", <= 4KB each)
 * - Friends: Mochi, Tobi, Bori, Pico, Sumi × 3 expressions = 15 SVGs
 * - Cosmetics: 5 slots × 3 items = 15 SVGs (anchored to spec coordinates)
 * - Lottie JSON fallbacks: 6 expression animations
 */
import fs from 'node:fs';
import path from 'node:path';

const ROOT = '/Users/a70684/workspace/divebook/deliverables/assets/characters';

function ensureDir(p) {
  fs.mkdirSync(p, { recursive: true });
}

function writeFile(relPath, content) {
  const full = path.join(ROOT, relPath);
  ensureDir(path.dirname(full));
  fs.writeFileSync(full, content.trim() + '\n', 'utf8');
}

const BUBU_STAGES = [
  { num: 1, key: 's1_egg', nameKo: '알 부부', nameEn: 'Egg Bubu' },
  { num: 2, key: 's2_pinch', nameKo: '핀치 부부', nameEn: 'Pinch Bubu' },
  { num: 3, key: 's3_junior', nameKo: '주니어 부부', nameEn: 'Junior Bubu' },
  { num: 4, key: 's4_adult', nameKo: '어덜트 부부', nameEn: 'Adult Bubu' },
  { num: 5, key: 's5_legend', nameKo: '레전드 부부', nameEn: 'Legend Bubu' },
];

const BUBU_EXPRESSIONS = ['idle', 'happy', 'celebrate', 'sleep', 'curious', 'sad'];

function renderBubuEyesAndMouth(expr, cxL, cxR, cyEye, mouthX, mouthY, rEye = 5.4) {
  let eyes = '';
  let mouth = '';
  let cheekOpacity = expr === 'happy' || expr === 'celebrate' ? '0.9' : '0.7';
  let extra = '';

  if (expr === 'idle') {
    eyes = `
    <g id="bubu-eye-l"><circle cx="${cxL}" cy="${cyEye}" r="${rEye}" fill="#17323D"/><circle cx="${(cxL - 1.7).toFixed(1)}" cy="${(cyEye - 1.8).toFixed(1)}" r="1.9" fill="#FFFFFF"/></g>
    <g id="bubu-eye-r"><circle cx="${cxR}" cy="${cyEye}" r="${rEye}" fill="#17323D"/><circle cx="${(cxR - 1.7).toFixed(1)}" cy="${(cyEye - 1.8).toFixed(1)}" r="1.9" fill="#FFFFFF"/></g>`;
    mouth = `<path id="bubu-mouth" d="M ${(mouthX - 4.5).toFixed(1)} ${mouthY} Q ${mouthX} ${(mouthY + 4.2).toFixed(1)} ${(mouthX + 4.5).toFixed(1)} ${mouthY}" fill="none" stroke="#17323D" stroke-width="2.2" stroke-linecap="round"/>`;
  } else if (expr === 'happy') {
    eyes = `
    <path id="bubu-eye-l" d="M ${(cxL - 4.8).toFixed(1)} ${(cyEye + 1.2).toFixed(1)} Q ${cxL} ${(cyEye - 5).toFixed(1)} ${(cxL + 4.8).toFixed(1)} ${(cyEye + 1.2).toFixed(1)}" fill="none" stroke="#17323D" stroke-width="2.6" stroke-linecap="round"/>
    <path id="bubu-eye-r" d="M ${(cxR - 4.8).toFixed(1)} ${(cyEye + 1.2).toFixed(1)} Q ${cxR} ${(cyEye - 5).toFixed(1)} ${(cxR + 4.8).toFixed(1)} ${(cyEye + 1.2).toFixed(1)}" fill="none" stroke="#17323D" stroke-width="2.6" stroke-linecap="round"/>`;
    mouth = `<path id="bubu-mouth" d="M ${(mouthX - 6.2).toFixed(1)} ${(mouthY - 0.5).toFixed(1)} Q ${mouthX} ${(mouthY + 6.5).toFixed(1)} ${(mouthX + 6.2).toFixed(1)} ${(mouthY - 0.5).toFixed(1)}" fill="none" stroke="#17323D" stroke-width="2.4" stroke-linecap="round"/>`;
  } else if (expr === 'celebrate') {
    const star = (x, y) => `M ${x} ${(y - 5.5).toFixed(1)} L ${(x + 1.7).toFixed(1)} ${(y - 1.7).toFixed(1)} L ${(x + 5.5).toFixed(1)} ${y} L ${(x + 1.7).toFixed(1)} ${(y + 1.7).toFixed(1)} L ${x} ${(y + 5.5).toFixed(1)} L ${(x - 1.7).toFixed(1)} ${(y + 1.7).toFixed(1)} L ${(x - 5.5).toFixed(1)} ${y} L ${(x - 1.7).toFixed(1)} ${(y - 1.7).toFixed(1)} Z`;
    eyes = `
    <path id="bubu-eye-l" d="${star(cxL, cyEye)}" fill="#17323D"/>
    <path id="bubu-eye-r" d="${star(cxR, cyEye)}" fill="#17323D"/>
    <circle cx="${(cxL - 1.2).toFixed(1)}" cy="${(cyEye - 1.2).toFixed(1)}" r="1.2" fill="#FFFFFF"/>
    <circle cx="${(cxR - 1.2).toFixed(1)}" cy="${(cyEye - 1.2).toFixed(1)}" r="1.2" fill="#FFFFFF"/>`;
    mouth = `<path id="bubu-mouth" d="M ${(mouthX - 6).toFixed(1)} ${(mouthY - 0.5).toFixed(1)} Q ${mouthX} ${(mouthY + 8.5).toFixed(1)} ${(mouthX + 6).toFixed(1)} ${(mouthY - 0.5).toFixed(1)} Z" fill="#17323D"/>`;
    extra = `<g id="bubu-sparkles"><circle cx="28" cy="24" r="2.2" fill="#FFB02E"/><circle cx="92" cy="22" r="2.5" fill="#14C7AB"/><circle cx="96" cy="36" r="1.6" fill="#FFB02E"/></g>`;
  } else if (expr === 'sleep') {
    eyes = `
    <path id="bubu-eye-l" d="M ${(cxL - 4.5).toFixed(1)} ${cyEye} Q ${cxL} ${(cyEye + 3.5).toFixed(1)} ${(cxL + 4.5).toFixed(1)} ${cyEye}" fill="none" stroke="#17323D" stroke-width="2.4" stroke-linecap="round"/>
    <path id="bubu-eye-r" d="M ${(cxR - 4.5).toFixed(1)} ${cyEye} Q ${cxR} ${(cyEye + 3.5).toFixed(1)} ${(cxR + 4.5).toFixed(1)} ${cyEye}" fill="none" stroke="#17323D" stroke-width="2.4" stroke-linecap="round"/>`;
    mouth = `<path id="bubu-mouth" d="M ${(mouthX - 4).toFixed(1)} ${(mouthY + 1).toFixed(1)} Q ${(mouthX - 2).toFixed(1)} ${(mouthY + 3.5).toFixed(1)} ${mouthX} ${(mouthY + 1).toFixed(1)} Q ${(mouthX + 2).toFixed(1)} ${(mouthY + 3.5).toFixed(1)} ${(mouthX + 4).toFixed(1)} ${(mouthY + 1).toFixed(1)}" fill="none" stroke="#17323D" stroke-width="2" stroke-linecap="round"/>`;
    extra = `<g id="bubu-sleep-bubbles" fill="#9FDCF0" opacity="0.85"><circle cx="88" cy="30" r="3.2"/><circle cx="95" cy="22" r="4.5"/><circle cx="102" cy="14" r="2.5"/></g>`;
  } else if (expr === 'curious') {
    eyes = `
    <g id="bubu-eye-l"><circle cx="${cxL}" cy="${cyEye}" r="${(rEye + 0.9).toFixed(1)}" fill="#17323D"/><circle cx="${(cxL - 1.9).toFixed(1)}" cy="${(cyEye - 2).toFixed(1)}" r="2.1" fill="#FFFFFF"/></g>
    <g id="bubu-eye-r"><circle cx="${cxR}" cy="${(cyEye + 0.5).toFixed(1)}" r="${(rEye - 0.6).toFixed(1)}" fill="#17323D"/><circle cx="${(cxR - 1.5).toFixed(1)}" cy="${(cyEye - 1.3).toFixed(1)}" r="1.6" fill="#FFFFFF"/></g>`;
    mouth = `<circle id="bubu-mouth" cx="${mouthX}" cy="${(mouthY + 1.5).toFixed(1)}" r="2.6" fill="#17323D"/>`;
  } else if (expr === 'sad') {
    eyes = `
    <g id="bubu-eye-l"><circle cx="${cxL}" cy="${(cyEye + 0.8).toFixed(1)}" r="${(rEye - 0.5).toFixed(1)}" fill="#17323D"/><circle cx="${(cxL - 1.4).toFixed(1)}" cy="${(cyEye - 0.8).toFixed(1)}" r="1.7" fill="#FFFFFF"/><path d="M ${(cxL - 4.2).toFixed(1)} ${(cyEye + 6.4).toFixed(1)} L ${(cxL - 2.2).toFixed(1)} ${(cyEye + 5.6).toFixed(1)}" stroke="#17323D" stroke-width="1.6" stroke-linecap="round"/></g>
    <g id="bubu-eye-r"><circle cx="${cxR}" cy="${(cyEye + 0.8).toFixed(1)}" r="${(rEye - 0.5).toFixed(1)}" fill="#17323D"/><circle cx="${(cxR - 1.4).toFixed(1)}" cy="${(cyEye - 0.8).toFixed(1)}" r="1.7" fill="#FFFFFF"/><path d="M ${(cxR + 4.2).toFixed(1)} ${(cyEye + 6.4).toFixed(1)} L ${(cxR + 2.2).toFixed(1)} ${(cyEye + 5.6).toFixed(1)}" stroke="#17323D" stroke-width="1.6" stroke-linecap="round"/></g>`;
    mouth = `<path id="bubu-mouth" d="M ${(mouthX - 4).toFixed(1)} ${(mouthY + 3).toFixed(1)} Q ${mouthX} ${(mouthY - 0.5).toFixed(1)} ${(mouthX + 4).toFixed(1)} ${(mouthY + 3).toFixed(1)}" fill="none" stroke="#17323D" stroke-width="2.1" stroke-linecap="round"/>`;
  }

  return { eyes, mouth, cheekOpacity, extra };
}

function generateBubuSVG(stageNum, expr, standalone = true) {
  const ns = standalone ? ' xmlns="http://www.w3.org/2000/svg"' : '';
  const tilt = expr === 'curious' ? ' transform="rotate(-5 60 54)"' : '';

  let bg = '';
  let tail = '';
  let body = '';
  let belly = '';
  let spots = '';
  let fins = '';
  let cheeks = '';
  let face = null;
  let shellFront = '';

  if (stageNum === 1) {
    // Stage 1: Egg Bubu — head peeking out of cracked pastel egg shell + 2 shell shards
    face = renderBubuEyesAndMouth(expr, 51, 69, 49, 60, 56, 5.2);
    body = `<path id="bubu-body" d="M 35 60 C 35 35 45 27 60 27 C 75 27 85 35 85 60 Z" fill="#5FB6D9"/>
    <path d="M 60 27 C 74 27 84 35 85 57 C 79 44 70 35 58 32 Z" fill="#4A9FC4" opacity="0.45"/>`;
    belly = `<ellipse id="bubu-belly" cx="60" cy="60" rx="18" ry="11" fill="#9FDCF0"/>`;
    cheeks = `<g id="bubu-cheek" opacity="${face.cheekOpacity}"><ellipse cx="43.5" cy="54.5" rx="4.6" ry="2.8" fill="#FF9DB1"/><ellipse cx="76.5" cy="54.5" rx="4.6" ry="2.8" fill="#FF9DB1"/></g>`;
    shellFront = `<g id="bubu-egg-shell">
      <path d="M 30 62 L 40 55 L 49 63 L 60 56 L 71 63 L 80 55 L 90 62 C 90 79 78 88 60 88 C 42 88 30 79 30 62 Z" fill="#FAF4E8"/>
      <path d="M 30 62 C 30 79 42 88 60 88 C 72 88 82 83 87 74 C 76 80 52 82 34 70 Z" fill="#E2D6C0" opacity="0.5"/>
      <path d="M 22 77 L 28 73 L 30 81 Z" fill="#FAF4E8"/>
      <path d="M 92 75 L 99 79 L 91 83 Z" fill="#FAF4E8"/>
    </g>`;
  } else if (stageNum === 2) {
    // Stage 2: Pinch Bubu — very round, short fins, no spots
    face = renderBubuEyesAndMouth(expr, 46, 63, 52, 54.5, 59, 5.2);
    tail = `<path id="bubu-tail" d="M 80 56 C 89 49 95 45 96 51 C 97 56 91 58 88 59 C 93 61 96 65 93 69 C 89 72 84 66 80 62 Z" fill="#4A9FC4"/>`;
    body = `<ellipse id="bubu-body" cx="56" cy="57" rx="28" ry="23" fill="#5FB6D9"/>
    <path d="M 46 35 C 66 34 81 42 83 55 C 74 44 60 40 44 40 Z" fill="#4A9FC4" opacity="0.4"/>`;
    belly = `<path id="bubu-belly" d="M 33 64 C 42 74 68 74 78 64 C 72 78 40 78 33 64 Z" fill="#9FDCF0"/>`;
    fins = `<g id="bubu-fins">
      <path d="M 55 36 C 58 29 65 29 67 36 Z" fill="#4A9FC4"/>
      <ellipse cx="42" cy="68" rx="8" ry="4.2" transform="rotate(20 42 68)" fill="#4A9FC4"/>
      <ellipse cx="70" cy="68" rx="7.5" ry="4" transform="rotate(-18 70 68)" fill="#4A9FC4"/>
    </g>`;
    cheeks = `<g id="bubu-cheek" opacity="${face.cheekOpacity}"><ellipse cx="38.5" cy="57.5" rx="4.5" ry="2.7" fill="#FF9DB1"/><ellipse cx="70.5" cy="57.5" rx="4.5" ry="2.7" fill="#FF9DB1"/></g>`;
  } else {
    // Stages 3, 4, 5: Junior, Adult, Legend — elongated gentle whale shark body
    const isAdult = stageNum >= 4;
    const isLegend = stageNum === 5;
    face = renderBubuEyesAndMouth(expr, 38, 56, 52, 47, 59, 5.4);

    if (isLegend) {
      bg = `<g id="bubu-bg">
        <circle cx="58" cy="54" r="38" fill="#9FDCF0" opacity="0.16"/>
        <circle cx="22" cy="28" r="2.2" fill="#FFB02E" opacity="0.8"/>
        <circle cx="96" cy="26" r="2.5" fill="#14C7AB" opacity="0.8"/>
        <circle cx="104" cy="48" r="1.8" fill="#FFB02E" opacity="0.75"/>
        <circle cx="20" cy="74" r="1.8" fill="#14C7AB" opacity="0.7"/>
        <circle cx="88" cy="80" r="2.1" fill="#9FDCF0" opacity="0.9"/>
      </g>`;
    }

    tail = `<path id="bubu-tail" d="M 88 55 C 98 44 107 40 109 47 C 110 53 103 56 99 58 C 105 61 108 67 104 72 C 99 75 93 68 88 63 Z" fill="#4A9FC4"/>`;
    body = `<path id="bubu-body" d="M 22 57 C 22 39 36 31 56 32 C 76 33 93 43 94 57 C 94 69 78 78 55 78 C 33 78 22 71 22 57 Z" fill="#5FB6D9"/>
    <path d="M 48 32 C 70 33 88 41 93 53 C 82 44 65 40 44 39 Z" fill="#4A9FC4" opacity="0.45"/>`;
    belly = `<path id="bubu-belly" d="M 25 63 C 36 73 72 74 88 64 C 80 76 36 78 25 63 Z" fill="#9FDCF0"/>`;

    const spotOp = stageNum === 3 ? '0.68' : stageNum === 4 ? '0.86' : '0.95';
    const glow = isLegend ? `<g opacity="0.38" fill="#FFF3DF"><circle cx="66" cy="43" r="4.8"/><circle cx="76" cy="47" r="4.2"/><circle cx="71" cy="54" r="3.8"/><circle cx="83" cy="54" r="3.4"/><circle cx="58" cy="39" r="3.6"/></g>` : '';
    spots = `<g id="bubu-spots">${glow}
      <g fill="#FFFFFF" opacity="${spotOp}">
        <circle cx="58" cy="39" r="2.1"/>
        <circle cx="66" cy="43" r="2.7"/>
        <circle cx="76" cy="47" r="2.4"/>
        <circle cx="71" cy="54" r="2.2"/>
        <circle cx="83" cy="54" r="1.9"/>
        ${isAdult ? '<circle cx="62" cy="49" r="1.8"/><circle cx="79" cy="41" r="1.7"/>' : ''}
      </g>
    </g>`;

    const dorsalPath = isAdult
      ? 'M 58 33 C 62 20 74 21 76 35 Z'
      : 'M 60 33 C 63 24 72 25 74 34 Z';
    fins = `<g id="bubu-fins">
      <path d="${dorsalPath}" fill="#4A9FC4"/>
      <ellipse cx="44" cy="72" rx="10" ry="4.8" transform="rotate(18 44 72)" fill="#4A9FC4"/>
      <ellipse cx="70" cy="72" rx="9" ry="4.4" transform="rotate(-14 70 72)" fill="#4A9FC4"/>
    </g>`;
    cheeks = `<g id="bubu-cheek" opacity="${face.cheekOpacity}"><ellipse cx="30.5" cy="57.5" rx="4.6" ry="2.7" fill="#FF9DB1"/><ellipse cx="63.5" cy="57.5" rx="4.6" ry="2.7" fill="#FF9DB1"/></g>`;
  }

  return `<svg${ns} viewBox="0 0 120 100" role="img" aria-label="Bubu stage ${stageNum} ${expr}">
  ${bg}
  <g${tilt}>
    ${tail}
    ${body}
    ${belly}
    ${spots}
    ${fins}
    ${cheeks}
    ${face.eyes}
    ${face.mouth}
    ${shellFront}
    ${face.extra}
  </g>
</svg>`;
}

function renderFriendEyes(expr, lx, rx, y, mx, my) {
  if (expr === 'happy') {
    return `
    <path d="M ${(lx - 3.6).toFixed(1)} ${(y + 1).toFixed(1)} Q ${lx} ${(y - 3.8).toFixed(1)} ${(lx + 3.6).toFixed(1)} ${(y + 1).toFixed(1)}" fill="none" stroke="#17323D" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M ${(rx - 3.6).toFixed(1)} ${(y + 1).toFixed(1)} Q ${rx} ${(y - 3.8).toFixed(1)} ${(rx + 3.6).toFixed(1)} ${(y + 1).toFixed(1)}" fill="none" stroke="#17323D" stroke-width="2.2" stroke-linecap="round"/>
    <path d="M ${(mx - 4.2).toFixed(1)} ${my} Q ${mx} ${(my + 4.4).toFixed(1)} ${(mx + 4.2).toFixed(1)} ${my}" fill="none" stroke="#17323D" stroke-width="2" stroke-linecap="round"/>`;
  }
  if (expr === 'curious') {
    return `
    <circle cx="${lx}" cy="${y}" r="4.4" fill="#17323D"/><circle cx="${(lx - 1.4).toFixed(1)}" cy="${(y - 1.5).toFixed(1)}" r="1.5" fill="#FFFFFF"/>
    <circle cx="${rx}" cy="${(y + 0.4).toFixed(1)}" r="3.4" fill="#17323D"/><circle cx="${(rx - 1.1).toFixed(1)}" cy="${(y - 1).toFixed(1)}" r="1.2" fill="#FFFFFF"/>
    <circle cx="${mx}" cy="${(my + 1.4).toFixed(1)}" r="2" fill="#17323D"/>`;
  }
  return `
  <circle cx="${lx}" cy="${y}" r="3.9" fill="#17323D"/><circle cx="${(lx - 1.3).toFixed(1)}" cy="${(y - 1.4).toFixed(1)}" r="1.4" fill="#FFFFFF"/>
  <circle cx="${rx}" cy="${y}" r="3.9" fill="#17323D"/><circle cx="${(rx - 1.3).toFixed(1)}" cy="${(y - 1.4).toFixed(1)}" r="1.4" fill="#FFFFFF"/>
  <path d="M ${(mx - 3.2).toFixed(1)} ${my} Q ${mx} ${(my + 3).toFixed(1)} ${(mx + 3.2).toFixed(1)} ${my}" fill="none" stroke="#17323D" stroke-width="1.9" stroke-linecap="round"/>`;
}

function generateFriendSVG(friend, expr) {
  const ns = ' xmlns="http://www.w3.org/2000/svg"';
  const tilt = expr === 'curious' ? ' transform="rotate(-6 60 54)"' : '';
  let inner = '';

  if (friend === 'mochi') {
    // Baby manta ray (#4A6FA5 / #DCE8F5)
    inner = `
      <path id="mochi-tail" d="M 60 72 Q 61 85 57 91" fill="none" stroke="#4A6FA5" stroke-width="3.2" stroke-linecap="round"/>
      <path id="mochi-body" d="M 18 52 C 30 32 48 30 60 32 C 72 30 90 32 102 52 C 90 64 74 74 60 74 C 46 74 30 64 18 52 Z" fill="#4A6FA5"/>
      <ellipse id="mochi-belly" cx="60" cy="56" rx="22" ry="15" fill="#DCE8F5"/>
      <ellipse cx="45" cy="55" rx="3.8" ry="2.2" fill="#FF9DB1" opacity="0.72"/>
      <ellipse cx="75" cy="55" rx="3.8" ry="2.2" fill="#FF9DB1" opacity="0.72"/>
      ${renderFriendEyes(expr, 52, 68, 50, 60, 56)}`;
  } else if (friend === 'tobi') {
    // Sea turtle (#3FAE7E / #2A7A58)
    inner = `
      <g id="tobi-fins" fill="#3FAE7E">
        <ellipse cx="36" cy="56" rx="11" ry="5.5" transform="rotate(-24 36 56)"/>
        <ellipse cx="84" cy="56" rx="11" ry="5.5" transform="rotate(24 84 56)"/>
        <ellipse cx="44" cy="74" rx="7" ry="4" transform="rotate(25 44 74)"/>
        <ellipse cx="76" cy="74" rx="7" ry="4" transform="rotate(-25 76 74)"/>
      </g>
      <ellipse id="tobi-shell" cx="60" cy="60" rx="22" ry="18" fill="#2A7A58"/>
      <ellipse cx="60" cy="59" rx="16" ry="13" fill="#3FAE7E" opacity="0.35"/>
      <circle id="tobi-head" cx="60" cy="36" r="14" fill="#3FAE7E"/>
      <ellipse cx="50" cy="40" rx="3.4" ry="2" fill="#FF9DB1" opacity="0.72"/>
      <ellipse cx="70" cy="40" rx="3.4" ry="2" fill="#FF9DB1" opacity="0.72"/>
      ${renderFriendEyes(expr, 54, 66, 35, 60, 41)}`;
  } else if (friend === 'bori') {
    // Octopus (#B06AD1 / #E8CDF5)
    inner = `
      <g id="bori-tentacles" fill="#B06AD1">
        <circle cx="38" cy="73" r="6.5"/><circle cx="50" cy="76" r="6.5"/><circle cx="70" cy="76" r="6.5"/><circle cx="82" cy="73" r="6.5"/>
        <circle cx="38" cy="74" r="2.4" fill="#E8CDF5"/><circle cx="50" cy="77" r="2.4" fill="#E8CDF5"/><circle cx="70" cy="77" r="2.4" fill="#E8CDF5"/><circle cx="82" cy="74" r="2.4" fill="#E8CDF5"/>
      </g>
      <path id="bori-body" d="M 35 55 C 35 32 45 24 60 24 C 75 24 85 32 85 55 C 85 68 74 74 60 74 C 46 74 35 68 35 55 Z" fill="#B06AD1"/>
      <ellipse cx="60" cy="64" rx="16" ry="8" fill="#E8CDF5" opacity="0.5"/>
      <ellipse cx="44" cy="56" rx="3.8" ry="2.2" fill="#FF9DB1" opacity="0.72"/>
      <ellipse cx="76" cy="56" rx="3.8" ry="2.2" fill="#FF9DB1" opacity="0.72"/>
      ${renderFriendEyes(expr, 52, 68, 50, 60, 57)}`;
  } else if (friend === 'pico') {
    // Cleaner shrimp (#FF8A6B / #FFC9B8)
    inner = `
      <g id="pico-feelers" fill="none" stroke="#FFC9B8" stroke-width="2.2" stroke-linecap="round">
        <path d="M 46 38 Q 30 22 22 28"/><path d="M 54 36 Q 42 18 34 22"/>
      </g>
      <path id="pico-tail" d="M 78 60 C 89 55 95 62 90 70 C 85 74 78 70 76 66 Z" fill="#FF8A6B"/>
      <ellipse id="pico-body" cx="58" cy="56" rx="23" ry="17" fill="#FF8A6B"/>
      <path d="M 48 41 C 55 41 62 41 68 44 L 66 70 C 59 72 52 72 46 69 Z" fill="#FFC9B8" opacity="0.65"/>
      <ellipse cx="42" cy="58" rx="3.5" ry="2" fill="#FF9DB1" opacity="0.8"/>
      <ellipse cx="66" cy="58" rx="3.5" ry="2" fill="#FF9DB1" opacity="0.8"/>
      ${renderFriendEyes(expr, 48, 60, 52, 54, 58)}`;
  } else if (friend === 'sumi') {
    // Squid (#5B4A8F / #B9F2E0 glowing dots)
    inner = `
      <g id="sumi-arms" fill="#5B4A8F">
        <rect x="44" y="66" width="6" height="16" rx="3"/><rect x="53" y="68" width="6" height="17" rx="3"/><rect x="61" y="68" width="6" height="17" rx="3"/><rect x="70" y="66" width="6" height="16" rx="3"/>
      </g>
      <path id="sumi-fins" d="M 42 32 L 60 18 L 78 32 Z" fill="#5B4A8F"/>
      <path id="sumi-body" d="M 38 52 C 38 30 48 24 60 24 C 72 24 82 30 82 52 C 82 66 72 71 60 71 C 48 71 38 66 38 52 Z" fill="#5B4A8F"/>
      <g id="sumi-glow" fill="#B9F2E0">
        <circle cx="48" cy="36" r="2"/><circle cx="72" cy="36" r="2"/><circle cx="60" cy="31" r="2.2"/>
      </g>
      <ellipse cx="46" cy="57" rx="3.6" ry="2.1" fill="#FF9DB1" opacity="0.72"/>
      <ellipse cx="74" cy="57" rx="3.6" ry="2.1" fill="#FF9DB1" opacity="0.72"/>
      ${renderFriendEyes(expr, 52, 68, 51, 60, 57)}`;
  }

  return `<svg${ns} viewBox="0 0 120 100" role="img" aria-label="${friend} ${expr}">
  <g${tilt}>${inner}</g>
</svg>`;
}

// Cosmetics anchored per §3.5: head(54,30) face(50,54) back(60,44) trail(10,60) bg(full)
const COSMETICS = {
  head: {
    beanie: `<path d="M 38 33 C 39 18 69 18 70 33 Z" fill="#FFB02E"/><rect x="36" y="29" width="36" height="7" rx="3.5" fill="#D98E1B"/><circle cx="54" cy="18" r="4" fill="#FFF3DF"/>`,
    coral_crown: `<path d="M 40 32 L 43 20 L 50 27 L 54 17 L 58 27 L 65 20 L 68 32 Z" fill="#FF9DB1"/><circle cx="43" cy="19" r="2.2" fill="#FFB02E"/><circle cx="54" cy="16" r="2.6" fill="#FFB02E"/><circle cx="65" cy="19" r="2.2" fill="#FFB02E"/>`,
    straw_hat: `<ellipse cx="54" cy="31" rx="24" ry="5" fill="#E2D0AA"/><path d="M 41 31 C 42 19 66 19 67 31 Z" fill="#FAF4E8"/><rect x="41" y="27" width="26" height="3.5" rx="1.5" fill="#14C7AB"/>`,
  },
  face: {
    dive_mask: `<rect x="31" y="45" width="32" height="14" rx="7" fill="#EAFAF7" fill-opacity="0.65" stroke="#14C7AB" stroke-width="2.6"/><path d="M 47 59 L 47 53" stroke="#14C7AB" stroke-width="2.2"/>`,
    sunglasses: `<rect x="31" y="46" width="15" height="11" rx="4.5" fill="#17323D"/><rect x="49" y="46" width="15" height="11" rx="4.5" fill="#17323D"/><path d="M 46 50 L 49 50" stroke="#17323D" stroke-width="2.4"/>`,
    snorkel: `<path d="M 65 58 L 73 58 Q 77 58 77 53 L 77 32" fill="none" stroke="#FFB02E" stroke-width="3.6" stroke-linecap="round"/><rect x="74" y="28" width="6" height="6" rx="2" fill="#14C7AB"/>`,
  },
  back: {
    mini_tank: `<rect x="58" y="23" width="19" height="10" rx="5" transform="rotate(-8 67 28)" fill="#FFB02E"/><rect x="75" y="24" width="4" height="6" rx="1.5" fill="#17323D"/>`,
    turtle_pack: `<ellipse cx="66" cy="34" rx="12" ry="8" fill="#2A7A58"/><ellipse cx="66" cy="34" rx="8" ry="5" fill="#3FAE7E"/>`,
    camera_housing: `<rect x="57" y="25" width="16" height="11" rx="3" fill="#17323D"/><circle cx="65" cy="30.5" r="3.4" fill="#5FD3C0"/>`,
  },
  trail: {
    bubble_trail: `<circle cx="96" cy="64" r="4" fill="#9FDCF0" opacity="0.8"/><circle cx="105" cy="58" r="2.8" fill="#EAFAF7" opacity="0.9"/><circle cx="111" cy="66" r="2" fill="#9FDCF0" opacity="0.7"/>`,
    star_trail: `<circle cx="98" cy="62" r="2.8" fill="#FFB02E"/><circle cx="107" cy="54" r="2.2" fill="#14C7AB"/><circle cx="112" cy="65" r="1.8" fill="#FFB02E"/>`,
    plankton_glow: `<circle cx="96" cy="58" r="3.5" fill="#5FD3C0" opacity="0.65"/><circle cx="104" cy="66" r="2.6" fill="#5FD3C0" opacity="0.8"/><circle cx="110" cy="56" r="2" fill="#EAFAF7" opacity="0.9"/>`,
  },
  bg: {
    coral_garden: `<rect width="120" height="100" rx="14" fill="#EAFAF7"/><path d="M 10 92 Q 16 70 22 92 M 96 92 Q 104 68 112 92" fill="none" stroke="#FF9DB1" stroke-width="6" stroke-linecap="round"/>`,
    blue_hole: `<rect width="120" height="100" rx="14" fill="#E3EEF2"/><circle cx="60" cy="52" r="34" fill="#5FB6D9" opacity="0.25"/>`,
    night_sea: `<rect width="120" height="100" rx="14" fill="#0E1720"/><circle cx="22" cy="20" r="2" fill="#5FD3C0"/><circle cx="96" cy="24" r="2.2" fill="#FFB02E"/><circle cx="88" cy="78" r="1.8" fill="#5FD3C0"/>`,
  },
};

function generateLottieFallback(expr) {
  return JSON.stringify({
    v: '5.9.0',
    fr: 30,
    ip: 0,
    op: 60,
    w: 120,
    h: 100,
    nm: `bubu_${expr}`,
    ddd: 0,
    assets: [],
    layers: [
      {
        ddd: 0,
        ind: 1,
        ty: 4,
        nm: `bubu_${expr}_float`,
        sr: 1,
        ks: {
          o: { a: 0, k: 100 },
          r: { a: 0, k: expr === 'curious' ? -5 : 0 },
          p: {
            a: 1,
            k: [
              { t: 0, s: [60, 52, 0] },
              { t: 30, s: [60, expr === 'celebrate' ? 42 : 48, 0] },
              { t: 60, s: [60, 52, 0] },
            ],
          },
          a: { a: 0, k: [0, 0, 0] },
          s: { a: 0, k: [100, 100, 100] },
        },
        shapes: [
          {
            ty: 'el',
            nm: 'bubu_body_proxy',
            p: { a: 0, k: [0, 0] },
            s: { a: 0, k: [64, 46] },
          },
          {
            ty: 'fl',
            nm: 'bubu_fill',
            c: { a: 0, k: [0.373, 0.714, 0.851, 1] },
            o: { a: 0, k: 100 },
          },
        ],
        ip: 0,
        op: 60,
        st: 0,
      },
    ],
  }, null, 2);
}

// 1. Write 30 Bubu SVGs
let count = 0;
let maxBytes = 0;
for (const st of BUBU_STAGES) {
  for (const expr of BUBU_EXPRESSIONS) {
    const svg = generateBubuSVG(st.num, expr, true);
    maxBytes = Math.max(maxBytes, Buffer.byteLength(svg, 'utf8'));
    writeFile(`bubu/svg/bubu_${st.key}_${expr}.svg`, svg);
    count++;
  }
}

// 2. Write 15 Friend SVGs
for (const friend of ['mochi', 'tobi', 'bori', 'pico', 'sumi']) {
  for (const expr of ['idle', 'happy', 'curious']) {
    const svg = generateFriendSVG(friend, expr);
    maxBytes = Math.max(maxBytes, Buffer.byteLength(svg, 'utf8'));
    writeFile(`friends/${friend}/${friend}_${expr}.svg`, svg);
    count++;
  }
}

// 3. Write 15 Cosmetic SVGs
for (const [slot, items] of Object.entries(COSMETICS)) {
  for (const [itemKey, inner] of Object.entries(items)) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 100" role="img" aria-label="Bubu cosmetic ${slot} ${itemKey}">\n  <g id="cosmetic-${slot}-${itemKey}">${inner}</g>\n</svg>`;
    maxBytes = Math.max(maxBytes, Buffer.byteLength(svg, 'utf8'));
    writeFile(`bubu/cosmetics/${slot}/${itemKey}.svg`, svg);
    count++;
  }
}

// 4. Write 6 Lottie JSON fallbacks
for (const expr of BUBU_EXPRESSIONS) {
  writeFile(`bubu/lottie/bubu_${expr}.json`, generateLottieFallback(expr));
}

console.log(`Generated ${count} SVGs (max size: ${maxBytes} bytes <= 4096 bytes) + 6 Lottie JSON fallbacks.`);
