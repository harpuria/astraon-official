# Astraon 공식 홈페이지

Astro 정적 사이트. 영어는 `/`, 한국어는 `/ko/`입니다. 설계 문서와 이미지 원본은 `astraon-website-kit/`에 있으며 수정하지 않습니다.

## 명령

Node 22.23.4 이상과 npm이 필요합니다.

| 명령                              | 하는 일                                                 |
| --------------------------------- | ------------------------------------------------------- |
| `npm ci`                          | 의존성 설치                                             |
| `npm run dev`                     | 로컬 개발 서버                                          |
| `npm run check`                   | 타입 검사                                               |
| `npm run build`                   | 타입 검사 후 `dist/` 생성                               |
| `npm run build:admin`             | 웹 편집 화면을 `dist/admin/`에 추가 (build 다음에 실행) |
| `npm run preview`                 | 빌드 결과 확인                                          |
| `npx playwright install chromium` | 테스트용 브라우저 설치 (처음 한 번)                     |
| `npm test`                        | `dist/` 대상 브라우저·접근성 테스트 (먼저 build 실행)   |
| `npm run format`                  | 코드 정리                                               |
| `npm run release:check`           | 공개 전 미확정 항목 확인. 남아 있으면 실패              |
| `npm run assets:brand`            | 키트 로고에서 사이트용 로고·파비콘 재생성               |

## 콘텐츠 수정

### 편집 화면(CMS)

