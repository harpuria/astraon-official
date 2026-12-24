import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { cmsConfig } from './config.ts';

/** 편집 화면이 쓰는 스크립트의 위치 */
export const cmsDist = fileURLToPath(new URL('../node_modules/@sveltia/cms/dist/', import.meta.url));

export const html = `<!doctype html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width" />
    <meta name="robots" content="noindex" />
    <title>아스트라온 콘텐츠 관리</title>
    <script src="./setup.js"></script>
  </head>
  <body>
    <script src="./sveltia-cms.js"></script>
    <script src="./guard.js"></script>
    <script src="./start.js"></script>
  </body>
</html>
`;

// 보안 정책(CSP)이 HTML 안의 스크립트를 막으므로 파일로 나눈다.
export const scripts: Record<string, string> = {
  'setup.js': 'window.CMS_MANUAL_INIT = true;\n',
  'guard.js': readFileSync(new URL('./guard.js', import.meta.url), 'utf8'),
  'start.js': `CMS.init({ config: ${JSON.stringify(cmsConfig)} });\n`,
};
