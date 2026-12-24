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

/** 문서 ID `<locale>/<slug>`를 나눈다. */
export function parseDocId(entry: CollectionEntry<'news'> | CollectionEntry<'legal'>) {
  const [lang, slug] = entry.id.split('/') as [Locale, string];
  return { slug, lang };
}

export async function getNews(lang: Locale) {
  const posts = await getCollection('news', (e) => e.data.published && parseDocId(e).lang === lang);
  return posts.sort((a, b) => b.data.publishedAt.getTime() - a.data.publishedAt.getTime());
}

type LegalType = CollectionEntry<'legal'>['data']['type'];
export type LegalStatus = 'draft' | 'past' | 'current' | 'upcoming';

/**
 * 한 문서의 개정판을 시행일이 늦은 순서로 돌려준다. 시행일이 없는 초안은 개정판이 하나도 없을 때만 나온다.
 * main은 `/privacy/` 같은 대표 주소에 보여 줄 개정판이다.
 */
export async function getLegalVersions(type: LegalType, lang: Locale) {
  const docs = await getCollection('legal', (e) => e.data.type === type && parseDocId(e).lang === lang);
  const all = docs.map((doc) => {
    const date = doc.data.effectiveDate?.toISOString().slice(0, 10);
    if (parseDocId(doc).slug !== `${type}-${date ?? 'draft'}`) {
      throw new Error(`파일 이름과 종류, 시행일이 다릅니다: src/content/legal/${doc.id}.md`);
    }
    return { doc, date };
  });
  const dated = all.filter((v) => v.date).sort((a, b) => b.date!.localeCompare(a.date!));
  const shown = dated.length > 0 ? dated : all;
  // 한국 날짜 기준. 시행일이 되면 매일 도는 배포(pages.yml)가 화면을 바꾼다.
  const today = new Date(Date.now() + 9 * 60 * 60 * 1000).toISOString().slice(0, 10);
  const current = dated.find((v) => v.date! <= today);
  const main = current ?? shown.at(-1);
  return shown.map(({ doc, date }) => {
    const status: LegalStatus = !date
      ? 'draft'
      : date > today
        ? 'upcoming'
        : date === current?.date
          ? 'current'
          : 'past';
    const isMain = doc === main?.doc;
    return { doc, date, status, isMain, path: isMain ? `/${type}/` : `/${type}/${date}/` };
  });
}
export type LegalVersion = Awaited<ReturnType<typeof getLegalVersions>>[number];

/** 푸터와 게임 상세에 연결할 문서 */
export async function getLegal(lang: Locale) {
  const versions = await Promise.all((['privacy', 'terms'] as const).map((t) => getLegalVersions(t, lang)));
  return versions.flat().filter((v) => v.isMain);
}

export async function legalPaths(type: LegalType) {
  const byLocale = await Promise.all(
    locales.map(async (lang) => ({ lang, versions: await getLegalVersions(type, lang) })),
  );
  return byLocale.flatMap(({ lang, versions }) =>
    versions.map((version) => ({
      params: { lang: langParam(lang), date: version.isMain ? undefined : version.date },
      props: {
        lang,
        version,
        versions,
        available: byLocale.filter((l) => l.versions.some((v) => v.path === version.path)).map((l) => l.lang),
      },
    })),
  );
}

export const platformNames = {
  crazygames: 'CrazyGames',
  'google-play': 'Google Play',
  'app-store': 'App Store',
  steam: 'Steam',
} as const;

/** 첫 페이지 안에서 메뉴로 이동하는 위치 */
export const sections = ['games', 'studio', 'contact'] as const;
export const sectionHref = (lang: Locale, section: (typeof sections)[number]) => `${href(lang)}#${section}`;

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
