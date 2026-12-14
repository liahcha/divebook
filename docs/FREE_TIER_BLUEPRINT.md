# Dive Book — 완전 무료(\$0/월) 프로덕션 아키텍처 설계서

> 조합: **Cloudflare Workers (+ Static Assets)** + **Supabase Free (PostgreSQL + PostGIS + Auth + Realtime + Storage)**  
> 목표: **신용카드 등록 없이 \$0/월**로 MVP~초기 런칭(MAU 수천 명)까지 운영하고, 트래픽 증가 시 무중단으로 R2/Pro로 확장 가능한 구조

---

## 1. 무료 옵션 2가지 비교 & 최종 추천

| 구분 | **옵션 A (추천 — 카드 불필요, 100% \$0)** | **옵션 B (카드 등록 가능 시 — 미디어 대용량 \$0)** |
|---|---|---|
| **프론트엔드 PWA** | **Cloudflare Workers + Static Assets** (무제한 무료) | **Cloudflare Workers + Static Assets** (무제한 무료) |
| **백엔드 API / 프록시** | **Cloudflare Workers** (일 10만 요청 무료) + **Supabase Edge Functions** (월 50만 호출 무료) | 동일 |
| **DB / Auth / Realtime** | **Supabase Free** (Postgres+PostGIS 500MB, 5만 MAU, Realtime) | 동일 |
| **사진·영상 스토리지** | **Supabase Storage** (1GB 무료, 클라이언트 WebP 압축 시 약 6,000장+) | **Cloudflare R2** (10GB 무료, Egress \$0 — **단, 카드 등록 필수**) |
| **오프라인 지역 팩 JSON** | **Cloudflare Workers Static Assets**로 정적 번들 배포 (전송량 무제한 무료!) | Cloudflare R2 또는 Static Assets |
| **신용카드 등록** | **불필요** (과금 사고 원천 차단) | 필요 (10GB 초과 시 종량제 과금) |
| **추천 시점** | **지금 바로 시작 (MVP ~ 베타 ~ 초기 런칭)** | 실사용자 사진이 700MB를 넘길 때 스토리지 어댑터만 교체 |

> **핵심 꿀팁**: 오프라인 지역 팩(포인트/생물 JSON)과 Bubu SVG 에셋은 사용자 업로드가 아니라 정적 데이터이므로 **Cloudflare Workers Static Assets**에 올려두면 **Supabase Egress(5GB)를 전혀 소모하지 않고 무제한 무료**로 전 세계에 배포됩니다.

---

## 2. 전체 시스템 아키텍처

```mermaid
flowchart TB
  subgraph Client["클라이언트 PWA (React + Vite + TypeScript)"]
    UI["UI (A+C 하이브리드 테마 + Bubu SVG)"]
    IDB["IndexedDB (Dexie.js)\n오프라인 로그 · 도장 캐시 · 지역 팩"]
    Comp["브라우저 이미지 압축기\n(Canvas → WebP 1280px, ~150KB)"]
    Sync["Sync Queue\n(offline_client_id 멱등 재시도)"]
    UI --> IDB
    UI --> Comp --> Sync
    IDB --> Sync
  end

  subgraph CF["Cloudflare (Free · 카드 불필요)"]
    Assets["Workers Static Assets\n(PWA 번들 · Bubu SVG · 오프라인 지역 팩)\n요청/대역폭 무제한 무료"]
    Worker["Cloudflare Worker API (/api/*)\n일 100,000 req 무료\n· Google Places 런타임 프록시(P6)\n· AI 생물 인식 프록시\n· 도장 QR 서명/검증 R1~R10"]
  end

  subgraph SB["Supabase Free (카드 불필요)"]
    Auth["Supabase Auth\n(Google / Apple / Magic Link · 50K MAU)"]
    PG["PostgreSQL + PostGIS (500MB)\n· RLS 전 테이블 적용\n· xp_ledger 안전 중립 CHECK\n· stamp_audit_logs 불변 트리거"]
    RT["Supabase Realtime\n(강사 QR 스캔 → 다이버 즉시 도장 수령)"]
    ST["Supabase Storage (1GB)\n(압축된 다이빙 사진 · 추후 R2로 교체 가능)"]
  end

  Client <-->|"정적 앱·오프라인 팩"| Assets
  Client <-->|"인증 & RLS 직접 CRUD"| Auth
  Client <-->|"로그/도장 조회·저장"| PG
  Client <-->|"QR 도장 실시간 알림"| RT
  Client -->|"압축 사진 업로드"| ST
  Client <-->|"R1~R10 발급 · Google 런타임 · AI"| Worker
  Worker -->|"service_role (Secrets)"| PG
```

