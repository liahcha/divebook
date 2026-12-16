# Dive Book — Bubu's Paper Dive

> **"다이브컴퓨터가 숫자를 적고, 당신은 기억을 적는다."**  
> 오프라인 우선 PWA(React + Vite + Dexie) · Cloudflare Workers(+ Static Assets) · **Firebase Spark Free (Cloud Firestore + Firebase Auth)** 기반 다이빙 저널 & 강사/리조트 도장 여권 프로젝트 (비활성 일시중지/삭제 없음 · \$0/월)

---

## 1. 다른 PC에서 5분 만에 이어서 개발하기 (Multi-PC Onboarding)

### 사전 요구사항
- **Node.js** `v22.18+` (권장 `v24.x`)
- **pnpm** `v10+` (`npm i -g pnpm`)

### 1) 저장소 클론 및 의존성 설치
```bash
git clone https://github.com/liahcha/divebook.git
cd divebook
pnpm install
```

### 2) 환경변수 설정 (로컬 전용, Git 미포함)
```bash
cp apps/web/.env.example apps/web/.env.local
```
`apps/web/.env.local`에 아래 값을 채웁니다 (Firebase Console → `프로젝트 설정` → `내 앱(웹)`):
```env
VITE_FIREBASE_API_KEY=<YOUR_FIREBASE_API_KEY>
VITE_FIREBASE_AUTH_DOMAIN=<YOUR_PROJECT_ID>.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=<YOUR_PROJECT_ID>
VITE_FIREBASE_STORAGE_BUCKET=<YOUR_PROJECT_ID>.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=<YOUR_SENDER_ID>
VITE_FIREBASE_APP_ID=<YOUR_APP_ID>
```
> 자세한 컬렉션 스키마 및 Firebase 무료 플랜 가이드는 [docs/FIREBASE_DATABASE_DESIGN.md](docs/FIREBASE_DATABASE_DESIGN.md)를 참고하세요.

### 3) 로컬 개발 서버 실행 (PWA + Cloudflare Worker 동시 기동)
```bash
pnpm dev
```
- 별도 서버 설정 없이 React PWA와 Cloudflare Worker(`/api/health`, `/api/stamps/issue`, `/api/places/:placeId`, `/api/ai/species`)가 함께 실행됩니다.

### 4) Cloudflare Workers 무료 배포 (카드 불필요)
```bash
cd apps/web && pnpm exec wrangler login
cd ../..
pnpm deploy:web
```
> 주의: `pnpm deploy`는 pnpm 내장 명령어와 충돌하므로 반드시 **`pnpm deploy:web`** (또는 `pnpm run deploy`)을 사용하세요.

---

## 2. 개발용 계정 2종 (즉시 로그인 · 150로그 내장)

로그인 화면에서 **원클릭 개발용 로그인**으로 오프라인/로컬에서도 즉시 테스트할 수 있으며, 실제 Supabase DB에도 동일 계정을 시드할 수 있습니다.

| 구분 | 이메일 | 비밀번호 (Supabase용) | 포함 데이터 |
|---|---|---|---|
| **개발용 다이버** (`@jiwon_dev`) | `dev.diver@divebook.app` | `DiveBookDev2026!` | **총 150로그** (스쿠버 100건 + 프리다이빙 50건, 솔로 세션 안전가드 테스트 포함) + 도장 16건(회수됨 1건 포함) |
| **개발용 강사** (`@daniel_inst`) | `dev.instructor@divebook.app` | `DiveBookDev2026!` | SSI 인증 강사, 커스텀 도장 디자인, 학생 도장 요청 3건, QR 30초 발급, R1~R10 거부 코드 6종 테스트 |

### Firebase Firestore 규칙 & 인덱스 배포 (새 프로젝트 세팅 시 1회)
```bash
npx firebase-tools login
npx firebase-tools use <YOUR_PROJECT_ID>
npx firebase-tools deploy --only firestore
```
- `firebase/firestore.rules`: 본인 데이터 격리, P3 안전 중립 XP 화이트리스트, R10 불변 감사로그, 공용 도감/지역 Read-only 보호
- `firebase/firestore.indexes.json`: 국가·투어·모드·도장 복합 인덱스
- *(참고: 이전 PostgreSQL/PostGIS 설계안은 `db/` 및 `supabase/` 폴더에 아카이브로 보존되어 있습니다.)*

