# 03 · Content Drafts and Models

문구는 UI 구현용 초안이다. 회사 등록 상태, 실주소, 공식 연락처, 실제 게임 출시 상태/상점 링크는 운영자 검토 필요.

## Home
| 항목 | EN | KO |
|---|---|---|
| Title | Where new worlds begin. | 새로운 세계가 시작되는 곳. |
| Subtitle | We make games fueled by curiosity and imagination. | 호기심과 상상력으로 게임을 만듭니다. |
| CTA | Explore our games | 게임 둘러보기 |
| Games heading | Our games | 우리의 게임 |
| Games subheading | Discover what we're building. | 개발 중인 게임을 만나보세요. |
| Game detail CTA | View game | 게임 자세히 보기 |
| Studio headline | Small studio. Big worlds. | 작은 스튜디오, 넓은 세계. |
| Studio text | Astraon creates games that invite players into new worlds and memorable choices. | 아스트라온은 새로운 세계와 기억에 남는 선택을 경험할 수 있는 게임을 만듭니다. |

## Games / Game Detail
- Title EN: God's Dilemma (working title)
- Title KO: 신의 딜레마
- Slug: gods-dilemma
- Status: in-development / In development / 개발 중
- Genre: Choice-based card game / 선택형 카드 게임
- Short EN: Answer the prayers of a medieval world. Every choice shapes the balance of your people.
- Short KO: 중세풍 세계의 청원에 답하세요. 당신의 모든 선택이 백성들의 균형을 바꿉니다.
- Description EN: Become a god faced with the pleas of your people. Weigh faith, prosperity, free will and belief as your decisions steer the fate of the world. Keeping every force in balance is never simple.
- Description KO: 신이 되어 백성들의 청원에 답합니다. 신앙, 번영, 자유의지, 신성극성 사이에서 균형을 고민하며 세계의 운명을 이끄세요. 모든 힘의 균형을 유지하는 일은 결코 쉽지 않습니다.
- 실제 플레이 가능 플랫폼은 검증된 URL이 제공되기 전까지 미표시.
- 커버: 콘셉트 아트. 이미지 캡션 예: "Concept artwork" / "콘셉트 아트".

## Studio
- EN: Astraon is an independent game development studio exploring new worlds through games. We value imagination, meaningful play and the joy of discovery.
- KO: 아스트라온은 게임을 통해 새로운 세계를 탐험하는 독립 게임 개발 스튜디오입니다. 상상력, 의미 있는 플레이, 발견의 즐거움을 중요하게 생각합니다.
- Values: Creativity / Joy / World-building; 창의성 / 즐거움 / 세계 창조.
- CTA: Explore our games / 게임 둘러보기.

## Navigation
| EN | KO |
|---|---|
| Home | 홈 |
| Games | 게임 |
| Studio | 스튜디오 |
| News | 소식 |
| Contact | 문의 |
| Privacy Policy | 개인정보처리방침 |
| Terms | 이용약관 |
| Support | 고객지원 |

## Contact
- EN: Get in touch / For game support, general questions or business inquiries, use the relevant contact channel.
- KO: 문의하기 / 게임 지원, 일반 문의 또는 사업 문의에 맞는 연락처를 이용해 주세요.
- 실제 연락 수단이 확인된 경우에만 안내 문구, 메일 링크를 활성화. 여러 주소가 확인되지 않았다면 인위적으로 구분하지 않는다.

## Recommended Data Model (의사 구조, 구현체에 맞게 검증)
Game:
- slug (고유), title.{en,ko}, summary.{en,ko}, description.{en,ko}
- status: in-development | coming-soon | released | archived
- genre.{en,ko}, coverSrc, coverAlt.{en,ko}, coverKind (concept | official)
- platforms[]: platform ID, localized label, verified URL, public 여부
- screenshots[]: src, alt.{en,ko}, kind, public 여부
- trailerUrl?, supportContent?, privacyContent?
- featured, published, publishedAt? (확정된 날짜만)

News:
- slug, title.{en,ko}, excerpt.{en,ko}, body.{en,ko}
- category, coverSrc?, publishedAt, published

Site config:
- siteName: Astraon / 아스트라온
- officialOrigin?: 실제 도메인
- contacts: general?, business?, support? (확인된 주소만)
- socials[]: 실제 계정만
- defaultLocale: en, supportedLocales: [en, ko]
- approved legal pages, enabled menus

운영 설정에 미확정 값이 있으면 노출하지 말고 최종 보고 단계에서 운영자 확인을 요청한다. 미확정 도메인·연락처·SNS·사업자정보를 임의 기재하지 않는다.
