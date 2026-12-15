# 구성

대시보드, 배치 목록, 조치 양식은 같은 Postgres를 사용한다. 챗봇의 Copilot 모델은 질의 종류를 고르고, 서버가 읽기 전용 연결로 답변에 들어갈 값을 채운다. 원본 행과 시정조치는 모델에 보내지 않는다.

## 스택
- Node.js 22.12 이상, Next.js 16.5.1(App Router), React 19.3.1, TypeScript 6.0.3. 화면은 기존 `ui/` 디자인 라이브러리(`@repo/ui`)
- 챗봇 화면은 json-render 0.24.0, 질의 선택은 Copilot SDK 2.0.13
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
| READONLY_DATABASE_URL | `app_readonly` 데모 계정으로 접속 | 챗봇용 품질 데이터 전용 읽기 연결. 조치 테이블은 접근 불가 |
| GENERATIVE_UI_MODEL | `claude-haiku-5.5` | 챗봇의 조회와 화면 종류를 선택하는 Copilot 모델 |
| COPILOT_GITHUB_TOKEN (또는 GITHUB_TOKEN) | 값 기재 안 함 | 기존 Codespace 비밀 설정. 별도 키를 요청하지 않음 |

## 실행
저장소에서 `bash scripts/demo.sh`를 실행한 뒤 Codespace 비공개 앱 포트 3000의 `/`를 연다. 첫 실행에 `app/.env.example`을 `app/.env`로 복사하며, 이후 기존 설정을 덮어쓰지 않는다. 앱 로그는 `.scratch/app.log`에 남는다. DB와 API 대역 포트는 Codespace 내부에서만 연다.

배치 위험 기준과 지표 정의는 `mocks/api/__files/quality-standards.json`에서 바꾼다. 기본 배치 위험 기준은 1,000개당 4 이상이다. 챗봇 표는 생성 후 15분 동안 같은 조건으로 페이지를 넘길 수 있다. DB가 새로 초기화될 때만 원본을 적재하므로 앱을 다시 시작해도 저장한 조치는 남는다.