---

## 3. 전체 디렉토리 구조 (어디에 무엇이 있는지)

```text
divebook/
├─ apps/
│  └─ web/                                  # 실제 서비스 웹앱 (React 19 + Vite + TS PWA + Cloudflare Worker)
│     ├─ public/
│     │  ├─ icons/                          # 모바일 설치용 PWA 아이콘 (iOS 180, Android 192/512/maskable, favicon.svg)
│     │  ├─ manifest.webmanifest            # iOS/Android 홈 화면 설치용 웹 앱 매니페스트
│     │  └─ offline-packs/nusa-penida.json  # Cloudflare Static Assets 무료 서빙용 오프라인 지역 팩
│     ├─ src/
│     │  ├─ components/                     # AppIcon.tsx (전용 벡터 아이콘 42종), BubuSvg.tsx, StampSvg.tsx, BadgeIcon.tsx (18종), DepthProfileChart.tsx
│     │  ├─ features/
│     │  │  ├─ auth/LoginScreen.tsx         # Supabase Auth(Google/Apple/Email/매직링크) + 다이버/강사/리조트 원클릭 로그인
│     │  │  ├─ logbook/InstaFeedScreen.tsx  # 스토리 뷰 / 갤러리 / 투어별 전환 + 이미지 HUD 오버레이
│     │  │  ├─ logbook/TourViews.tsx        # 투어(트립)별 로그 모아보기 + 투어 상세
│     │  │  ├─ logbook/ScubaLogComposer.tsx # 수동 입력 기본 + 지역 생물 추천/수기입력 + RMV/MOD + BWRAF 체크
│     │  │  ├─ world/WorldScratchMapScreen.tsx # 전세계 12개 지역 스크래치 도장깨기 맵 + Google Maps 리조트/스팟 연동
│     │  │  ├─ resort/ResortPartnerScreen.tsx  # 리조트 오너 콘솔 (보트 매니페스트·EAN32 탱크 집계·샵 스탬프 일괄 발급)
│     │  │  └─ settings/SettingsScreen.tsx  # 내 프로필 사진·라이선스(에이전시/레벨)·16개 언어·페르딕스/순토/가민·기본 세팅
│     │  ├─ lib/
│     │  │  ├─ auth.ts                      # 통합 세션 관리 (Supabase Auth + Dev Quick Login + 커스텀 프로필)
│     │  │  ├─ db-local.ts                  # Dexie.js(IndexedDB) 오프라인 스토어 + 150로그 시드 + Sync Queue
│     │  │  ├─ dive-computer.ts             # Shearwater Perdix / Suunto / Garmin BLE·파일 파서
│     │  │  ├─ user-settings.ts             # 사용자 기본 다이빙 세팅 및 컴퓨터 연동 저장
│     │  │  ├─ image-compress.ts            # 브라우저 Canvas WebP 압축 (~150KB, Supabase 무료 1GB 최적화)
│     │  │  ├─ storage.ts                   # 스토리지 어댑터 (MVP: Supabase Storage → 확장: Cloudflare R2)
│     │  │  └─ supabase.ts                  # Supabase 브라우저 클라이언트 (publishable 키 전용)
│     │  ├─ styles/tokens.css               # §2 공식 디자인 토큰 (Pastel / Paper / Dark / Freedive Purple)
│     │  └─ App.tsx                         # 전체 앱 라우팅, 계정 전환, 150로그 피드, 45초 기록, 도장, 퀴즈, 프리다이빙
│     ├─ worker/index.ts                    # Cloudflare Worker API (/api/health, /api/stamps/issue, /api/places, /api/ai/species)
│     ├─ vite.config.ts                     # Vite + @cloudflare/vite-plugin 설정
│     └─ wrangler.jsonc                     # Cloudflare Workers + Static Assets 배포 설정
├─ packages/
│  └─ domain/                               # 프론트엔드 & Cloudflare Worker 공용 순수 도메인 로직
│     ├─ src/
│     │  ├─ types.ts                        # 공용 TypeScript 도메인 모델
│     │  ├─ copy.ts                         # §9 카피 사전 (ko/en) + §15 필수 법적/안전 가드 문구
│     │  ├─ xp.ts                           # P3 안전 중립 XP 화이트리스트 가드
│     │  ├─ stamp-validator.ts              # R1~R10 도장 발급 검증 순수 엔진 (6개 에러 코드)
│     │  ├─ badges.ts                       # 뱃지 룰 DSL 평가 엔진
│     │  └─ dev-seed.ts                     # 결정론적 150로그(스쿠버 100 + 프리 50) & 개발용 계정 생성기
│     └─ tests/domain.test.ts               # Vitest 단위 테스트 (12종)
├─ supabase/
│  ├─ migrations/20261214000000_init_divebook.sql  # 정식 프로덕션 마이그레이션 SQL
│  ├─ seed.sql                              # 기본 마스터 데이터 시드
│  ├─ seed_dev_accounts.sql                 # 개발용 다이버(150로그) + 강사 계정 시드 SQL
│  └─ config.toml                           # Supabase CLI 로컬 설정
├─ db/                                      # 초기 설계 원본 SQL (schema.sql, seed.sql)
├─ deliverables/                            # 작업지시서 기준 TASK 1 & TASK 2 독립 산출물
│  ├─ prototype.html                        # TASK 2: 의존성 0 단일 파일 27개 화면 프로토타입 + 목업 고도화 워크벤치
│  ├─ PROTOTYPE_NOTES.md                    # 구현 범위, 모킹 내역, TODO(verify)
│  ├─ MEASUREMENT_REPORT.md                 # §14.3 UX 목표치 & 품질 가드 측정 리포트
│  └─ assets/characters/                    # TASK 1: Bubu 30 SVG + 친구 15 SVG + 꾸미기 15 SVG + PNG 55종 + Lottie 6 + GUIDELINE.md
├─ docs/
│  ├─ ARCHITECTURE_AND_HOSTING.md           # 호스팅 비교 및 1순위 아키텍처 선정서
│  ├─ DATABASE_DESIGN.md                    # ERD(Mermaid) 및 P3/P4/P5/P6 DB 강제 규칙
│  └─ FREE_TIER_BLUEPRINT.md                # \$0/월(카드 불필요) 운영 전략 및 한도 방어 설계
└─ scripts/
   ├─ generate_characters.mjs               # TASK 1 캐릭터 SVG 60종 + Lottie 6종 생성기
   ├─ generate_icons_and_pngs.mjs           # 모바일 PWA 아이콘 5종 + TASK 1 PNG 55종 생성기
   └─ verify_prototype.mjs                  # TASK 1/2 + PWA + 가드 문구 25개 항목 자동 검증기
```