---

## 3. 무료 한도 알뜰하게 쓰는 설계 전략 (병목 방지)

| 서비스 | 무료 한도 | Dive Book에서 한도를 지키는 설계 |
|---|---|---|
| **Supabase DB** | 500MB | 텍스트 로그 1건당 ~1.5KB → **약 20만~30만 건 저장 가능**. 수심 프로필은 10초~30초 간격으로 다운샘플링하여 JSONB 최소화 |
| **Supabase Storage & Egress** | 1GB / 월 5GB (+캐시 5GB) | 업로드 전 브라우저에서 **WebP(긴 변 1280px, 품질 0.78)**로 압축(원본 4MB → **~150KB**, 96% 절감) + 썸네일 320px 별도 생성 |
| **Supabase 7일 미활동 Pause** | 7일간 DB 쿼리 0건 시 자동 일시정지 | 개발/베타 중에도 3~4일에 1회 테스트하거나, 오픈 후 자연 트래픽이 생기면 자동 유지됨 (정지돼도 데이터 90일 보관, 1클릭 복구) |
| **Cloudflare Workers** | 일 100,000 req, CPU 10ms | 정적 파일(PWA/SVG/지역팩)은 **Static Assets**가 직접 서빙(호출 수 차감 0). Worker는 도장 발급·Google 프록시·AI 호출에만 사용 |
| **AI 해양생물 인식** | 외부 API 비용 절감 | 1차로 위치·계절 기반 OBIS/GBIF 후보 필터링 후, **Gemini Flash 무료 티어** 또는 **Cloudflare Workers AI 무료 일일 할당량(10,000 Neurons/일)** 활용 |

---

## 4. 권장 모노레포 폴더 구조 (`/Users/a70684/workspace/divebook`)

기존 `deliverables/`(프로토타입·캐릭터)과 `db/`(SQL 스키마)를 그대로 유지하면서 실제 웹앱과 Worker를 깔끔하게 확장하는 구조입니다.

```text
divebook/
├─ apps/
│  └─ web/                        # React + Vite + TypeScript PWA (Cloudflare Workers Static Assets)
│     ├─ src/
│     │  ├─ app/                  # 라우터, 테마(A+C), 오프라인 상태 프로바이더
│     │  ├─ features/
│     │  │  ├─ onboarding/        # S01~S03
│     │  │  ├─ logbook/           # S10~S14, S20~S24 (45초 플로우 + Dexie 오프라인 큐)
│     │  │  ├─ explore/           # S30~S32 (OSM 지도 + 생물 도감)
│     │  │  ├─ stamps/            # S40~S44 (SVG 도장 에디터 + QR/그룹 발급)
│     │  │  ├─ gamification/      # S50~S53 (Bubu 성장 + Dive Path + Bori 퀴즈)
│     │  │  └─ freedive/          # S60 (퍼플 모드 + 안전 가드)
│     │  ├─ lib/
│     │  │  ├─ supabase.ts        # Supabase 클라이언트 (publishable/anon key만 사용)
│     │  │  ├─ db-local.ts        # Dexie.js IndexedDB 오프라인 스토어
│     │  │  ├─ storage.ts         # 스토리지 추상화 (MVP: Supabase Storage → 확장: R2)
│     │  │  └─ copy.ts            # §9 COPY 사전 (ko/en)
│     │  └─ assets/characters/    # TASK 1 Bubu & Friends SVG 컴포넌트
│     └─ worker/
│        └─ index.ts              # Cloudflare Worker API (/api/stamps/issue, /api/places, /api/ai/species)
├─ packages/
│  └─ domain/                     # 프론트·Worker 공용 순수 로직 (R1~R10 검증, 뱃지 DSL, P3 XP 화이트리스트)
├─ supabase/
│  ├─ migrations/                 # db/schema.sql 기반 정식 마이그레이션
│  └─ seed.sql                    # 초기 포인트·생물·뱃지·퀴즈 시드
├─ deliverables/                  # 기존 클릭 프로토타입 + 워크벤치 유지
└─ docs/                          # 아키텍처·DB·무료 블루프린트 문서
```

