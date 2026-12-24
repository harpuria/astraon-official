// 소개 문구는 src/content/copy/의 JSON에 있고 CMS(/admin/)에서 고친다. 여기에는 메뉴와 버튼 이름만 둔다.
import enContact from '../content/copy/en/contact.json';
import enGames from '../content/copy/en/games.json';
import enHome from '../content/copy/en/home.json';
import enPress from '../content/copy/en/press.json';
import enStudio from '../content/copy/en/studio.json';
import koContact from '../content/copy/ko/contact.json';
import koGames from '../content/copy/ko/games.json';
import koHome from '../content/copy/ko/home.json';
import koPress from '../content/copy/ko/press.json';
import koStudio from '../content/copy/ko/studio.json';

export const locales = ['en', 'ko'] as const;
export type Locale = (typeof locales)[number];

const en = {
  siteName: 'Astraon',
  skip: 'Skip to content',
  menu: 'Menu',
  mainNav: 'Main',
  footerNav: 'Footer',
  switchLanguage: '한국어',
  nav: {
    home: 'Astraon home',
    games: 'Games',
    studio: 'Studio',
    news: 'News',
    contact: 'Contact',
  },
  home: enHome,
  games: {
    ...enGames,
    view: 'View game',
    all: 'All games',
    previous: 'Previous game',
    next: 'Next game',
    about: 'About the game',
    status: 'Status',
    genre: 'Genre',
    features: 'Features',
    platforms: 'Platforms',
    playOn: (platform: string) => `Play on ${platform}`,
    viewOn: (platform: string) => `View on ${platform}`,
    docs: 'Support and policies',
    relatedNews: 'Related news',
    sample: 'Example data, not a real release',
    screenshots: 'Images',
    trailer: 'Watch the trailer',
    conceptArt: 'Concept artwork',
    statuses: {
      'in-development': 'In development',
      'coming-soon': 'Coming soon',
      released: 'Released',
      archived: 'Archived',
    },
  },
  studio: enStudio,
  contact: {
    ...enContact,
    channel: 'Contact',
    general: 'General',
    business: 'Business',
    support: 'Game support',
  },
  press: {
    ...enPress,
    about: 'About Astraon',
    logos: 'Logos',
    logoNames: { light: 'For light backgrounds', dark: 'For dark backgrounds', icon: 'Icon' },
    games: 'Games',
    download: 'Download PNG',
    contact: 'Press contact',
  },
  operator: {
    name: 'Business name',
    representative: 'Representative',
    registrationNumber: 'Business registration no.',
    mailOrderNumber: 'Mail-order business no.',
    address: 'Address',
    phone: 'Phone',
  },
  legal: {
    notInForce:
      'Not in effect yet. We will announce the effective date on this page before our first game launches.',
    versions: 'Version by effective date',
    effective: (date: string) => `Effective ${date}`,
    past: 'This is a previous version.',
    upcoming: (date: string) => `This version takes effect on ${date}.`,
    announced: (date: string) => `A new version takes effect on ${date}.`,
    viewCurrent: 'View the current version',
    viewUpcoming: 'View the new version',
    statuses: { draft: '', past: '', current: 'Current', upcoming: 'Upcoming' },
  },
  news: { heading: 'News', all: 'All news' },
  notFound: {
    title: 'Page not found',
    body: 'The page you are looking for does not exist or has moved.',
    home: 'Go to home',
  },
};

const ko: typeof en = {
  siteName: '아스트라온',
  skip: '본문으로 바로가기',
  menu: '메뉴',
  mainNav: '주 메뉴',
  footerNav: '하단 메뉴',
  switchLanguage: 'English',
  nav: {
    home: '아스트라온 홈',
    games: '게임',
    studio: '스튜디오',
    news: '소식',
    contact: '문의',
  },
  home: koHome,
  games: {
    ...koGames,
    view: '게임 자세히 보기',
    all: '전체 게임',
    previous: '이전 게임',
    next: '다음 게임',
    about: '게임 소개',
    status: '상태',
    genre: '장르',
    features: '특징',
    platforms: '플랫폼',
    playOn: (platform: string) => `${platform}에서 플레이`,
    viewOn: (platform: string) => `${platform}에서 보기`,
    docs: '지원 및 정책',
    relatedNews: '관련 소식',
    sample: '실제 출시작이 아닌 예시 데이터',
    screenshots: '이미지',
    trailer: '트레일러 보기',
    conceptArt: '콘셉트 아트',
    statuses: {
      'in-development': '개발 중',
      'coming-soon': '출시 예정',
      released: '출시',
      archived: '서비스 종료',
    },
  },
  studio: koStudio,
  contact: {
    ...koContact,
    channel: '문의',
    general: '일반 문의',
    business: '사업 문의',
    support: '게임 지원',
  },
  press: {
    ...koPress,
    about: '아스트라온 소개',
    logos: '로고',
    logoNames: { light: '밝은 배경용', dark: '어두운 배경용', icon: '아이콘' },
    games: '게임',
    download: 'PNG 내려받기',
    contact: '언론 및 제휴 문의',
  },
  operator: {
    name: '상호',
    representative: '대표자',
    registrationNumber: '사업자등록번호',
    mailOrderNumber: '통신판매업 신고번호',
    address: '주소',
    phone: '전화번호',
  },
  legal: {
    notInForce: '아직 시행 전입니다. 첫 게임을 출시하기 전에 이 페이지에서 시행일을 알립니다.',
    versions: '시행일별 개정판',
    effective: (date: string) => `시행일: ${date}`,
    past: '이전 개정판입니다.',
    upcoming: (date: string) => `${date}부터 시행하는 개정판입니다.`,
    announced: (date: string) => `${date}부터 새 개정판을 시행합니다.`,
    viewCurrent: '현재 개정판 보기',
    viewUpcoming: '새 개정판 보기',
    statuses: { draft: '', past: '', current: '시행 중', upcoming: '시행 예정' },
  },
  news: { heading: '소식', all: '전체 소식' },
  notFound: {
    title: '페이지를 찾을 수 없습니다',
    body: '요청하신 페이지가 없거나 주소가 바뀌었습니다.',
    home: '홈으로 이동',
  },
};

export const ui = { en, ko };
