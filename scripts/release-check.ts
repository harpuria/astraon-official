// 공개 배포 전 필수 확인 항목이 비어 있으면 실패한다.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { site } from '../src/config/site.ts';

const labels = {
  logo: '정식 로고 승인',
  artwork: '이미지 사용 승인',
  copy: 'EN/KO 문구 승인',
  legal: '법적 문서 최종 검토 승인',
} as const;

const missing: string[] = [];
if (!site.officialOrigin) missing.push('실제 도메인 (officialOrigin)');
if (!Object.values(site.contacts).some(Boolean)) missing.push('공식 이메일 (contacts)');
const operatorLabels = {
  address: '사업장 주소',
  phone: '전화번호',
  mailOrderNumber: '통신판매업 신고번호',
} as const;
for (const [key, label] of Object.entries(operatorLabels)) {
  if (!site.operator[key as keyof typeof operatorLabels]) missing.push(`${label} (operator.${key})`);
}
for (const [key, label] of Object.entries(labels)) {
  if (!site.approvals[key as keyof typeof labels]) missing.push(`${label} (approvals.${key})`);
}

const games = 'src/content/games';
for (const file of readdirSync(games).filter((name) => name.endsWith('.json'))) {
  const game = JSON.parse(readFileSync(`${games}/${file}`, 'utf8'));
  if (!game.published) continue;
  if (game.sample) missing.push(`예시 게임이 공개 상태 (${games}/${file})`);
  if (game.status === 'in-development') continue;
  // 스토어 등록에 필요한 지원 페이지. 개인정보 처리방침은 공용(/privacy/)을 쓰며 아래에서 확인한다.
  for (const slug of ['support']) {
    for (const lang of ['en', 'ko']) {
      const doc = `src/content/game-docs/${lang}/${file.replace('.json', '')}-${slug}.md`;
      const text = existsSync(doc) ? readFileSync(doc, 'utf8') : '';
      if (!/^published: true$/m.test(text)) missing.push(`게임 필수 문서 없음 (${doc})`);
      else if (!game.sample && /^sample: true$/m.test(text)) missing.push(`예시 문서가 공개 상태 (${doc})`);
    }
  }
}

for (const slug of ['privacy', 'terms']) {
  for (const lang of ['en', 'ko']) {
    const folder = `src/content/legal/${lang}`;
    // 이름이 시행일로 끝나므로 마지막이 가장 새 개정판이다.
    const name = readdirSync(folder)
      .filter((f) => new RegExp(`^${slug}-\\d{4}-\\d{2}-\\d{2}\\.md$`).test(f))
      .sort()
      .at(-1);
    if (!name) missing.push(`시행일을 정한 개정판 없음 (${folder}/${slug}-<시행일>.md)`);
    const file = `${folder}/${name ?? `${slug}-draft.md`}`;
    const text = readFileSync(file, 'utf8');
    const blanks = text.match(/\{\{.+?\}\}/g)?.length ?? 0;
    if (blanks > 0) missing.push(`빈칸 ${blanks}개 남음 (${file})`);
    if (/^pending:\n/m.test(text)) missing.push(`시행 전에 정할 항목이 남음: pending (${file})`);
  }
}

if (missing.length > 0) {
  console.error(
    `공개 배포 불가: ${missing.length}개 항목 미확정\n${missing.map((m) => `- ${m}`).join('\n')}`,
  );
  process.exit(1);
}
console.log('공개 전 확인 항목이 모두 채워졌습니다.');
