import { z } from 'astro/zod';

const httpsUrl = z.url({ protocol: /^https$/ });

const schema = z.object({
  officialOrigin: httpsUrl.nullable(),
  contacts: z.object({
    general: z.email().nullable(),
    business: z.email().nullable(),
    support: z.email().nullable(),
  }),
  socials: z.array(z.object({ label: z.string(), url: httpsUrl })),
  approvals: z.object({
    logo: z.boolean(),
    artwork: z.boolean(),
    copy: z.boolean(),
    legal: z.boolean(),
  }),
});

/**
 * 운영자가 확정하는 값. 미확정이면 null / 빈 배열 / false로 두며, 그동안 화면에 노출되지 않는다.
 * 공개 전에 `npm run release:check`로 빠진 항목을 확인한다.
 */
export const site = schema.parse({
  // astraon.dev 등록 예정. 등록이 끝나면 'https://astraon.dev'를 넣는다. 값이 생기면 색인 허용, canonical, hreflang, sitemap이 켜진다.
  officialOrigin: null,
  contacts: {
    general: null,
    business: null,
    support: null,
  },
  socials: [],
  approvals: {
    logo: true,
    artwork: true,
    copy: false,
    legal: false,
  },
});
