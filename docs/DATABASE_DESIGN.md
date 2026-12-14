# Dive Journal — 데이터베이스 설계서 (PostgreSQL + PostGIS)

> 스키마 본체: [`db/schema.sql`](file:///Users/a70684/workspace/divebook/db/schema.sql)  
> 시드 데이터: [`db/seed.sql`](file:///Users/a70684/workspace/divebook/db/seed.sql)

---

## 1. ERD 개요

```mermaid
erDiagram
  profiles ||--o{ dives : writes
  profiles ||--o{ trips : groups
  profiles ||--o| stamp_designs : customizes
  profiles ||--o{ stamps : receives
  profiles ||--o{ stamps : issues
  profiles ||--o{ xp_ledger : earns
  profiles ||--o{ user_badges : unlocks
  profiles ||--o{ user_path_progress : progresses

  trips ||--o{ dives : contains
  dive_sites ||--o{ dives : located_at
  dive_sites ||--o{ site_species_bingo : has_bingo
  species_catalog ||--o{ site_species_bingo : listed_in

  dives ||--o{ dive_photos : attaches
  dives ||--o{ dive_species_observations : records
  dives ||--o{ stamps : stamped_by
  species_catalog ||--o{ dive_species_observations : identifies

  stamps ||--o{ stamp_audit_logs : audited_in
  badges_catalog ||--o{ user_badges : granted
  dive_path_nodes ||--o{ user_path_progress : tracked_by
```

---

## 2. 핵심 설계 원칙의 DB 레이어 강제

| 제품 원칙 | DB 구현 방식 |
|---|---|
| **P3 안전 중립** | `xp_ledger.kind`에 `CHECK` 화이트리스트 제약 적용 → 깊이·바텀타임·연속 다이빙 일수 기반 XP 적립 자체가 SQL 레벨에서 거부됨 |
| **P4 오프라인 우선** | `dives.offline_client_id UUID UNIQUE`로 보트 위 오프라인 작성 후 재전송 시 멱등성(idempotency) 보장 |
| **P5 검증 후 승격** | `dive_sites.status` 및 `dive_species_observations.promotion_status`를 `pending` → `verified` 단계로 분리하여 공식 DB 오염 차단 |
| **P6 법적 안전** | `dive_shops`는 `google_place_id`만 보관하며 Google 평점·리뷰 텍스트 컬럼을 두지 않음. 모든 포인트/생물 테이블에 출처·라이선스 컬럼 포함 |
| **R1~R10 도장 검증** | `(dive_id, issuer_id)` 유니크 제약(R3), `PostGIS GIST` 인덱스로 50km/1km 지오펜스(R2/버디), `(issuer_id, issued_at)` 인덱스로 레이트리밋(R4/R5), `trg_stamp_audit_immutable` 트리거로 감사로그 수정·삭제 원천 차단(R10) |

---

## 3. 화면별 DB 테이블 매핑 (개발 고도화 참고)

| 화면 그룹 | 주요 읽기/쓰기 테이블 | 비고 |
|---|---|---|
| 온보딩 (`S01`~`S03`) | `profiles`, `instructor_verifications` | Apple/Google/Magic Link → `auth.users` 연동 |
| 홈/로그북 (`S10`~`S14`) | `profiles`, `dives`, `trips`, `dive_photos`, `stamps` | `trips`는 날짜·좌표 클러스터링 배치/트리거 |
| 45초 로그 작성 (`S20`~`S24`) | `dives`, `dive_photos`, `dive_species_observations`, `xp_ledger`, `user_badges` | 오프라인 시 IndexedDB 우선 저장 후 Sync |
| 탐험/지도 (`S30`~`S32`) | `dive_sites`, `dive_shops`, `species_catalog`, `site_species_bingo` | `dive_shops` 평점은 `google_place_id`로 런타임 조회 |
| 도장 시스템 (`S40`~`S44`) | `stamp_designs`, `stamp_qr_sessions`, `stamps`, `stamp_requests`, `stamp_audit_logs` | 발급·회수는 반드시 Edge Function 경유 |
| 게이미피케이션 (`S50`~`S53`) | `profiles`, `dive_path_nodes`, `user_path_progress`, `quiz_questions`, `quiz_attempts`, `badges_catalog`, `user_badges`, `xp_ledger` | 주간 리그는 `xp_ledger` 7일 합산 뷰 사용 |
| 프리다이빙 (`S60`) | `dives` (`mode='freedive'`, `buddy_present`) | `buddy_present=false`는 리그·뱃지 집계 뷰에서 제외 |
