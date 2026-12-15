# 작업 목록: 생산 품질 대시보드

[명세](spec.md) · [계획](plan.md) · [실행 확인](quickstart.md)

## 1. 준비

- [X] T001 `app/package.json`, `app/next.config.mjs`, `app/tsconfig.json`, `yarn.lock`에 버전을 고정한 App Router 워크스페이스 및 기존 UI 연동 구성.
- [X] T002 [P] `compose.yaml`, `app/.env.example`, `scripts/demo.sh`에 DB·WireMock 설정 및 대역 확인, 앱 시작·로그·포트 준비.

## 2. 공통 기반

- [X] T003 `db/init/000-readonly-role.sql`, `db/init/001-schema.sql`, `db/init/002-load.sql`에 품질 전용 읽기 역할, 전 열 적재와 파일 순서별 키 구현. [데이터 모델](data-model.md)의 `production_batches.id`, `production_batches.ProductionVolume`, `production_batches.DeliveryDelay`, `production_batches.MaintenanceHours`, `production_batches.SafetyIncidents`, `production_batches.DefectStatus`와 원본의 나머지 12개 필수 십진수 열(`ProductionCost`, `SupplierQuality`, `DefectRate`, `QualityScore`, `DowntimePercentage`, `InventoryTurnover`, `StockoutRate`, `WorkerProductivity`, `EnergyConsumption`, `EnergyEfficiency`, `AdditiveProcessTime`, `AdditiveMaterialCost`) 준수.
- [X] T004 [P] `mocks/api/mappings/quality-standards.json`, `mocks/api/__files/quality-standards.json`에 배치 기준 및 기본 KPI 대역 정의.
- [X] T005 `app/src/lib/quality-standards.ts`, `app/src/lib/db.ts`, `app/src/config/env.ts`에 대역 응답 검증, 매개변수 기반 조회와 공유 위험 조건 설정.

## 3. US1 — 품질 현황 요약 (P1, MVP)

독립 확인: 원본 범위의 KPI 3개 및 경고 표시가 DB 집계와 일치하고 잘못된 연산이 거부된다.

- [X] T006 [US1] `app/src/lib/quality-metrics.ts`에 정의를 따르는 평균·개수·합계와 반올림 전 경고 판정 구현.
- [X] T007 [US1] `app/src/app/layout.tsx`, `app/src/app/page.tsx`, `app/src/app/error.tsx`에 한국어 대시보드, KPI 카드, 대역 실패 안내 구현.

## 4. US2 — 위험 배치 찾기 (P1)

독립 확인: 위험 필터 결과와 배치의 번호·순서·단위가 명세와 일치하고 두 번째 페이지를 열 수 있다.

- [X] T008 [P] [US2] `app/src/lib/quality-batches.ts`에 공유 위험 조건, DB 배치 순번 정렬 및 페이지 조회 구현.
- [X] T009 [US2] `app/src/app/batch-list.tsx`, `app/src/app/page.tsx`에 전체/위험 필터, 배치 표와 페이지 이동, 빈 결과 표시 구현.

## 5. US3 — 시정조치 등록·수정 (P1)

독립 확인: 등록과 수정 후 다시 열어도 해당 배치의 조치 한 건만 남는다.

- [X] T010 [P] [US3] `db/init/001-schema.sql`, `app/src/app/api/batches/[batchId]/capa/route.ts`에 [데이터 모델](data-model.md)의 `corrective_actions.batch_id`, `corrective_actions.content` 제약 및 등록·수정·조회 구현. 챗봇 역할은 조치를 읽지 못하도록 권한 제한.
- [X] T011 [US3] `app/src/app/capa-editor.tsx`, `app/src/app/batch-list.tsx`에 디자인 시스템 양식과 저장 성공·실패 상태 구현.

## 6. US4 — 데이터 챗봇 (P2)

독립 확인: 숫자와 표가 같은 범위의 DB 값과 일치하고 다음 페이지가 열린다. 조치 데이터는 답하지 않는다.

- [X] T012 [P] [US4] `ui/src/components/generative-catalog/index.ts`, `ui/src/components/generative-view/index.tsx`, `ui/src/components/chat-widget/index.tsx`에 답변 블록·페이지 표·오른쪽 아래 채팅 위젯 구현.
- [X] T013 [P] [US4] `app/src/lib/readonly-db.ts`, `app/src/lib/saved-queries.ts`, `app/src/app/api/rows/route.ts`에 품질 전용 읽기 조회와 조건 식별자 기반 페이지 구현.
- [X] T014 [US4] `app/src/lib/ui-notes.ts`, `app/src/lib/generate-ui.ts`, `app/src/app/api/chat/route.ts`, `app/src/app/layout.tsx`에 모델 세션, 허용 조회, 응답 검증 및 DB 값 결합, 위젯 연결 구현.

## 7. 마무리

- [ ] T015 `specs/001-production-quality/quickstart.md`의 실행·품질 검증을 모두 수행하고, 실제 실행 경로·설정을 `docs/ARCHITECTURE.md`에 반영.
- [ ] T016 구현을 커밋·푸시하고 병합하지 않은 검토 PR을 연 뒤 `.scratch/handback.md`에 결과와 열어보는 순서 작성.

## 의존성과 병렬 진행

T001과 T002를 함께 진행한다. 준비 후 T003과 T004를 병렬로 진행하고 T005를 완료한다. US1의 T006과 US2의 T008, US3의 T010은 다른 파일에서 병렬 진행할 수 있다. 화면 연결은 T007 → T009 → T011 순서다. US4는 US1·US2의 공유 조회를 사용한다. T012와 T013을 함께 진행한 뒤 T014로 연결하고, 모든 기능이 완성되면 T015 → T016 순으로 넘긴다.

## 구현 전략

품질 요약을 첫 동작 단위로 만들고 목록·조치·챗봇을 붙인다. 독립 확인이 가능한 단위로 검증하되, 이 요청에서는 네 기능이 모두 동작하는 한 번의 데모로 넘긴다.
