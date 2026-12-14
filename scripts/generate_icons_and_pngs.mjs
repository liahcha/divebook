#!/usr/bin/env node
/**
 * Generates:
 * 1. Mobile PWA Install Icons (iOS apple-touch-icon 180, Android 192/512/maskable-512, favicon.svg)
 * 2. TASK 1 Bubu & Friends PNG exports (@1x/@2x/@3x: 64, 120, 240, 512 + 24dp test)
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const ROOT = '/Users/a70684/workspace/divebook';

// Locate installed sharp inside pnpm store
const pnpmDir = path.join(ROOT, 'node_modules/.pnpm');
const sharpEntry = fs.readdirSync(pnpmDir).find((d) => d.startsWith('sharp@'));
if (!sharpEntry) throw new Error('sharp not found in node_modules/.pnpm');
const sharp = require(path.join(pnpmDir, sharpEntry, 'node_modules/sharp'));

const ICONS_DIR = path.join(ROOT, 'apps/web/public/icons');
const CHAR_DIR = path.join(ROOT, 'deliverables/assets/characters');
fs.mkdirSync(ICONS_DIR, { recursive: true });

// Brand App Icon SVG (Pastel Ocean gradient + centered Bubu + subtle bubbles)
function makeAppIconSvg(maskable = false) {
  const scale = maskable ? 0.72 : 0.86;
  const tx = Math.round(256 - 60 * 4 * scale);
  const ty = Math.round(256 - 50 * 4 * scale);
  const s = (4 * scale).toFixed(3);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#EAFAF7"/>
      <stop offset="55%" stop-color="#D2F3EE"/>
      <stop offset="100%" stop-color="#9FDCF0"/>
    </linearGradient>
  </defs>
  <rect width="512" height="512" rx="${maskable ? 0 : 112}" fill="url(#bg)"/>
  <circle cx="116" cy="118" r="22" fill="#FFFFFF" opacity="0.55"/>
  <circle cx="148" cy="84" r="11" fill="#FFFFFF" opacity="0.7"/>
  <circle cx="394" cy="128" r="16" fill="#14C7AB" opacity="0.22"/>
  <circle cx="380" cy="390" r="26" fill="#FFB02E" opacity="0.2"/>
  <g transform="translate(${tx}, ${ty}) scale(${s})">
    <path d="M 88 55 C 98 44 107 40 109 47 C 110 53 103 56 99 58 C 105 61 108 67 104 72 C 99 75 93 68 88 63 Z" fill="#4A9FC4"/>
    <path d="M 22 57 C 22 39 36 31 56 32 C 76 33 93 43 94 57 C 94 69 78 78 55 78 C 33 78 22 71 22 57 Z" fill="#5FB6D9"/>
    <path d="M 48 32 C 70 33 88 41 93 53 C 82 44 65 40 44 39 Z" fill="#4A9FC4" opacity="0.45"/>
    <path d="M 25 63 C 36 73 72 74 88 64 C 80 76 36 78 25 63 Z" fill="#9FDCF0"/>
    <g fill="#FFFFFF" opacity="0.86">
      <circle cx="58" cy="39" r="2.2"/><circle cx="66" cy="43" r="2.8"/><circle cx="76" cy="47" r="2.5"/><circle cx="71" cy="54" r="2.2"/><circle cx="83" cy="54" r="2"/>
    </g>
    <path d="M 59 33 C 63 22 73 23 75 34 Z" fill="#4A9FC4"/>
    <ellipse cx="44" cy="72" rx="10" ry="4.8" transform="rotate(18 44 72)" fill="#4A9FC4"/>
    <ellipse cx="70" cy="72" rx="9" ry="4.4" transform="rotate(-14 70 72)" fill="#4A9FC4"/>
    <g opacity="0.8">
      <ellipse cx="30.5" cy="57.5" rx="4.6" ry="2.7" fill="#FF9DB1"/>
      <ellipse cx="63.5" cy="57.5" rx="4.6" ry="2.7" fill="#FF9DB1"/>
    </g>
    <circle cx="38" cy="52" r="5.4" fill="#17323D"/><circle cx="36.3" cy="50.2" r="1.9" fill="#FFFFFF"/>
    <circle cx="56" cy="52" r="5.4" fill="#17323D"/><circle cx="54.3" cy="50.2" r="1.9" fill="#FFFFFF"/>
    <path d="M 42.5 59 Q 47 63.5 51.5 59" fill="none" stroke="#17323D" stroke-width="2.3" stroke-linecap="round"/>
  </g>
</svg>`;
}

const stdSvg = makeAppIconSvg(false);
const maskSvg = makeAppIconSvg(true);

fs.writeFileSync(path.join(ICONS_DIR, 'favicon.svg'), stdSvg, 'utf8');

await sharp(Buffer.from(stdSvg)).resize(180, 180).png().toFile(path.join(ICONS_DIR, 'apple-touch-icon.png'));
await sharp(Buffer.from(stdSvg)).resize(192, 192).png().toFile(path.join(ICONS_DIR, 'icon-192.png'));
await sharp(Buffer.from(stdSvg)).resize(512, 512).png().toFile(path.join(ICONS_DIR, 'icon-512.png'));
await sharp(Buffer.from(maskSvg)).resize(512, 512).png().toFile(path.join(ICONS_DIR, 'icon-maskable-512.png'));

// TASK 1 PNG exports: Bubu stages at 64, 120, 240, 512 + 24dp legibility check
const stages = ['s1_egg', 's2_pinch', 's3_junior', 's4_adult', 's5_legend'];
const pngSizes = [24, 64, 120, 240, 512];
let exported = 0;

for (const st of stages) {
  for (const expr of ['idle', 'happy']) {
    const svgPath = path.join(CHAR_DIR, `bubu/svg/bubu_${st}_${expr}.svg`);
    const svgBuf = fs.readFileSync(svgPath);
    for (const sz of pngSizes) {
      const outDir = path.join(CHAR_DIR, `bubu/png/${sz}dp`);
      fs.mkdirSync(outDir, { recursive: true });
      await sharp(svgBuf)
        .resize(sz, Math.round((sz * 100) / 120))
        .png()
        .toFile(path.join(outDir, `bubu_${st}_${expr}.png`));
      exported++;
    }
  }
}

for (const fr of ['mochi', 'tobi', 'bori', 'pico', 'sumi']) {
  const svgPath = path.join(CHAR_DIR, `friends/${fr}/${fr}_idle.svg`);
  const svgBuf = fs.readFileSync(svgPath);
  const outDir = path.join(CHAR_DIR, 'friends/png/120dp');
  fs.mkdirSync(outDir, { recursive: true });
  await sharp(svgBuf).resize(120, 100).png().toFile(path.join(outDir, `${fr}_idle.png`));
  exported++;
}

console.log(`Generated 5 PWA icons in apps/web/public/icons/ + ${exported} TASK 1 character PNGs.`);
