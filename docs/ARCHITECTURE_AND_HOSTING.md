# Dive Journal (Bubu's Paper Dive) — 호스팅 & 아키텍처 추천서

> 작성일: 2026-12-14  
> 목적: 오프라인 우선(P4), 글로벌 위치 기반 데이터(PostGIS), 안전한 도장 발급 검증(R1~R10), AI 해양생물 인식, 법적 컴플라이언스(P6)를 만족하는 최적의 호스팅·인프라 조합 선정

---

## 1. 핵심 요구사항 분석 (인프라 선정 기준)

| 요구사항 | 인프라에 미치는 영향 |
|---|---|
| **오프라인 우선 (P4)** | 보트 위 통신 단절 전제 → PWA + IndexedDB(Dexie.js) 로컬 우선 저장, 온라인 복귀 시 Idempotent Sync Queue 필수 |
| **지오쿼리 & 지오펜스 (R2, 버디 도장)** | 사이트 반경 50km/1km 검색, 좌표 클러스터링, 트립 자동 묶기 → **PostgreSQL + PostGIS**가 압도적으로 유리 |
| **도장 발급 무결성 (R1~R10)** | 72시간 창, `(dive_id, issuer_id)` 유니크, 레이트리밋(1일 60건/1시간 25건), 사기점수, append-only 감사로그 → 관계형 DB 트랜잭션 + 제약조건 + 서버사이드 RPC 필수 |
| **안전 중립 가드 (P3)** | 깊이·횟수·연속일수 XP 차단 → DB `CHECK` 제약 및 원장(`xp_ledger`) 구조로 물리적 강제 |
| **사진/영상 & 오프라인 팩** | 다이버 사진 대량 업로드, 지역별 오프라인 데이터 팩 배포 → Egress(전송량) 무료/저렴한 오브젝트 스토리지 필요 |
| **글로벌 레이턴시** | 발리·오키나와·필리핀·이집트·멕시코 등 전 세계 리조트 → 글로벌 Edge CDN 배포 필수 |
| **Google Places 정책 (P6)** | Google 평점/리뷰 저장 금지 → Edge Function을 통한 런타임 프록시 조회 + 메모리/단기 캐시 원칙 준수 |

---

## 2. 호스팅 업체 비교 및 최종 추천

### 🏆 1순위 추천 (MVP ~ 성장기 최적): **Supabase + Cloudflare Pages/Workers + Cloudflare R2**

| 레이어 | 서비스 | 선정 이유 |
|---|---|---|
| **프론트엔드 웹앱 (PWA)** | **Cloudflare Pages** (또는 **Vercel**) | 글로벌 300+ Edge PoP, 무제한 대역폭(CF Pages 무료), Git 푸시 자동 프리뷰 배포 |
| **메인 DB + Auth + Realtime** | **Supabase (PostgreSQL + PostGIS)** | PostGIS 기본 내장(지오펜스 50km/1km 쿼리 1줄), RLS 보안, Apple/Google/Magic Link OAuth 기본 제공, QR 도장 수령 실시간 푸시(Realtime) |
| **도장 검증 / Google 런타임 프록시** | **Supabase Edge Functions** 또는 **Cloudflare Workers** | R1~R10 서버 검증, QR 토큰 서명, Google Places 런타임 조회 프록시 |
| **사진·영상·오프라인 팩 스토리지** | **Cloudflare R2** | **Egress(송신 트래픽) 비용 \$0** — 다이빙 사진 피드·공유 카드·오프라인 지역 팩 트래픽 증가 시 비용 폭탄 방지 |
| **AI 생물 인식** | **Cloudflare Workers AI** 또는 **Gemini Vision API** (서버 경유) | 위치·계절 기반 OBIS/GBIF 후보 필터링 + Vision 모델 분류 → 신뢰도 50% 미만 차단 로직 서버 적용 |

#### 예상 월 비용 (추정치)
| 단계 | 규모 | 예상 월 비용 | 구성 |
|---|---|---|---|
| **MVP / 베타** | MAU ~1,000 | **\$0 ~ \$5 / 월** | Cloudflare Pages(무료) + Supabase Free(500MB DB) + R2 Free(10GB) |
| **초기 런칭** | MAU 5,000 ~ 15,000 | **\$30 ~ \$50 / 월** | Supabase Pro(\$25) + R2(\$5~10) + AI API(\$10~15) |
| **글로벌 확장** | MAU 50,000 ~ 100,000 | **\$150 ~ \$300 / 월** | Supabase Pro + Compute 업그레이드 + Read Replica(동남아/유럽) + R2 |

---