---

## 4. 주요 스크립트 & 자동 검증

```bash
pnpm test          # packages/domain 단위 테스트 (P3 가드, R1~R10 검증, 뱃지, 150로그 시드)
pnpm typecheck     # 전체 TypeScript 정적 검사 (domain + web client + worker)
pnpm build         # Cloudflare Worker + Static Assets 프로덕션 빌드
pnpm verify:proto  # TASK 1/2 산출물, 금지 metric 0건, 외부 링크 0건, PWA 아이콘 등 25개 항목 검증
pnpm deploy:web    # Cloudflare Workers 배포
```

---

## 5. 핵심 제품 원칙 (코드·DB 전 계층 강제)
- **P3 안전 중립**: 깊이·바텀타임·연속 다이빙 일수는 XP·랭킹·뱃지에 절대 사용되지 않음 (`xp_ledger` SQL `CHECK` + `SAFE_XP_KINDS` 화이트리스트).
- **P4 오프라인 우선**: 보트 위 통신 단절 전제 — IndexedDB(`Dexie`) 우선 저장 후 `offline_client_id`로 중복 0건 동기화.
- **P6 법적 안전**: Google 평점/리뷰는 DB에 저장하지 않고 Worker(`/api/places/:placeId`) 런타임 조회만 수행하며 어트리뷰션을 항상 표기.
- **R1~R10 도장 무결성**: 72시간 창, 50km 지오펜스, `(dive_id, issuer_id)` 유니크, 레이트리밋, 사기점수 보류, append-only 감사로그 적용.