[Sveltia CMS](https://sveltiacms.app/)로 파일을 직접 열지 않고 고칩니다. 내 컴퓨터에서는 `npm run dev`로, 웹에서는 배포한 사이트의 `/admin/`에서 엽니다. `npm run build`의 결과에는 들어가지 않고, 배포할 때 `npm run build:admin`이 더합니다.

**내 컴퓨터에서 편집**

1. `npm run dev`를 실행하고 Chrome이나 Edge에서 `http://localhost:4321/admin/`을 엽니다. Safari와 Firefox에서는 쓸 수 없습니다.
2. "로컬 저장소로 작업"을 누르고 이 프로젝트 폴더를 고른 뒤 편집을 허용합니다.
3. 고친 뒤 "저장"을 누르면 파일이 바로 바뀝니다. 사이트 화면은 `http://localhost:4321/`에서 확인합니다.

**웹에서 편집** (GitHub Pages 배포 후)

1. GitHub에서 [세분화된 액세스 토큰](https://github.com/settings/personal-access-tokens/new)을 만듭니다. 저장소는 `astraon-official` 하나만 고르고 권한은 Contents를 Read and write로, 만료일은 짧게 정합니다.
2. 사이트의 `/admin/`에서 "액세스 토큰으로 로그인"을 누르고 토큰을 넣습니다. 토큰은 그 브라우저에 저장되므로 공용 컴퓨터에서는 쓰지 않습니다.
3. 저장하면 `main`에 바로 커밋되고, 검사를 통과하면 사이트가 다시 배포됩니다.
4. 내 컴퓨터에서 이어서 작업하기 전에 `git pull`을 실행합니다.

- 게임, 소식, 게임별 문서와 홈, 게임 목록, 스튜디오, 문의, 프레스 키트 문구를 고칠 수 있습니다.
- 새 게임은 "사이트에 공개"를 켜야 보입니다. 주소는 영어 이름으로 정해지며, 저장하기 전에 오른쪽 "슬러그"에서 바꿀 수 있습니다.
- 메뉴와 버튼 이름, 도메인, 이메일, 승인 상태, 아스트라온 약관과 개인정보처리방침은 편집 화면에 없습니다. 아래 파일에서 고칩니다.
- 저장한 내용은 되돌리기 이력이 남지 않습니다. 이력을 남기려면 Git으로 커밋합니다.
- 화면을 여는 데 인터넷 연결이 필요합니다. 글꼴과 한국어 화면 문구를 외부 CDN에서 받습니다.
- 편집 항목은 `cms/config.ts`에 있으며 `src/content.config.ts`의 형식과 맞춰야 합니다.

### 파일 위치

- **소개 문구:** `src/content/copy/<en|ko>/<home|games|studio|contact|press>.json`
- **메뉴와 버튼 이름:** `src/i18n/ui.ts`
- **게임:** `src/content/games/<slug>.json`. 파일을 추가하고 `published: true`로 두면 목록과 상세 페이지가 생깁니다. 두 개 이상이면 카드 그리드로 바뀝니다. 특징, 플랫폼 링크, 스크린샷, 트레일러는 값이 있을 때만 표시됩니다.
- **게임별 문서:** `src/content/game-docs/<en|ko>/<slug>-<support|privacy|terms|account-deletion>.md`. 있는 문서만 게임 상세에 링크됩니다. 출시했거나 출시 예정인 게임은 지원과 개인정보처리방침이 필수이며, 계정 기능이 있으면 계정 삭제 안내도 필요합니다.
- **소식:** `src/content/news/<en|ko>/<slug>.md`. 공개 글이 생기면 메뉴, 목록, 홈의 최근 소식이 자동으로 나타납니다. 한 언어만 있어도 됩니다. 머리말에 `game: <slug>`를 넣으면 게임 상세에도 표시됩니다.
- **법적 문서:** `src/content/legal/privacy/en.md`, `terms/ko.md` 형식. 승인된 문서만 공개합니다. 쿠키, 분석 도구, 문의 양식, 외부 서비스를 추가하면 개인정보처리방침도 함께 고칩니다. 개인정보처리방침과 이용약관은 게임과 웹사이트에 함께 적용되는 통합본입니다. 공개 전에 `{{ }}` 빈칸을 채우고 실제 서비스와 맞지 않는 항목은 지웁니다.
- **도메인, 이메일, SNS, 승인 상태:** `src/config/site.ts`

소식 머리말:

```yaml
---
title: 제목
excerpt: 요약
publishedAt: 2027-01-15
published: true
---
```

법적 문서는 `title`, `description`, `published`를 씁니다. 해당 콘텐츠가 없는 동안 빌드에 나오는 `collection "news" ... is empty` 경고는 정상입니다.

## 언어

첫 화면(`/`)에 처음 들어온 방문자는 브라우저 언어가 한국어면 `/ko/`로, 그 외에는 영어로 봅니다. 방문자가 언어를 직접 바꾸면 그 선택을 브라우저에 기억합니다. 다른 페이지는 주소에 있는 언어 그대로 엽니다.

## 상태에 따라 바뀌는 구조

| 상태               | 결과                                                                               |
| ------------------ | ---------------------------------------------------------------------------------- |
| 공개 게임 0개      | 게임 메뉴, 홈 게임 섹션, `/games/`, `/press/`가 사라지고 홈 버튼이 스튜디오로 연결 |
| 공개 게임 1개      | 게임 메뉴와 홈 버튼이 게임 상세로 바로 연결                                        |
| 공개 게임 2개 이상 | 게임 목록으로 연결                                                                 |
| 이메일 미확정      | 메뉴에서 문의를 숨김. `/contact/` 주소는 유지                                      |

## 공개 전 확인

`officialOrigin`이 비어 있으면 모든 페이지가 `noindex`이고 `robots.txt`가 수집을 막습니다. 값을 넣으면 canonical, hreflang, OG 이미지, sitemap이 켜집니다. 이때 초기 상태를 검사하는 테스트(색인 차단, 외부 링크·소식·법적 문서 없음)도 새 상태에 맞게 고쳐야 합니다.

- [x] 로고와 이미지 사용 승인 (2026-12-23)
- [ ] 도메인: `astraon.dev` 등록 예정
- [ ] 공식 이메일
- [ ] EN/KO 문구
- [ ] 예시 게임 2개와 게임별 예시 문서(`sample: true`)를 실제 내용으로 교체하거나 비공개 처리. 스토어 링크는 각 플랫폼 첫 화면으로 연결된 예시
- [ ] 개인정보처리방침과 이용약관: 비공개 초안의 `{{ }}` 빈칸을 채우고 법률 검토 후 `published: true`
- [ ] `npm run release:check` 통과 후 배포 승인

## 에셋

| 파일                                    | 상태                                        |
| --------------------------------------- | ------------------------------------------- |
| `src/assets/brand/wordmark-*.png`       | AI 생성 시안에서 여백만 자른 파일. 승인됨   |
| `public/*.png`                          | 심볼 시안을 크기만 줄인 아이콘. 승인됨      |
| `src/assets/art/hero-space.png`         | 콘셉트 일러스트 시안                        |
| `src/assets/art/gods-dilemma-cover.png` | 콘셉트 아트. 실제 게임 화면이 아님          |
| Pretendard 1.3.9                        | SIL OFL 1.1, `public/licenses/`에 전문 포함 |

어두운 배경용 로고는 불투명 네이비 배경이라 푸터에서 `mix-blend-lighten`으로 합성합니다. 투명 원본을 받으면 이 클래스를 지웁니다.
