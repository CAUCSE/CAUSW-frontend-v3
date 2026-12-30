# AGENTS.md

## 1. 프로젝트 개요

중앙대학교 소프트웨어대학 동문 네트워크 서비스의 프론트엔드 모노레포

- `apps/web` — Next.js 16 앱으로, Vercel에 배포하고 브라우저와 Capacitor WebView(iOS/Android 앱)가 그 배포본을 함께 로드한다. 앱은 번들을 싣지 않고 `capacitor.config.ts` 의 `server.url` 로 배포된 웹을 가리키므로, 웹 배포만으로 앱 화면이 바뀐다.
- `apps/admin` — 현재는 사용하지 않는다. 어드민은 별도 레포에서 개발한다.
- `packages/*` — 공유 설정(eslint, prettier, typescript), api-client, logger, 디자인 시스템 shim

## 2. 명령

패키지 매니저는 pnpm 9.15.0

```bash
pnpm install

pnpm dev            # 전체
pnpm dev:web        # apps/web

pnpm build          # 전체
pnpm build:web

pnpm lint           # eslint
pnpm lint:fix
pnpm format         # prettier --check
pnpm format:fix
```

Capacitor 로컬 테스트는 `apps/web` 에서 실행한다. 먼저 `pnpm dev:web` 으로 개발 서버가 떠 있어야 한다.

```bash
pnpm sync:ios:local-dev       # iOS
pnpm sync:android:local-dev   # Android
npx cap open ios              # 또는 android
```

테스트 러너는 설치되어 있지 않다. `pnpm test` 는 존재하지 않는다.

## 3. 코드 스타일

**자동화**

- Prettier를 사용한 포맷팅이 원칙이다. 수정한 파일을 대상으로 포맷팅하며, 전체 포맷팅이 필요한 경우에만 `pnpm format:fix` 를 실행한다.
- `git commit` 시 `lint-staged` 가 스테이징된 `.{js,jsx,ts,tsx}` 에 `eslint --fix` + `prettier --write` 를 적용한다. 커밋 후 파일이 달라져 있어도 되돌리지 않는다. 훅이 실패하면 코드를 고친다. `--no-verify` 로 우회하지 않는다.
- import 순서는 `import/order` 가 강제한다. 수동으로 바꾸지 않는다.

**작성 규칙**

- 네이밍:

| 유형           | 네이밍 규칙      |
| -------------- | ---------------- |
| 변수, 함수     | camelCase        |
| 컴포넌트, 타입 | PascalCase       |
| 상수           | UPPER_SNAKE_CASE |
| 폴더           | kebab-case       |

- 로깅: `console` 사용 금지 (`no-console: error`)
- 타입 import: `import { type X }` 형태로 쓴다.
- 타입 위치:
  - 도메인 공용 타입: `entities/{도메인}/model/types`
  - 컴포넌트 전용(props, state): 해당 컴포넌트 파일 내부
  - 도메인 비종속 전역 타입: `shared/types/{공용 도메인}`
- App Router: `src/app/**/page.tsx` 의 default export 는 이름이 `Page` 여야 한다.

**FSD 아키텍처 규칙**

- 단방향 import만 허용한다: `app → _pages → widgets → features → entities → shared`
- `app` 은 비즈니스 로직/도메인 지식 금지, `_pages` 는 로직/데이터 가공 없이 `widgets` 조합만 담당, `shared` 는 도메인 지식 금지
- 다른 `feature` 에 의존하지 않는다.
- `entities`, `features`, `widgets` 내부 허용 세그먼트는 `model`, `ui`, `api`, `config`, `lib` 만 사용한다. `hooks/`, `services/`, `utils/` 세그먼트 생성 금지(`hooks`, `services` → `model/`, `utils` → `lib/`)
- 레이어 단위 `index.ts`(`entities/index.ts`, `features/index.ts`, `widgets/index.ts`) 금지. 슬라이스 외부에서는 슬라이스 루트 `index.ts` 를 통해서만 import 하고(`@/entities/post`), 내부 세그먼트 직접 import(`@/entities/post/ui`) 를 피한다. 내부 전용 코드는 export 하지 않는다.

**API / 데이터 페칭 / 에러 핸들링**

- 서버·클라이언트 요청 모두 `@/shared/api` 의 `API` 인스턴스(`packages/api-client` 구현체)를 사용한다.
- `API.get<Post>()` 등은 래퍼가 벗겨진 `Post` 를 직접 반환하므로, 호출부에서 `.data` 를 다시 꺼내지 않는다.
- API 함수 접두어: 읽기 `get~`, 생성 `create~`, 수정 `update~`, 삭제 `delete~`
- Query(GET)는 `isLoading`, `isError` 직접 분기 대신 `useSuspenseQuery`(권장) 또는 `useQuery` + `throwOnError` 로 선언적 처리한다.
- 공용 상태 UI와 에러 바운더리는 모두 `@/shared/ui` 에서 import 한다: 로딩 `SuspenseView`, 에러 `ErrorView`, 빈 상태 `NoDataView`, 에러 바운더리 `QueryErrorBoundary`
- Mutation(POST/PUT/DELETE)은 `useMutation` 의 `onError` 에서 상황에 맞는 토스트를 노출한다.

**인증 / 환경 판별**

