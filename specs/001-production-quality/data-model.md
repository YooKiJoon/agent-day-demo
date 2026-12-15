# 데이터 모델

## 생산 배치 (`production_batches`)

- 순번 `id`: 생성되는 정수 기본 키. 원본에는 없으며 적재하는 데이터 행 첫 번째부터 1씩 증가한다. 화면 번호는 `B-0001` 형식이다. 목록 순서는 `id` 오름차순이다.
- 원본 17열을 모두 보존한다. 필수 정수 열: `ProductionVolume`, `DeliveryDelay`, `MaintenanceHours`, `SafetyIncidents`, `DefectStatus`. 필수 십진수 열: `ProductionCost`, `SupplierQuality`, `DefectRate`, `QualityScore`, `DowntimePercentage`, `InventoryTurnover`, `StockoutRate`, `WorkerProductivity`, `EnergyConsumption`, `EnergyEfficiency`, `AdditiveProcessTime`, `AdditiveMaterialCost`. [원본 헤더](../../data/manufacturing_defect_dataset.csv)와 매핑 순서는 일치한다.
- `ProductionVolume`과 `DefectRate`를 기본 KPI에 사용한다. `DefectStatus`는 원본 값이며 위험 여부를 의미한다고 가정하지 않는다.
- 위험 여부는 저장하지 않고 공유 기준으로 계산한다. 배치 위험과 평균 불량률 경고는 각각 같은 숫자 4가 들어가더라도 별개 정의다.

## 시정조치 (`corrective_actions`)

- `batch_id`: 배치 `id`를 참조하는 기본 키. 배치:조치 관계는 1:0 또는 1:1이다.
- `content`: 비어 있지 않은 조치 내용. 최초 저장 시 생성, 다시 저장 시 해당 내용만 갱신. 상태나 이력 필드는 없다.
- `app_readonly`는 배치 품질 전용 조회만 가능하다. 시정조치 SELECT와 모든 쓰기는 불가하다.

## 품질 기준과 조회

- KPI 정의와 배치 위험 기준은 DB에 중복 저장하지 않고 대역에서 받는다. 구성은 [연결 약속](contracts/interfaces.md)을 따른다.
- 챗봇 표 식별자는 만료 가능한 서버 보관 조회 조건을 가리킨다. 사용자에게 SQL을 주지 않고, 페이지는 동일한 매개변수와 고정 배치 정렬로 읽는다.
