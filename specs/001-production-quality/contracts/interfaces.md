# 화면과 API 연결 약속

| 주소 | 요청과 응답 |
|---|---|
| `/` | KPI 카드와 배치 표. 위험 필터와 페이지는 목록에만 적용. 배치에서 시정조치 양식을 연다. |
| `GET /quality-standards` (WireMock) | `{batchRisk, metrics}`. 위험 기준은 `{field, operator, value}`. KPI 정의는 `{id, name, operation, field, filter, unit, warning}`. 허용 연산은 `avg`, `count`, `sum`; `count`의 `risk` 필터는 공유 배치 위험 기준으로 센다. 비교 `gte`는 경계 포함, 경고 없음은 `null`. |
| `GET /api/batches/{batchId}/capa` | 배치의 `{content}` 또는 미등록이면 `{content: null}`. 없는 배치는 404. |
| `PUT /api/batches/{batchId}/capa` | `{content}`를 저장하고 저장된 내용을 반환한다. 잘못된 입력 400, 없는 배치 404, 저장 실패는 오류. |
| `POST /api/chat` | `{question, history}`를 받는다(이전 질문 최대 6개). 품질/요약 범위만 읽고 검증한 화면 블록을 반환한다. 범위 밖 질문은 조회 없이 안내한다. 모델이나 DB 실패를 성공 답변으로 대체하지 않는다. |
| `GET /api/rows?id={id}&page={page}` | 저장된 조회 식별자로 0부터 시작하는 페이지의 최대 20행과 전체 행 수를 반환한다. 잘못된 페이지는 400, 알 수 없거나 만료된 ID는 404. |

기본 대역 정의: 배치 위험 `DefectRate gte 4`; 평균 불량률은 `avg(DefectRate)`, 경고 `gte 4`; 위험 배치 수는 `count`와 `risk` 필터, 경고 `gte 1`; 총 생산량은 `sum(ProductionVolume)`, 경고 없음. 단위는 [명세](../spec.md)를 따른다. 잘못되거나 닿지 않는 품질 기준은 필요한 화면에 명시적으로 표시한다.