---

## 5. 환경변수 & 보안 체크리스트

### 클라이언트 (`apps/web/.env`, 공개 가능)
- `VITE_SUPABASE_URL` — Supabase 프로젝트 URL
- `VITE_SUPABASE_PUBLISHABLE_KEY` — Supabase Publishable(또는 Legacy Anon) 키
- `VITE_API_BASE_URL` — `/api` (동일 도메인 Cloudflare Worker)

### 서버 전용 (Cloudflare Worker Secrets — 절대 프론트 노출 금지!)
- `SUPABASE_SERVICE_ROLE_KEY` — R1~R10 도장 발급 및 `xp_ledger` 기록용
- `GOOGLE_PLACES_API_KEY` — 업체 평점·리뷰 런타임 조회 전용 (DB 저장 금지)
- `GEMINI_API_KEY` (선택) — AI 해양생물 식별용

### Supabase 필수 보안 규칙
1. `public` 스키마 전 테이블 **RLS 활성화** (`TO authenticated` + `(select auth.uid()) = user_id` 명시).
2. `UPDATE` 정책은 반드시 `USING`과 `WITH CHECK`를 함께 작성해 타인 소유권 탈취 차단.
3. 강사 인증 여부나 관리자 권한은 `raw_user_meta_data`가 아닌 **`profiles`/`instructor_verifications` 테이블 또는 `app_metadata`**로만 검증.
4. `stamps`, `xp_ledger`, `stamp_audit_logs`의 쓰기는 클라이언트 직접 INSERT를 막고 **Cloudflare Worker(또는 Supabase RPC/Edge Function)**만 허용.

---

## 6. 무료 구축 실행 순서 (체크리스트)

1. **Supabase 프로젝트 생성**: 리전 `ap-northeast-1 (Tokyo)` 또는 `ap-southeast-1 (Singapore)` 선택 → `supabase/migrations/`에 `db/schema.sql` + `db/seed.sql` 적용.
2. **Auth 설정**: Supabase Dashboard → Authentication → Providers에서 Google OAuth / Magic Link 활성화.
3. **Storage 버킷 생성**: `dive-photos` (Private, RLS 적용: 본인 폴더 `auth.uid()/*`만 SELECT/INSERT/UPDATE 허용).
4. **Cloudflare Workers + Static Assets 연결**: `cf` CLI로 `apps/web` 프로젝트 초기화 → GitHub 연결(Workers Builds)로 푸시 시 자동 배포.
5. **도메인(선택)**: 무료 `*.workers.dev`로 바로 테스트 시작 → 출시 시 커스텀 도메인 연결(Cloudflare DNS 무료).
6. **확장 트리거**: 사진 용량이 700MB 이상 되면 `apps/web/src/lib/storage.ts`만 **Cloudflare R2(10GB 무료)** 어댑터로 교체(DB·UI 수정 0).
