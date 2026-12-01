import { expect, test } from '@playwright/test';

test('rows disclose their content with keyboard and only one stays open', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page).toHaveTitle('Matheus Carnelutt · carneloot');
  const sheetz = page.locator('summary').filter({ hasText: 'Sheetz' });
  await sheetz.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('link', { name: 'Visit usesheetz.com' })).toBeVisible();
  const apps = page.locator('summary').filter({ hasText: 'Interactive applications' });
  await apps.focus();
  await page.keyboard.press('Space');
  await expect(page.getByRole('link', { name: 'Mistborn companion', exact: false })).toBeVisible();
  await expect(page.getByRole('link', { name: 'Visit usesheetz.com' })).not.toBeVisible();
  await page.keyboard.press('Space');
  await expect(page.getByRole('list', { name: 'Turn order' })).not.toBeVisible();
  expect(errors).toEqual([]);
});

test('singers can be placed, returned and reset without losing focus', async ({ page }) => {
  await page.goto('/');
  await page.locator('summary').filter({ hasText: 'Sheetz' }).click();
  const singer = page.getByRole('button', { name: 'Singer S2', exact: true });
  await singer.focus();
  await page.keyboard.press('Enter');
  await expect(singer).toHaveAttribute('aria-pressed', 'true');
  const seat = page.getByRole('button', { name: /^Row 1, seat 2:/ });
  await seat.click();
  await expect(seat).toHaveText('S2');
  await expect(seat).toBeFocused();
  await expect(singer).not.toBeVisible();
  await expect(page.getByText('S2 placed in row 1, seat 2.', { exact: true })).toBeVisible();
  await seat.click();
  await expect(singer).toBeVisible();
  await singer.click();
  await seat.click();
  await page.getByRole('button', { name: 'Reset', exact: true }).click();
  await expect(seat).toHaveText('');
  await expect(singer).toBeVisible();
  await expect(page.getByText('Back to the starting arrangement.', { exact: true })).toBeVisible();
});

test('player count and turn order work at both boundaries', async ({ page }) => {
  await page.goto('/');
  await page.locator('summary').filter({ hasText: 'Interactive applications' }).click();
  await expect(page.getByRole('button', { name: 'Move player A up' })).toBeDisabled();
  await expect(page.getByRole('button', { name: 'Move player D down' })).toBeDisabled();
  await page.getByRole('button', { name: 'Move player A down' }).click();
  await expect(page.getByRole('list', { name: 'Turn order' }).getByRole('listitem')).toHaveText([/Player B/, /Player A/, /Player C/, /Player D/]);
  const counts = page.getByRole('group', { name: 'Number of players' });
  await counts.getByRole('button', { name: '2', exact: true }).click();
  await page.getByRole('button', { name: 'Move player A down' }).focus();
  await page.keyboard.press('Space');
  await expect(page.getByText('Turn order: B, A.', { exact: true })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Move player A up' })).toBeFocused();
  await counts.getByRole('button', { name: '3', exact: true }).click();
  await expect(page.getByRole('list', { name: 'Turn order' }).getByRole('listitem')).toHaveText([/Player A/, /Player B/, /Player C/]);
  await counts.getByRole('button', { name: '4', exact: true }).click();
  await expect(page.getByText('Turn order: A, B, C, D.', { exact: true })).toBeVisible();
});

test('sample reminders finish, cancel on close and respect reduced motion', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  const bots = page.locator('summary').filter({ hasText: 'Bots & background jobs' });
  await bots.click();
  await page.getByRole('button', { name: 'Log a feeding' }).click();
  await page.clock.fastForward(2000);
  await expect(page.getByText('Done: carers notified.', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Log a feeding' }).click();
  await bots.click();
  await bots.click();
  await page.clock.fastForward(2000);
  await expect(page.getByText('Nothing logged yet.', { exact: true })).toBeVisible();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.getByRole('button', { name: 'Log a feeding' }).click();
  await expect(page.getByText('Done: carers notified.', { exact: true })).toBeVisible();
  expect(await page.locator('#bots .ix-meter i').evaluateAll((bars) => bars.every((bar) => getComputedStyle(bar).animationName === 'none'))).toBe(true);
});

test('About opens with keyboard focus and restores the opening link on Escape', async ({ page }) => {
  await page.goto('/');
  const about = page.getByRole('link', { name: 'About', exact: true });
  await about.click();
  const dialog = page.getByRole('dialog', { name: 'Hi, I’m Matheus.' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialog.getByRole('link', { name: 'Find me on GitHub', exact: false })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await expect(dialog.getByRole('button', { name: 'Close', exact: true })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).not.toBeVisible();
  await expect(about).toBeFocused();
});

test('all rows fit narrow and desktop widths, with the screenshot and code accessible', async ({ page }) => {
  await page.goto('/');
  for (const width of [360, 390, 720, 1280]) {
    await page.setViewportSize({ width, height: 900 });
    for (const row of await page.locator('summary').all()) {
      await row.click();
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    }
  }
  const screenshot = page.getByRole('img', { name: /Equipment checklist from/ });
  await expect(screenshot).toBeVisible();
  await expect(screenshot).toHaveJSProperty('complete', true);
  expect(await screenshot.evaluate((image) => (image as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
  await expect(page.getByText(/Build content credited on the site to Hack the Minotaur/)).toBeVisible();
  await page.setViewportSize({ width: 390, height: 900 });
  await page.locator('summary').filter({ hasText: 'Infrastructure in code' }).click();
  const code = page.getByLabel('Abridged excerpt from steam-organizer alchemy.run.ts');
  await code.focus();
  await page.keyboard.press('End');
  expect(await code.evaluate((element) => element.scrollWidth > element.clientWidth)).toBe(true);
});

test.describe('without JavaScript', () => {
  test.use({ javaScriptEnabled: false });
  test('content, project links and About remain readable', async ({ page }) => {
    await page.goto('/');
    await page.locator('summary').filter({ hasText: 'Sheetz' }).click();
    await expect(page.getByRole('link', { name: 'Visit usesheetz.com' })).toBeVisible();
    await expect(page.getByText('Enable JavaScript to try the stage-map illustration.', { exact: true })).toBeVisible();
    await page.locator('summary').filter({ hasText: 'Infrastructure in code' }).click();
    await expect(page.getByRole('link', { name: 'Steam organizer source', exact: false })).toBeVisible();
    await page.getByRole('link', { name: 'About', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Hi, I’m Matheus.' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Find me on GitHub', exact: false })).toBeVisible();
  });
});
