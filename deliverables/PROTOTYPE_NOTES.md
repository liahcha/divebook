# Prototype Notes — Dive Journal (Bubu's Paper Dive)

> 대상 파일: [`deliverables/prototype.html`](file:///Users/a70684/workspace/divebook/deliverables/prototype.html)  
> 최종 갱신: 2026-12-14

---

## 1. 구현 범위 요약

- **TASK 1 (캐릭터 시스템)**:
  - Bubu 5단계 × 6표정 = **30개 SVG** (`viewBox="0 0 120 100"`, 파일당 ≤ 2.8KB)
  - 친구 5종(Mochi, Tobi, Bori, Pico, Sumi) × 3표정 = **15개 SVG**
  - 꾸미기 아이템 5슬롯 × 3종 = **15개 SVG** (스펙 앵커 좌표 반영)
  - Lottie JSON 폴백 6개 + [`GUIDELINE.md`](file:///Users/a70684/workspace/divebook/deliverables/assets/characters/GUIDELINE.md)
- **TASK 2 (단일 HTML 클릭 프로토타입)**:
  - 외부 CDN·npm·이미지·웹폰트 참조 **0건**, 단일 파일 더블클릭 즉시 실행
  - §7.3 **22개 전체 화면**(`S01`~`S61`) 완전 라우팅 및 상태 연동
  - A+C 하이브리드 테마(파스텔·종이·다크) + 스쿠버/프리다이빙(퍼플) + 다이버/강사 역할 전환 + KO/EN 전환
  - **45초 로그 작성 플로우(`S20`~`S24`)**: Garmin 자동 감지, 좌표 미세조정, 3줄 손글씨+무드, 0.9초 AI 생물 인식, 실측 타이머
  - **강사 도장 시스템(`S40`~`S44`)**: 실시간 SVG 디자인 에디터(모양 6 × 테두리 5 × 잉크 8 × 엠블럼 8 × 번짐 0~3 + Canvas 서명 → SVG Path), 30초 QR 발급, 그룹 코드 7명 일괄 발급, **`validateStampIssue()` R1~R10 실제 구현 및 6개 거부 코드 테스트 버튼**
  - **안전 중립 게이미피케이션(`S50`~`S53`)**: 화이트리스트 기반 `addXp()`, 30종 뱃지 룰 엔진, Bori 오션 퀴즈(안전 문항 탱크 미차감), Dive Path, Bubu 성장 연출
  - **시나리오 자동재생 A~D**: 1.4초 간격 자동 시연 + 하단 캡션 + 임의 클릭 시 즉시 수동 전환
- **목업 기반 개발 고도화 워크벤치 (우측 패널)**:
  - **화면 가이드**: 현재 화면 기능, 다음 클릭 제안, 22개 화면 원클릭 이동, 시나리오 A~D 바로가기
  - **고도화·검수**: 실시간 45초/15초/카드 수/주 CTA 계측 + **화면별 고도화 메모(`localStorage` 저장)** + **Markdown 고도화 프롬프트 원클릭 복사/다운로드**
  - **DB·상태**: 현재 화면 ↔ `db/schema.sql` 테이블·API 엔드포인트 매핑, R10 감사로그 뷰어, 실시간 `STATE` 스냅샷

---

## 2. 모킹(Mocking)된 영역

| 기능 | 프로토타입 모킹 방식 | 프로덕션 전환 방향 |
|---|---|---|
| 다이브컴퓨터 BLE 동기화 (`S20`) | Garmin Descent Mk3 1건 시드 데이터 자동 채움 | Web Bluetooth / Capacitor BLE 어댑터 |
| AI 해양생물 인식 (`S23`) | 0.9초 지연 후 신뢰도 96%/88%/61% 후보 3종 제시 | OBIS/GBIF 지역·계절 필터 + Gemini Vision Edge Function |
| 지도 & Google 업체 평점 (`S30`, `S31`) | 추상 SVG 지도 + "런타임 조회" 라벨 + ⓒ Google 표기 | MapLibre GL(OSM) + Cloudflare Worker Google Places 런타임 프록시 |
| QR 카메라 스캔 (`S42`, `S43`) | SVG 격자 QR + 30초 타이머 + 시뮬레이션 스캔 버튼 | `BarcodeDetector` / `html5-qrcode` + Supabase Realtime |
| PDF / 공유 이미지 저장 (`S12`, `S61`) | 토스트 알림 및 실시간 프리뷰 | `@react-pdf/renderer` / Satori SVG→PNG Edge 렌더러 |
| 오프라인 동기화 (`S30`~`S53`) | `STATE.offlineSyncQueue` 메모리+localStorage 큐 | IndexedDB(Dexie.js) + `offline_client_id` 멱등 API |

---

## 3. TODO(verify) 목록

- `<!-- TODO(verify): Rive(.riv) 바이너리 상태머신 및 PNG @1x/@2x/@3x 래스터 익스포트는 Rive Editor / 디자인 파이프라인에서 최종 납품 필요 -->`
- `<!-- TODO(verify): 실제 보트 위 직사광선 환경에서 종이 테마(#FAF4E8) 및 QR 모달의 명암비(WCAG AA) 현장 검증 필요 -->`
- `<!-- TODO(verify): 젖은 손 환경에서 S44 서명 캔버스 터치 감도 및 오터치 방지 여백 검증 필요 -->`
- `<!-- TODO(verify): 버디 도장 1일 5명 / 동일 상대 30일 1회 한도는 프로덕션 Edge Function에서 서버 시간 기준으로 최종 강제 필요 -->`
- `<!-- TODO(verify): 영문(en) 카피는 핵심 40+ 키 적용 완료 — 프로덕션 출시 전 22개 화면 전체 세부 문구 네이티브 감수 필요 -->`
