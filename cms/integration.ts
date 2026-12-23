import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { AstroIntegration } from 'astro';
import { cmsConfig } from './config.ts';

const dist = fileURLToPath(new URL('../node_modules/@sveltia/cms/dist/', import.meta.url));

const html = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <meta name="robots" content="noindex" />
    <title>아스트라온 콘텐츠 관리</title>
    <script>window.CMS_MANUAL_INIT = true;</script>
  </head>
  <body>
    <script src="/admin/sveltia-cms.js"></script>
    <script>CMS.init({ config: ${JSON.stringify(cmsConfig).replaceAll('<', '\\u003c')} });</script>
  </body>
</html>
`;

/**
 * 콘텐츠 편집 화면(/admin/). `npm run dev`에서만 열리고 빌드 결과에는 들어가지 않는다.
 * Astro 페이지로 만들면 저장할 때마다 새로고침되어 저장이 끊길 수 있어 HTML을 그대로 보낸다.
 */
export const cms = (): AstroIntegration => ({
  name: 'astraon-cms',
  hooks: {
    'astro:server:setup': ({ server }) => {
      server.middlewares.use(async (req, res, next) => {
        const path = (req.url ?? '').split('?')[0]!;
        if (path === '/admin') {
          res.writeHead(302, { Location: '/admin/' }).end();
        } else if (path === '/admin/' || path === '/admin/index.html') {
          res.setHeader('Content-Type', 'text/html; charset=utf-8');
          res.end(html);
        } else if (/^\/admin\/(chunks\/(assets\/)?)?[\w.-]+\.js$/.test(path)) {
          const file = join(dist, path.slice('/admin/'.length));
          try {
            const code = await readFile(file);
            res.setHeader('Content-Type', 'text/javascript; charset=utf-8');
            res.end(code);
          } catch {
            next();
          }
        } else {
          next();
        }
      });
    },
  },
});
