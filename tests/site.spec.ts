import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';

const paths = [
  '/',
  '/games/gods-dilemma/',
  '/games/gods-dilemma/support/',
  '/privacy/',
  '/terms/',
  '/games/gods-dilemma/account-deletion/',
  '/games/example-space-game/',
  '/games/example-space-game/support/',
  '/press/',
];
const pages = [...paths, ...paths.map((p) => `/ko${p}`), '/missing-page/'];
const widths = [320, 375, 768, 1024, 1440];

for (const path of pages) {
  test(`${path}: 레이아웃, 콘솔, 이미지, 접근성`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (m) => {
      if (m.type() === 'error' && !(path === '/missing-page/' && m.text().includes('404')))
        errors.push(m.text());
    });
    const response = await page.goto(path);
    expect(response?.status()).toBe(path === '/missing-page/' ? 404 : 200);
    await expect(page.locator('html')).toHaveAttribute('lang', path.startsWith('/ko/') ? 'ko' : 'en');
    await expect(page.locator('h1')).toHaveCount(1);

    for (const width of widths) {
      await page.setViewportSize({ width, height: 900 });
      const overflow = await page.evaluate(() => {
        const limit = document.documentElement.clientWidth;
        const cut = [...document.querySelectorAll('main *, header *, footer *')].filter((el) => {
          // 캐러셀의 다음 카드는 일부러 화면 밖에 둔다.
          if (el.closest('[data-track] li')) return false;
          const r = el.getBoundingClientRect();
          return r.width > 1 && (r.right > limit + 1 || r.left < -1);
        });
        return {
          scroll: document.documentElement.scrollWidth - limit,
          cut: cut.map((el) => el.outerHTML.slice(0, 90)),
        };
      });
      expect(overflow, `${width}px`).toEqual({ scroll: 0, cut: [] });
      const axe = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
        .analyze();
      expect(
        axe.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target)}`),
        `${width}px`,
      ).toEqual([]);
    }

    for (const img of await page.locator('img').all()) {
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el: HTMLImageElement) => el.naturalWidth)).toBeGreaterThan(0);
    }
    expect(errors).toEqual([]);
  });
}

test('Home → Games → 상세 흐름', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('link', { name: 'Explore our games' }).click();
  await expect(page).toHaveURL(/:\d+\/#games$/);
  await page.getByRole('link', { name: /View game.*God’s Dilemma/ }).click();
  await expect(page).toHaveURL(/\/games\/gods-dilemma\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('God’s Dilemma');
  await expect(page.getByText('Example data, not a real release')).toBeVisible();
  await expect(page.getByRole('link', { name: 'Play on CrazyGames' })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Play on Google Play' })).toBeVisible();
  await page.getByRole('link', { name: 'Support' }).click();
  await expect(page).toHaveURL(/\/games\/gods-dilemma\/support\/$/);
  await page.goBack();
  await expect(page.getByText('Concept artwork')).toBeVisible();
});

test('언어 전환은 같은 페이지를 유지한다', async ({ page }) => {
  await page.goto('/games/gods-dilemma/');
  const header = page.getByRole('banner');
  await header.getByRole('link', { name: '한국어' }).click();
  await expect(page).toHaveURL(/\/ko\/games\/gods-dilemma\/$/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('신의 딜레마');
  await header.getByRole('link', { name: 'English' }).click();
  await expect(page).toHaveURL(/localhost:\d+\/games\/gods-dilemma\/$/);
});

test('모바일 메뉴를 키보드로 쓴다', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/');
  const summary = page.locator('[data-menu] summary');
  const games = page.locator('[data-menu]').getByRole('link', { name: 'Games' });
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(summary).toBeFocused();
  await expect(games).toBeHidden();
  await page.keyboard.press('Enter');
  await expect(games).toBeVisible();
  const axe = await new AxeBuilder({ page }).analyze();
  expect(axe.violations.map((v) => v.id)).toEqual([]);
  await page.keyboard.press('Tab');
  await expect(games).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(summary).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Escape');
  await expect(games).toBeHidden();
  await expect(summary).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page).toHaveURL(/:\d+\/#games$/);
  await expect(games).toBeHidden();
});

test('연락 수단이 없으면 문의를 메뉴에서 숨긴다', async ({ page }) => {
  for (const path of ['/', '/ko/', '/press/']) {
    await page.goto(path);
    await expect(page.locator('a[href$="contact"], #contact')).toHaveCount(0);
  }
});

test('푸터에는 게임과 스튜디오 링크를 두지 않는다', async ({ page }) => {
  for (const path of ['/', '/ko/', '/terms/']) {
    await page.goto(path);
    await expect(page.getByRole('contentinfo').locator('a[href$="#games"], a[href$="#studio"]')).toHaveCount(
      0,
    );
    await expect(page.getByRole('contentinfo').locator('a[href$="/press/"]')).toHaveCount(1);
  }
});

test('본문 바로가기가 동작한다', async ({ page }) => {
  await page.goto('/');
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('main')).toBeFocused();
});

test('내부 링크가 모두 열리고 외부 링크는 예시 플랫폼뿐이며 미확정 메뉴는 없다', async ({
  page,
  request,
}) => {
  const links = new Set<string>();
  for (const path of pages) {
    await page.goto(path);
    const hrefs = await page
      .locator('a')
      .evaluateAll((els) => els.map((el) => el.getAttribute('href') ?? ''));
    // 상대 경로는 그 페이지를 기준으로 실제 주소로 바꾼다.
    hrefs.forEach((h) => links.add(h.startsWith('.') ? new URL(h, page.url()).pathname : h));
    await expect(page.locator('form')).toHaveCount(0);
  }
  const stores = [
    'https://www.crazygames.com/',
    'https://play.google.com/store/games',
    'https://store.steampowered.com/',
    // 개인정보 처리방침에서 안내하는 호스팅 업체의 방침
    'https://docs.github.com/en/site-policy/privacy-policies/github-general-privacy-statement',
  ];
  for (const store of stores) expect(links).toContain(store);
  for (const link of links) {
    if (stores.includes(link)) continue;
    if (link === '#main') continue;
    expect(link).toMatch(/^\/(?!\/)/);
    expect(link).not.toMatch(/^(\/ko)?\/news\//);
    expect((await request.get(link)).status(), link).toBe(200);
  }
  for (const hidden of ['/news/', '/ko/news/']) {
    expect((await request.get(hidden)).status(), hidden).toBe(404);
  }
});

test('도메인 확정 전에는 색인을 막는다', async ({ page, request }) => {
  await page.goto('/');
  await expect(page.locator('meta[name=robots]')).toHaveAttribute('content', 'noindex');
  await expect(page.locator('link[rel=canonical]')).toHaveCount(0);
  expect(await (await request.get('/robots.txt')).text()).toContain('Disallow: /');
});

test('동작 줄이기 설정에서 전환 효과를 끈다', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const property = await page
    .getByRole('link', { name: 'Explore our games' })
    .evaluate((el) => getComputedStyle(el).transitionProperty);
  expect(property).toBe('none');
});

test('편집 화면은 빌드 결과에 들어가지 않는다', async ({ request }) => {
  for (const path of ['/admin/', '/admin/index.html', '/admin/sveltia-cms.js']) {
    expect((await request.get(path)).status(), path).toBe(404);
  }
});

test.describe('첫 화면 언어', () => {
  const cases = [
    { locale: 'ko-KR', url: /\/ko\/$/ },
    { locale: 'ko', url: /\/ko\/$/ },
    { locale: 'en-US', url: /:\d+\/$/ },
    { locale: 'ja-JP', url: /:\d+\/$/ },
  ];
  for (const { locale, url } of cases) {
    test.describe(locale, () => {
      test.use({ locale });
      test('브라우저 언어에 맞는 홈을 연다', async ({ page }) => {
        await page.goto('/');
        await expect(page).toHaveURL(url);
        await expect(page.locator('html')).toHaveAttribute('lang', locale.startsWith('ko') ? 'ko' : 'en');
      });
    });
  }

  test.describe('한국어 브라우저', () => {
    test.use({ locale: 'ko-KR' });
    test('직접 고른 영어를 기억하고 다른 페이지 주소는 바꾸지 않는다', async ({ page }) => {
      await page.goto('/press/');
      await expect(page).toHaveURL(/:\d+\/press\/$/);
      await page.getByRole('banner').getByRole('link', { name: 'Astraon home' }).click();
      await expect(page).toHaveURL(/:\d+\/$/);

      await page.goto('/ko/');
      await page.getByRole('banner').getByRole('link', { name: 'English' }).click();
      await expect(page).toHaveURL(/:\d+\/$/);
      await page.goto('about:blank');
      await page.goto('/');
      await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    });
  });
});

test('공용 방침과 약관은 푸터와 게임 상세에서 열린다', async ({ page }) => {
  for (const [home, slug, name] of [
    ['/', 'privacy', 'Privacy Policy'],
    ['/', 'terms', 'Terms of Use'],
    ['/ko/', 'privacy', '개인정보 처리방침'],
    ['/ko/', 'terms', '이용약관'],
  ] as const) {
    for (const [from, area] of [
      [home, 'contentinfo'],
      [`${home}games/gods-dilemma/`, 'main'],
    ] as const) {
      await page.goto(from);
      await page.getByRole(area).getByRole('link', { name }).click();
      await expect(page).toHaveURL(new RegExp(`:\\d+${home}${slug}/$`));
      await expect(page.getByRole('heading', { level: 1 })).toHaveText(name);
      await expect(page.locator('main')).not.toContainText('{{');
    }
  }
});

test('사업자 정보를 푸터와 법적 문서에 언어에 맞게 표시한다', async ({ page }) => {
  for (const [home, name, representative, officer] of [
    ['/', 'Astraon', 'Yun Hong Hun', 'Privacy officer: Yun Hong Hun'],
    ['/ko/', '아스트라온', '윤홍훈', '개인정보 보호책임자: 윤홍훈'],
  ] as const) {
    for (const slug of ['terms', 'privacy']) {
      await page.goto(`${home}${slug}/`);
      for (const area of ['contentinfo', 'main'] as const) {
        for (const value of [name, representative, '823-54-01083']) {
          await expect(page.getByRole(area).getByRole('definition').filter({ hasText: value })).toBeVisible();
        }
      }
    }
    await expect(page.getByRole('main')).toContainText(officer);
  }
});

test('메뉴와 옛 주소가 첫 페이지의 해당 위치로 간다', async ({ page }) => {
  for (const [home, games, studio] of [
    ['/', 'Games', 'Studio'],
    ['/ko/', '게임', '스튜디오'],
  ] as const) {
    for (const [id, name] of [
      ['games', games],
      ['studio', studio],
    ] as const) {
      for (const from of [home, `${home}terms/`]) {
        await page.goto(from);
        await page.getByRole('banner').getByRole('link', { name, exact: true }).click();
        await expect(page).toHaveURL(new RegExp(`:\\d+${home}#${id}$`));
        await expect(page.locator(`#${id} h2`)).toBeInViewport({ ratio: 1 });
      }
      await page.goto(`${home}${id}/`);
      await expect(page).toHaveURL(new RegExp(`:\\d+${home}#${id}$`));
      await expect(page.locator(`#${id} h2`)).toBeInViewport({ ratio: 1 });
      // 상단 메뉴가 제목을 가리지 않는다.
      const top = await page.locator(`#${id} h2`).evaluate((el) => el.getBoundingClientRect().top);
      const bar = await page.getByRole('banner').evaluate((el) => el.getBoundingClientRect().bottom);
      expect(top).toBeGreaterThanOrEqual(bar);
    }
    await page.goto(`${home}contact/`);
    await expect(page).toHaveURL(new RegExp(`:\\d+${home}$`));
  }
});
