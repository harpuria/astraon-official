# 01 · Sitemap / Information Architecture

## MVP 라우트
| 경로(EN) | KO 경로 | 기본 공개 범위 |
|---|---|---|
| / | /ko/ | Home |
| /games/ | /ko/games/ | 게임 목록 |
| /games/gods-dilemma/ | /ko/games/gods-dilemma/ | 첫 작품 소개 |
| /studio/ | /ko/studio/ | 회사 소개 |
| /contact/ | /ko/contact/ | 문의 안내 (실제 연락 수단 확인 필요) |
| 404 | 언어별 안내 또는 공통 404 | 오류 페이지 |

## 준비 후 공개
| 경로 | 공개 조건 |
|---|---|
| /news/ | 실제 공개 가능한 소식이 1개 이상 |
| /news/[slug]/ | 해당 글 공개 처리 |
| /games/[slug]/support/ | 검증된 지원 경로·FAQ |
| /games/[slug]/privacy/ | 운영자 승인된 게임별 개인정보처리방침 |
| /privacy/ | 운영자 승인된 사이트용 개인정보처리방침 |
| /terms/ | 운영자 승인된 이용약관 |
| /press/ | 배포 가능한 게임 및 회사 공식 로고/미디어 키트 |
| /careers/ | 실제 채용 계획 있을 때 |

KO 페이지는 대응되는 /ko/ 접두사, 일본어 /ja/는 향후 추가. 리다이렉트, trailing slash 정책 및 언어별 URL 일관성을 유지하며, 존재하지 않는 번역 페이지에 링크하지 않는다.

## 메뉴
- Desktop: [Astraon 로고→Home] | Games · Studio · News(공개 시) | Contact · EN/KO
- Mobile: 로고 + 메뉴 버튼, 열기/닫기/포커스/현재 페이지 표시.
- Footer: 로고, 활성 메뉴, 공개된 지원/법적 문서, 언어 링크. SNS와 스토어 링크는 실제 확인된 경우에만 표시.

## 핵심 사용자 흐름
- 신규 방문자: Home → Explore our games → 게임 상세 → 확인된 플레이 링크(없으면 개발 중 표시).
- 기존 플레이어: Games → 게임 상세 → Support(공개 시).
- 협력사: Home → Studio → Contact → 실제 문의 수단.
- 언어 전환: 현재 페이지에 대응하는 번역 페이지, 없으면 언어별 게임 목록/홈으로 안내.

## 구현 범위 밖
로그인, 회원관리, 결제, 게임 빌드/임베드, 자체 LiveOps 콘솔, 자동 마케팅, 실제 뉴스 발송 및 유료 서비스 연결.
