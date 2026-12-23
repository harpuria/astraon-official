import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'astro/config';
import { cms } from './cms/integration.ts';
import { site } from './src/config/site.ts';

export default defineConfig({
  output: 'static',
  trailingSlash: 'always',
  // 도메인이 확정되기 전에는 site와 sitemap을 만들지 않는다.
  site: site.officialOrigin ?? undefined,
  integrations: [
    cms(),
    ...(site.officialOrigin
      ? [sitemap({ i18n: { defaultLocale: 'en', locales: { en: 'en', ko: 'ko' } } })]
      : []),
  ],
  i18n: {
    locales: ['en', 'ko'],
    defaultLocale: 'en',
    routing: { prefixDefaultLocale: false },
  },
  vite: { plugins: [tailwindcss()] },
});
