import { getCollection, type CollectionEntry } from 'astro:content';
import { getRelativeLocaleUrl } from 'astro:i18n';
import { site } from '../config/site';
import { locales, type Locale } from '../i18n/ui';

export const href = (lang: Locale, path = '/') => getRelativeLocaleUrl(lang, path);
export const otherLocale = (lang: Locale): Locale => (lang === 'en' ? 'ko' : 'en');

/** [...lang] 라우트 매개변수. 영어는 접두사가 없다. */
export const langParam = (lang: Locale) => (lang === 'en' ? undefined : lang);
export const localePaths = () =>
  locales.map((lang) => ({ params: { lang: langParam(lang) }, props: { lang } }));

export async function getGames() {
  const games = await getCollection('games', ({ data }) => data.published);
  return games.sort((a, b) => a.data.order - b.data.order);
}

/** 문서 ID를 나눈다. 소식은 `<locale>/<slug>`, 법적 문서는 `<slug>/<locale>`이다. */
export function parseDocId(entry: CollectionEntry<'news'> | CollectionEntry<'legal'>) {
  const [first, second] = entry.id.split('/') as [string, string];
  const [slug, lang] = entry.collection === 'news' ? [second, first] : [first, second];
  return { slug, lang: lang as Locale };
}

export async function getNews(lang: Locale) {
  const posts = await getCollection('news', (e) => e.data.published && parseDocId(e).lang === lang);
  return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

export const getLegal = (lang: Locale) =>
  getCollection('legal', (e) => e.data.published && parseDocId(e).lang === lang);

export async function legalPaths(slug: 'privacy' | 'terms') {
  const docs = await getCollection('legal', (e) => e.data.published && parseDocId(e).slug === slug);
  const available = docs.map((doc) => parseDocId(doc).lang);
  return docs.map((doc) => {
    const { lang } = parseDocId(doc);
    return { params: { lang: langParam(lang) }, props: { lang, doc, available } };
  });
}

export const platformNames = {
  crazygames: 'CrazyGames',
  'google-play': 'Google Play',
  'app-store': 'App Store',
  steam: 'Steam',
} as const;

/** 게임 메뉴가 향할 주소. 0개면 없음, 1개면 상세, 2개부터 목록. */
export async function getGamesHref(lang: Locale) {
  const games = await getGames();
  if (games.length === 0) return undefined;
  return href(lang, games.length === 1 ? `/games/${games[0]!.id}/` : '/games/');
}

export const hasContact = Object.values(site.contacts).some(Boolean);

const docOrder = ['support', 'privacy', 'terms', 'account-deletion'];

/** 게임과 문서 종류는 머리말에서, 언어는 폴더 이름에서 읽는다. */
export function parseGameDoc({ id, data }: CollectionEntry<'gameDocs'>) {
  return { game: data.game.id, slug: data.type, lang: id.split('/')[0] as Locale };
}

export async function getGameDocs(game: string) {
  const docs = await getCollection('gameDocs', (e) => e.data.published && parseGameDoc(e).game === game);
  const rank = (e: CollectionEntry<'gameDocs'>) => docOrder.indexOf(parseGameDoc(e).slug);
  return docs.sort((a, b) => rank(a) - rank(b));
}