- Capacitor 네이티브 앱 환경 판별은 `isMobile`(`shared/utils`), 뷰포트 기준 판별은 `useBreakpoint` 의 `isMobileSize` 를 사용한다.
- 웹 토큰은 쿠키에 저장하고 `proxy.ts` 에서 검사한다(user-agent 기준 모바일 제외). 모바일 앱은 백그라운드 종료 시 쿠키 소실 이슈가 있으므로 Capacitor 보안 저장소 API 를 사용하고 request interceptor 에서 검사한다.

## 4. 금지 구역

- `apps/web/ios/App/App.xcodeproj/project.pbxproj` 를 직접 편집하지 않는다. iOS 버전은 Xcode UI 에서 변경한다.
- `.env*`, `apps/web/android/local.properties`, `*.keystore` 를 커밋하지 않는다. 비밀값을 코드, 문서, 커밋 메시지에 적지 않는다.
- 배포용 Capacitor 동기화(`sync:*:dev`, `sync:*:prod`)를 실행하지 않는다. 로컬 테스트는 `sync:*:local-dev` 만 사용한다. 배포는 사람이 수행한다.

## 5. 작업 원칙

**작업 전**

- `git status` 로 작업 트리 상태를 먼저 확인한다. 사용자의 미커밋 변경이 있으면 그것과 이번 작업을 구분한다.
- 관련 컴포넌트, API, 훅, 타입, 기존 구현을 먼저 탐색한 뒤 작업한다.
- 구현 방향이 불명확하거나 요구사항에 모순이 있으면 가정하지 말고 사용자에게 확인한다.

**작업 중**

- 기존 코드의 문제를 발견해도 현재 작업과 무관하면 고치지 말고 보고만 한다.
- 새 라이브러리나 의존성을 추가하기 전에 기존 패키지로 해결 가능한지 확인하고 사용자 승인을 받는다.
- 사용자가 작성한 미커밋 변경을 임의로 수정하거나 되돌리지 않는다.

**작업 후**

- `git diff` 로 변경 내용을 확인한다.
- 검사가 실패하면 기존 코드의 문제인지 이번 변경 때문인지 구분해서 보고한다.
- 사용자의 요청 없이 커밋, 푸시, PR 생성·병합을 수행하지 않는다.

## 6. 이슈 / 브랜치 / 커밋 / PR

아래 순서로 진행한다. 이미 이슈나 브랜치가 있으면 해당 단계를 재사용한다. GitHub에 생성 혹은 수정하기 전에 사용자에게 내용을 보여주고 확인을 받는다.

**1) 중복 이슈 확인**

이슈를 새로 만들기 전에 동일하거나 유사한 open 이슈가 있는지 확인한다. 있으면 번호와 내용을 공유한 뒤 사용자 판단을 받는다.

**2) 작업 유형 판별**

| 유형                | GitHub label | branch 접두사 | 작업 라벨    |
| ------------------- | ------------ | ------------- | ------------ |
| 기능 추가           | `feature`    | `feat`        | `[FEAT]`     |
| 버그 수정           | `bug`        | `fix`         | `[FIX]`      |
| 리팩터링            | `refactor`   | `refactor`    | `[REFACTOR]` |
| 문서 수정           | `docs`       | `docs`        | `[DOCS]`     |
| 설정/빌드/기타 작업 | `chore`      | `chore`       | `[CHORE]`    |
| 테스트 추가/수정    | `test`       | `test`        | `[TEST]`     |

**3) 이슈 작성**

- 템플릿은 기능 추가면 `feature_request.md`, 버그면 `bug_report.md` 를 사용한다. 그 외 유형(`docs`, `chore`, `refactor`, `test`)은 가장 가까운 템플릿을 선택한다.
- 본문은 한국어로 쓰고 템플릿의 섹션 구조를 유지한다.
- 제목은 `[작업라벨] 작업 요약` 형식을 쓴다.

**4) 브랜치**

- 기준 브랜치는 `origin/develop`. 최신 상태를 가져온 뒤 작업 브랜치를 생성한다.
- 이름은 `<접두사>/#<이슈번호>-<요약>` 형식을 쓴다. 예: `feat/#432-스티키-배너-추가`

**5) 커밋**

Conventional Commits 를 따른다. `commitlint` 가 검사하며 허용 type 은 다음과 같다.

`build, chore, ci, docs, feat, fix, perf, refactor, revert, style, test, hotfix`

**6) Pull Request**

- 본문은 한국어로 쓰고 `.github/PULL_REQUEST_TEMPLATE.md` 의 섹션 구조를 유지한다.
- 제목은 `[작업라벨/#이슈번호] 작업 요약` 형식을 쓴다. 예: `[REFACTOR/#320] 인증 흐름 단순화`
- 이슈번호는 브랜치 이름에 포함된 번호와 일치해야 하고, 요약은 이슈 제목과 의미가 맞아야 한다.

## 7. 완료 기준

아래가 모두 통과해야 작업이 끝난 것으로 본다.

```bash
pnpm lint      # error 0
pnpm format    # 통과
```

- 네이티브(`ios/`, `android/`) 또는 Capacitor 설정을 변경했다면 에뮬레이터/실기기 확인이 필요하다. 코드 검사만으로 완료로 보지 않는다.
- 레이아웃, safe-area, 웹뷰 렌더링 영역 변경은 lint 로 검증되지 않는다. 실제 화면을 확인한다.
- 실패한 검사나 건너뛴 단계는 숨기지 말고 그대로 보고한다.
