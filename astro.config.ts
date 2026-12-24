import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { cms } from './cms/integration.ts';
import { site } from './src/config/site.ts';

export default defineConfig({
  output: 'static',
  // 도메인을 연결하기 전 GitHub Pages 주소(/astraon-official/)에서도 링크가 맞도록 배포할 때 정한다.
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  // 도메인이 확정되기 전에는 site와 sitemap을 만들지 않는다.
  site: site.officialOrigin ?? undefined,
  integrations: [
    cms(),
    ...(site.officialOrigin
      ? [
          sitemap({
            // 옛 주소와 이전 개정판은 뺀다.
            filter: (page) => !/\/(studio|games|contact|(privacy|terms)\/[\d-]+)\/$/.test(page),
            i18n: { defaultLocale: 'en', locales: { en: 'en', ko: 'ko' } },
          }),
        ]
      : []),
  ],
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
