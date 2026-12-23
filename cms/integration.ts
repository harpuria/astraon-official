import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { AstroIntegration } from 'astro';
import { cmsDist, html, scripts } from './page.ts';

/**
 * 콘텐츠 편집 화면(/admin/). `npm run dev`에서만 열리고 사이트 빌드 결과에는 들어가지 않는다.
 * 웹에 올릴 편집 화면은 `npm run build:admin`이 따로 만든다.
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
          const file = path.slice('/admin/'.length);
          try {
            const code = scripts[file] ?? (await readFile(join(cmsDist, file)));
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