### 🥈 2순위 대안: **Vercel + Neon (Serverless Postgres) + Clerk/Auth.js + Cloudflare R2**
- **장점**: Next.js(App Router) 풀스택 통합 개발 속도 최상, Neon DB Branching으로 PR마다 독립 DB 테스트 가능.
- **단점**: Auth·Realtime·Storage를 각각 조합해야 해 초기 설정 포인트가 Supabase 대비 많음.

### 🥉 3순위 대안: **Firebase (Firestore + Auth + Hosting) + Cloudflare R2**
- **장점**: 오프라인 캐시가 Firestore SDK에 내장되어 있어 모바일/웹 로컬 동기화 진입장벽이 낮음. 기존 Firebase 경험이 있다면 빠른 착수 가능.
- **단점**: **NoSQL 특성상 지오펜스(PostGIS), 복합 집계(강사별 1일/1시간 레이트리밋, 상호 루프 탐지 R6), 관계형 무결성 제약(R3 유니크, 감사로그 트리거) 구현이 복잡하고 쿼리 비용 예측이 어려움.**

> **결론**: 도장 검증 로직(R1~R10), 지오쿼리(포인트·트립 클러스터링·버디 1km 매칭), 안전 중립 원장 제약을 고려하면 **Supabase(PostgreSQL+PostGIS) + Cloudflare Pages + Cloudflare R2** 조합이 기술적·비용적 최적해입니다.

---

## 3. 권장 애플리케이션 스택 & 오프라인 아키텍처

```mermaid
flowchart LR
  subgraph Client["클라이언트 PWA (보트 위 오프라인 동작)"]
    UI["React + Vite + TypeScript\n(Tailwind + CSS Tokens)"]
    IDB["IndexedDB (Dexie.js)\n로그·도장·오프라인 포인트 팩"]
    Queue["Sync Queue\n(Idempotency Key 기반)"]
    UI --> IDB --> Queue
  end

  subgraph Edge["Edge / API 레이어"]
    CF["Cloudflare Pages / Workers\n(정적 PWA + Google 런타임 프록시)"]
    EF["Supabase Edge Functions\n(R1~R10 도장 검증 / AI 생물 인식)"]
  end

  subgraph Data["데이터 레이어"]
    PG["Supabase PostgreSQL + PostGIS\n(RLS + Append-Only Audit + XP Guard)"]
    R2["Cloudflare R2\n(다이빙 사진·공유카드·오프라인 팩)"]
  end

  Queue -->|"온라인 복귀 시 자동 동기화"| EF
  UI -->|"실시간 QR 도장 수령"| PG
  EF --> PG
  EF --> R2
  CF --> UI
```

### 오프라인 동기화(P4) 설계 원칙
1. **클라이언트 UUID + `offline_client_id`**: 오프라인에서 작성한 로그·사진에 클라이언트 고유 키를 부여해 재전송 시 중복 생성 0건 보장 (`ON CONFLICT (offline_client_id) DO NOTHING`).
2. **미디어 분리 업로드**: 텍스트 로그(수심·시간·3줄 일기)를 우선 동기화하고, 사진은 R2 Presigned URL을 받아 백그라운드 재시도 큐로 업로드.
3. **오프라인 지역 팩**: 지역별 포인트 + 계절별 주요 생물 150종 + 퀴즈 캐시를 압축 JSON으로 R2에 사전 빌드하여 앱에서 1탭 다운로드.
4. **오프라인 비활성 영역 명시**: 리그 순위, 친구 피드, Google 런타임 리뷰는 오프라인 시 캐시 안내 배너와 함께 비활성화.

---

## 4. 단계별 개발 로드맵 (초벌 프로토타입 → 프로덕션)

1. **Phase 0 (현재 완료)**: 단일 HTML 클릭 프로토타입(`deliverables/prototype.html`) + Mockup-to-Dev 워크벤치 + DB 스키마(`db/schema.sql`) + Bubu & Friends SVG 시스템
2. **Phase 1 (현장 검증)**: 프로토타입을 보트 위/강사 대상으로 테스트 → 45초 로그/15초 도장 측정 → 워크벤치 피드백 JSON 수합
3. **Phase 2 (웹앱 MVP 구축)**: Vite + React + TypeScript PWA 스캐폴딩 + Supabase 프로젝트 연결(`db/schema.sql` 마이그레이션) + Dexie 오프라인 큐 구현
4. **Phase 3 (핵심 서버 기능)**: 도장 R1~R10 Edge Function, QR Realtime, AI 생물 인식 파이프라인, OSM/OBIS/GBIF 배치 적재
5. **Phase 4 (출시 & 고도화)**: Rive 애니메이션 통합, 다이브컴퓨터(Garmin/Shearwater/Suunto) 연동, PWA/Capacitor 앱스토어 패키징
