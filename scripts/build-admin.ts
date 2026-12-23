// 웹에 올릴 편집 화면을 dist/admin/에 만든다. `npm run build` 다음에 실행한다.
// GitHub Pages는 응답 헤더를 바꿀 수 없어 보안 정책(CSP)을 meta 태그로 넣는다.
import { cpSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { cmsDist, html, scripts } from '../cms/page.ts';

const out = 'dist/admin';

// GitHub, 편집 화면 부속 파일(unpkg), 글꼴(jsdelivr) 외에는 연결을 막는다.
const csp = [
  "default-src 'none'",
  "script-src 'self' https://unpkg.com",
  "style-src 'self' 'unsafe-inline'",
  "font-src 'self' https://cdn.jsdelivr.net",
  "img-src 'self' blob: data: https://*.githubusercontent.com",
  'media-src blob:',
  'frame-src blob:',
  'worker-src blob:',
  'manifest-src blob:',
  "connect-src 'self' blob: data: https://unpkg.com https://api.github.com https://www.githubstatus.com",
  "base-uri 'none'",
  "form-action 'none'",
].join('; ');

const page = html.replace(
  '<head>',
  `<head>\n    <meta http-equiv="Content-Security-Policy" content="${csp}" />\n    <meta name="referrer" content="no-referrer" />`,
);

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
for (const path of ['sveltia-cms.js', 'chunks']) {
  cpSync(cmsDist + path, `${out}/${path}`, { recursive: true, filter: (file) => !file.endsWith('.map') });
}
const files = { ...scripts, 'index.html': page };
for (const [name, content] of Object.entries(files)) writeFileSync(`${out}/${name}`, content);
console.log(`편집 화면을 ${out}/에 만들었습니다.`);
