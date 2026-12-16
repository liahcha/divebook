# Dive Book — Firebase Firestore & Auth DB Architecture

> **Supabase → Firebase 마이그레이션 완료 문서**
> 호스팅: **Cloudflare Workers (무료)** + DB/인증: **Firebase Spark Free Tier (무료, 비활성 일시중지/삭제 없음)**

---

## 1. 왜 Firebase Spark 무료 플랜인가?

| 항목 | Firebase Spark (무료) | 비고 |
|---|---|---|
| **비활성 일시중지/삭제** | **없음 (영구 유지)** | 7일 미접속 자동 Pause 걱정 없음 |
| **신용카드 등록** | **불필요 (\$0/월)** | 한도 초과 시 요금 폭탄 대신 일시 차단 |
| **Cloud Firestore 저장공간** | **1 GiB 무료** | 텍스트 로그 약 50만 건 이상 저장 가능 |
| **Firestore 일일 할당량** | **50,000 읽기 / 20,000 쓰기 / 20,000 삭제** | Dexie IndexedDB 오프라인 캐시 병행으로 사용량 최소화 |
| **Firebase Authentication** | **월 50,000 MAU 무료** | Google, Apple, 이메일/비밀번호, 매직링크(Email Link) 모두 지원 |
| **오프라인 우선 동기화** | **Dexie IndexedDB + Firestore Persistent Cache** | 보트 위 통신 단절(P4) 환경 완벽 대응 |

---

## 2. Firestore 컬렉션 구조 (NoSQL 계층 설계)

```text
firestore/
├── users/{uid}                              # 사용자 프로필 · 라이선스 · Bubu 성장 · 코스메틱
│   ├── dives/{offlineClientId}              # 개인 다이브 로그 (멱등성 키 = offlineClientId)
│   │   └── fields: num, mode, tourId, tourName, site, region, country, lat, lng,
│   │             date, entryTime, exitTime, timestampMs, depthM, avgDepthM,
│   │             durationMin, tempC, visM, startBar, endBar, suit, weightKg,
│   │             tank, gasMix, o2Pct, entryType, safetyStop, currentLevel,
│   │             computerModel, story[3], moods[], species[], buddies[],
│   │             stampIds[], photoPreviewUrl, freediveDiscipline, buddyPresent
│   ├── stamps/{stampId}                     # 받은 도장 (type: 'instructor' | 'shop' | 'buddy')
│   ├── settings/dive_preferences            # 기본 장비/나이트록스 세팅 + 다이브 컴퓨터 연동 정보
│   ├── badges/{badgeCode}                   # 획득한 뱃지 (리미티드 / 월별 / 연별 / 일반)
│   └── xp_ledger/{entryId}                  # P3 안전 중립 XP 원장 (Rules에서 금지 kind 차단)
│
├── stamp_requests/{requestId}               # 다이버 → 강사/리조트 오너 도장 요청 큐
├── stamp_audit_logs/{logId}                 # R10 도장 발급·회수·거부 감사 로그 (Append-only)
│
├── world_dive_regions/{regionId}            # 전세계 25+ 다이빙 지역 · 입수 포인트 · 리조트 (Read-only)
├── marine_guide_books/{bookId}              # 8권의 다이빙 생물 도감 북 메타 (Read-only)
└── marine_book_species/{speciesId}          # 도감 종 분류 메타데이터 (사진은 CC 오픈 API 런타임 캐시)
```

---

## 3. 보안 규칙 & 안전 가드 (P3 / P6 / R1~R10)

- **[firebase/firestore.rules](file:///Users/a70684/workspace/divebook/firebase/firestore.rules)**:
  - **개인 데이터 격리**: `users/{uid}` 및 하위 `dives`, `settings`, `badges`는 `request.auth.uid == uid` 본인만 읽기/쓰기 가능.
  - **P3 안전 중립 강제**: `xp_ledger` 생성 시 Firestore Rules 레벨에서 허용된 `isSafeXpKind(kind)`만 통과 (`max_depth`, `consecutive_dive_days` 등 원천 차단).
  - **R10 감사 로그 보호**: `stamp_audit_logs`는 `update`, `delete` 전면 금지(Append-only).
  - **P6 Google 정책 준수**: Google Places 평점은 Firestore에 절대 저장하지 않고, Cloudflare Worker(`/api/places/:placeId`)에서 런타임 조회만 수행.

---

## 4. 3분 만에 내 Firebase 프로젝트 연결하기

1. [Firebase Console](https://console.firebase.google.com)에서 새 프로젝트 생성 (Spark 무료 플랜 유지, Google Analytics 선택 안 함 가능).
2. **Build → Authentication** 활성화 → 로그인 제공업체에서 **이메일/비밀번호(+ 이메일 링크)** 및 **Google** 켜기.
3. **Build → Firestore Database** 생성 (위치: `asia-northeast3 (Seoul)` 추천, 프로덕션 모드로 시작).
4. **프로젝트 설정 → 내 앱 → 웹 앱(`</>`) 추가** 후 발급된 6개 값을 `apps/web/.env.local`에 붙여넣기:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
5. (선택) Firebase CLI로 보안 규칙 & 인덱스 배포:
   ```bash
   npx firebase-tools login
   npx firebase-tools use <YOUR_PROJECT_ID>
   npx firebase-tools deploy --only firestore
   ```
6. 웹앱 재빌드 & Cloudflare Workers 배포:
   ```bash
   pnpm build && pnpm --dir apps/web exec wrangler deploy
   ```
