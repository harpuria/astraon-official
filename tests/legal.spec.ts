import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { expect, test } from '@playwright/test';

const guard = readFileSync(new URL('../cms/guard.js', import.meta.url), 'utf8');

/** 편집 화면의 저장 전 검사를 실행하고 사용자에게 보인 안내를 돌려준다. */
function save(slug: string, effectiveDate: string | undefined, newRecord: boolean, collection = 'legal') {
  let handler: (event: unknown) => void = () => {};
  const CMS = {
    registerEventListener: (listener: { handler: typeof handler }) => (handler = listener.handler),
  };
  runInNewContext(guard, { CMS, Date });
  const data: Record<string, unknown> = { type: 'privacy', effectiveDate };
  const values: Record<string, unknown> = { collection, slug, newRecord };
  const entry = {
    get: (key: string) => values[key],
    getIn: ([, key]: [string, string]) => data[key],
  };
  try {
    handler({ entry });
  } catch (error) {
    return (error as Error).message;
  }
}

test('편집 화면은 시행된 개정판을 덮어쓰지 못하게 한다', () => {
  // 새 개정판, 초안 수정, 시행 전 개정판 수정은 된다.
  expect(save('privacy-2020-01-01', '2020-01-01', true)).toBeUndefined();
  expect(save('privacy-draft', undefined, false)).toBeUndefined();
  expect(save('privacy-2999-01-01', '2999-01-01', false)).toBeUndefined();
  expect(save('home', undefined, false, 'news')).toBeUndefined();

  expect(save('privacy-2020-01-01', '2020-01-01', false)).toContain('이미 시행된');
  expect(save('privacy-2020-01-01', '2999-01-01', false)).toContain('복제');
  expect(save('privacy-draft', '2999-01-01', false)).toContain('복제');
  expect(save('privacy-2999-01-01-1', '2999-01-01', true)).toContain('이미 있습니다');
});

test('제목과 본문이 화면 가운데에 온다', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const path of ['/ko/privacy/', '/terms/', '/ko/games/gods-dilemma/support/']) {
    await page.goto(path);
    const gaps = await page.locator('main .prose').evaluate((el) => {
      const { left, right } = el.getBoundingClientRect();
      const title = document.querySelector('h1')!.getBoundingClientRect().left;
      return { offset: left - (document.documentElement.clientWidth - right), title: title - left };
    });
    expect(Math.abs(gaps.offset), path).toBeLessThanOrEqual(1);
    expect(Math.abs(gaps.title), path).toBeLessThanOrEqual(1);
  }
});

// 개정판이 2개 이상일 때만 날짜 목록이 나온다. 그 전에는 건너뛴다.
for (const path of ['/ko/privacy/', '/privacy/', '/ko/terms/', '/terms/']) {
  test(`${path}: 날짜를 골라 다른 개정판을 본다`, async ({ page }) => {
    await page.goto(path);
    const picker = page.locator('[data-versions]');
    test.skip((await picker.count()) === 0, '개정판이 2개보다 적음');
    const links = picker.locator('a');
    const hrefs = await links.evaluateAll((els) => els.map((el) => el.getAttribute('href')!));
    expect(hrefs).toContain(path);
    for (const href of hrefs) {
      await page.goto(path);
      await picker.locator('summary').click();
      await picker.locator(`a[href="${href}"]`).click();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      await picker.locator('summary').click();
      await expect(picker.locator('[aria-current=page]')).toHaveAttribute('href', href);
      await page.keyboard.press('Escape');
      await expect(links.first()).toBeHidden();
    }
  });
}
