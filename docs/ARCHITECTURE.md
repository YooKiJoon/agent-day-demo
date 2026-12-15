# 구성

계획 단계이며, 앱과 데이터 연동은 승인 후 구현한다. 자세한 내용은 [구현 계획](../specs/001-production-quality/plan.md)을 참고한다.

## 스택
- Node.js 22 이상, Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3. 화면은 기존 `ui/` 디자인 라이브러리(`@repo/ui`)
- yarn workspaces: `app/`, `ui/`

## 폴더
| 폴더 | 내용 |
|---|---|
| `app/` | Next.js 앱 |
| `ui/` | 디자인 라이브러리: 컴포넌트, 테마, 토큰 |
| `data/` | 데이터 파일(시작할 때 DB로 적재) |
| `db/init/` | DB 테이블 정의·적재 SQL |
| `mocks/api/` | WireMock 매핑(외부 API mock) |
| `scripts/demo.sh` | mock과 앱 실행 |

## 서비스 (`compose.yaml`)
| 서비스 | 이미지 | 포트 | 지금 | 나중에 |
|---|---|---|---|---|
| db | postgres:17.12 | 5432 | 첨부 데이터와 시정조치를 저장하는 데모 DB | 운영 DB 연결은 제외 |
| api | wiremock/wiremock:3.13.2 | 8080 | 품질 기준 API 대역 | 사내 품질 기준 API 연결은 제외 |

## 환경변수 (`app/.env.example`)
| 이름 | mock 값 | 뜻 |
|---|---|---|
| DATABASE_URL | postgres://app:app@localhost:5432/app | DB |
| API_BASE_URL | http://localhost:8080 | 외부 API |
| READONLY_DATABASE_URL | `app_readonly` 데모 계정으로 접속 | 챗봇용 품질 데이터 전용 읽기 연결 |
| GENERATIVE_UI_MODEL | Codespace 토큰에서 쓸 수 있는 모델 | 챗봇 답변의 화면 구성 선택 |
| COPILOT_GITHUB_TOKEN (또는 GITHUB_TOKEN) | 값 기재 안 함 | 기존 Codespace 비밀 설정. 별도 키를 요청하지 않음 |

## 실행
구현 후 `bash scripts/demo.sh` → Codespace 비공개 앱 포트 3000.
