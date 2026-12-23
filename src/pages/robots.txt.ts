import type { APIRoute } from 'astro';

// 도메인이 확정되기 전에는 전체 수집을 막는다.
export const GET: APIRoute = ({ site }) =>
  new Response(
    site
      ? `User-agent: *\nAllow: /\n\nSitemap: ${new URL('sitemap-index.xml', site).href}\n`
      : 'User-agent: *\nDisallow: /\n',
  );
