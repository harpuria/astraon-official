import { expect, test } from '@playwright/test';

// 공개한 게임이 3개 이상일 때만 캐러셀이 나온다. 그 전에는 건너뛴다.
test.beforeEach(async ({ page }) => {
  await page.goto('/ko/');
  test.skip((await page.locator('[data-carousel]').count()) === 0, '공개한 게임이 3개보다 적음');
});

const cards = (page: import('@playwright/test').Page) => page.locator('[data-track] > li');

test('화살표로 끝까지 갔다가 돌아온다', async ({ page }) => {
  const total = await cards(page).count();
  const next = page.getByRole('button', { name: '다음 게임' });
  const previous = page.getByRole('button', { name: '이전 게임' });
  const position = page.locator('[data-position]');
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
  await expect(position).toHaveText(`1–2 / ${total}`);
  await next.click();
  await expect(position).toHaveText(`2–3 / ${total}`);
  // 넘어가는 도중에 이어서 누르거나 끝에서 더 눌러도 된다. force는 꺼진 버튼도 누르게 한다.
  for (let i = 0; i < total; i++) await next.click({ force: true });
  await expect(position).toHaveText(`${total - 1}–${total} / ${total}`);
  await expect(next).toHaveAttribute('aria-disabled', 'true');
  await previous.click();
  await expect(next).toHaveAttribute('aria-disabled', 'false');
  for (let i = 0; i < total; i++) await previous.click({ force: true });
  await expect(position).toHaveText(`1–2 / ${total}`);
  await expect(previous).toHaveAttribute('aria-disabled', 'true');
});

test('모바일에서는 하나씩 보이고 다음 카드가 살짝 보인다', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  const total = await cards(page).count();
  await expect(page.locator('[data-position]')).toHaveText(`1 / ${total}`);
  const peek = await cards(page)
    .nth(1)
    .evaluate((el) => innerWidth - el.getBoundingClientRect().left);
  expect(peek).toBeGreaterThan(20);
  await page.locator('[data-track]').evaluate((el) => el.scrollBy({ left: 250 }));
  await expect(page.locator('[data-position]')).toHaveText(`2 / ${total}`);
});

test('키보드로 옮긴 카드가 화면에 보인다', async ({ page }) => {
  const link = cards(page).last().getByRole('link');
  await link.focus();
  await expect(link).toBeInViewport({ ratio: 1 });
});
