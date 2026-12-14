#!/usr/bin/env node
/**
 * Automated Quality Guard & DoD Verification Script (§14.1, §14.2, §15, §16)
 */
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const ROOT = '/Users/a70684/workspace/divebook';
const PROTO_PATH = path.join(ROOT, 'deliverables/prototype.html');
const CHAR_DIR = path.join(ROOT, 'deliverables/assets/characters');

let failures = 0;
function check(name, pass, detail = '') {
  const icon = pass ? 'PASS' : 'FAIL';
  console.log(`[${icon}] ${name}${detail ? ' — ' + detail : ''}`);
  if (!pass) failures++;
}

const html = fs.readFileSync(PROTO_PATH, 'utf8');
const sizeBytes = Buffer.byteLength(html, 'utf8');

// 1. Technical constraints
check('Single file size <= 400KB', sizeBytes <= 400 * 1024, `${(sizeBytes / 1024).toFixed(1)} KB`);
check('Zero http:// references in prototype.html', !/http:\/\//i.test(html));
check('Zero https:// references in prototype.html', !/https:\/\//i.test(html));
check('Zero cdn references in prototype.html', !/\bcdn\b/i.test(html));
check('Zero <img src references in prototype.html', !/<img\s+src/i.test(html));
check('prefers-reduced-motion media query present', html.includes('prefers-reduced-motion: reduce'));

// 2. Forbidden metrics grep guard (§12.3, §14.2)
const forbidden = ['max_depth', 'total_bottom_time_rank', 'consecutive_dive_days', 'dives_per_week_rank'];
for (const f of forbidden) {
  check(`Zero occurrences of forbidden metric "${f}"`, !html.includes(f));
}

// 3. All 22 screens present
const requiredRoutes = [
  'S01','S02','S03',
  'S10','S11','S12','S13','S14',
  'S20','S21','S22','S23','S24',
  'S30','S31','S32',
  'S40','S41','S42','S43','S44',
  'S50','S51','S52','S53',
  'S60','S61'
];
const missingRoutes = requiredRoutes.filter(r => !html.includes(`function render${r}(`));
check('All §7.3 screen render functions implemented', missingRoutes.length === 0, `${requiredRoutes.length - missingRoutes.length}/${requiredRoutes.length}`);

// 4. All 6 stamp error codes present
const stampCodes = ['DJ-STAMP-409','DJ-STAMP-410','DJ-STAMP-403','DJ-STAMP-429','DJ-STAMP-412','DJ-STAMP-451'];
const missingCodes = stampCodes.filter(c => !html.includes(c));
check('All 6 stamp rejection codes implemented', missingCodes.length === 0);

// 5. All 9 mandatory §15 legal & safety guard strings present
const guards = [
  '공식 다이브 로그·감압 계산·의료 조언을 대체하지 않습니다',
  '현지 규정·보호구역 규칙을 반드시 확인하세요',
  'Copernicus Marine',
  '평점·리뷰 ⓒ Google',
  '에이전시 공식 인증기관이 아닙니다',
  '깊이와 다이브 횟수는 점수에 반영되지 않습니다',
  '버디 없는 세션은 기록만 되고 랭킹·뱃지에 반영되지 않습니다',
  '보호종·위험종 판단은 전문가에게 확인하세요',
  '제휴처/파트너 제공 및 사용자 체감가 평균입니다'
];
const missingGuards = guards.filter(g => !html.includes(g));
check('All 9 §15 legal & safety guard texts present', missingGuards.length === 0, `${guards.length - missingGuards.length}/9`);

// 6. JS syntax validation via Node VM
const scriptMatch = html.match(/<script>([\s\S]*?)<\/script>/);
let syntaxOk = false;
let syntaxErr = '';
if (scriptMatch) {
  try {
    new vm.Script(scriptMatch[1]);
    syntaxOk = true;
  } catch (e) {
    syntaxErr = e.message;
  }
}
check('Inline JavaScript parses with zero syntax errors', syntaxOk, syntaxErr);

// 7. TASK 1 character SVG counts & size <= 4KB
function walk(dir) {
  let out = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) out = out.concat(walk(p));
    else out.push(p);
  }
  return out;
}
const allFiles = walk(CHAR_DIR);
const svgs = allFiles.filter(f => f.endsWith('.svg'));
const oversized = svgs.filter(f => fs.statSync(f).size > 4096);
const lotties = allFiles.filter(f => f.endsWith('.json'));
check('Character SVGs count == 60 (30 Bubu + 15 Friends + 15 Cosmetics)', svgs.length === 60, `found ${svgs.length}`);
check('All character SVGs <= 4KB', oversized.length === 0, `oversized: ${oversized.length}`);
check('Lottie fallback JSON files == 6', lotties.length === 6, `found ${lotties.length}`);
const pngs = allFiles.filter(f => f.endsWith('.png'));
check('TASK 1 character PNG exports >= 50', pngs.length >= 50, `found ${pngs.length}`);
check('PWA mobile icons (180/192/512/maskable/svg) exist',
  ['apple-touch-icon.png','icon-192.png','icon-512.png','icon-maskable-512.png','favicon.svg']
    .every(f => fs.existsSync(path.join(ROOT, 'apps/web/public/icons', f))));
check('Supabase dev accounts 150-log seed SQL exists', fs.existsSync(path.join(ROOT, 'supabase/seed_dev_accounts.sql')));
check('Character GUIDELINE.md exists', fs.existsSync(path.join(CHAR_DIR, 'GUIDELINE.md')));

// 8. DB & Architecture docs exist
check('db/schema.sql exists', fs.existsSync(path.join(ROOT, 'db/schema.sql')));
check('db/seed.sql exists', fs.existsSync(path.join(ROOT, 'db/seed.sql')));
check('docs/ARCHITECTURE_AND_HOSTING.md exists', fs.existsSync(path.join(ROOT, 'docs/ARCHITECTURE_AND_HOSTING.md')));
check('docs/DATABASE_DESIGN.md exists', fs.existsSync(path.join(ROOT, 'docs/DATABASE_DESIGN.md')));

console.log('\n' + (failures === 0 ? 'ALL CHECKS PASSED!' : `${failures} CHECK(S) FAILED!`));
process.exit(failures === 0 ? 0 : 1);
