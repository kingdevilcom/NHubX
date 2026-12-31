import { expect, test } from '@playwright/test';

// Firestore is blocked in tests, so the site follows the built-in schedule.
// Most journeys run after the pause ends (1 September 2027); the pause and
// drop-schedule tests below move the clock to the dates they cover.
test.beforeEach(async ({ page }) => {
  await page.route('https://firestore.googleapis.com/**', (route) => route.abort());
  await page.route('**/api/country', (route) => route.fulfill({ json: { country: 'LK' } }));
  await page.clock.setFixedTime(new Date('2027-09-01T06:00:00Z'));
});

test('while orders are paused the site is browse-only with no enquiry paths', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T06:00:00Z'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const main = page.getByRole('main');
  await expect(page.getByRole('complementary', { name: 'Order pause announcement' })).toContainText(/Orders paused until 31 Aug 2027/);
  await expect(main.getByRole('heading', { name: 'Custom websites for Sri Lankan small businesses', level: 1 })).toBeVisible();
  await expect(main.getByRole('link', { name: 'Get a quote' })).toHaveCount(0);
  await expect(main.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveCount(0);
  await expect(main.getByRole('link', { name: /See our work/ })).toBeVisible();
  await expect(main.getByText(/New orders are paused until 31 August 2027/)).toBeVisible();
  await expect(page.getByRole('link', { name: /Let's Talk/ })).toHaveCount(0);
  await expect(page.getByRole('contentinfo').getByRole('link', { name: 'WhatsApp' })).toHaveCount(0);

  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'A website plan for every stage.' })).toBeVisible();
  await expect(page.getByRole('button', { name: 'Choose plan' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveCount(0);
  await expect(page.getByRole('main').getByText('Orders paused until 31 Aug 2027')).toHaveCount(5);
  await expect(page.getByRole('link', { name: 'Request a quote' })).toHaveCount(0);
  await expect(page.getByRole('note')).toContainText('New orders are paused');

  await page.goto('/pricing?plan=Mini', { waitUntil: 'domcontentloaded' });
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole('dialog', { name: 'Mini' })).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Choose plan' })).toHaveCount(0);

  await page.goto('/contact', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: /Secure Channel/ })).toBeVisible();
  await expect(page.getByRole('note')).toContainText('New orders are paused');
  await expect(page.getByRole('button', { name: 'Send Message' })).toHaveCount(0);
  await expect(page.getByLabel('Name', { exact: true })).toHaveCount(0);

  await page.goto('/websites-for-service-businesses', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('link', { name: 'Get a quote' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveCount(0);
  await expect(page.getByRole('note')).toContainText('New orders are paused');
});

test('orders reopen at Sri Lanka midnight on 31 August 2027', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-08-30T18:29:59Z'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const banner = page.getByRole('complementary', { name: 'Order pause announcement' });
  await expect(banner).toContainText(/Orders paused until 31 Aug 2027/);
  await expect(page.getByRole('main').getByRole('link', { name: 'Get a quote' })).toHaveCount(0);

  await page.clock.setFixedTime(new Date('2027-08-30T18:30:00Z'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('complementary', { name: 'Order pause announcement' })).toHaveCount(0);
  await expect(page.getByRole('main').getByRole('link', { name: 'Get a quote' })).toBeVisible();
  await expect(page.getByRole('main').getByRole('link', { name: 'Chat on WhatsApp' })).toBeVisible();
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Choose plan' })).toHaveCount(5);
  await page.goto('/contact', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('button', { name: 'Send Message' })).toBeVisible();
});

test('the new look arrives one surface at a time, month by month', async ({ page }) => {
  const nav = page.getByRole('navigation', { name: 'Main navigation' });
  await page.clock.setFixedTime(new Date('2027-01-15T06:00:00Z'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(nav).toHaveAttribute('data-look', 'next');
  await expect(page.locator('.nx-hero-block')).toHaveAttribute('data-look', 'classic');
  await expect(page.getByRole('main').locator('[data-look="classic"]')).toHaveCount(2);

  await page.clock.setFixedTime(new Date('2027-02-15T06:00:00Z'));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await expect(page.locator('.nx-hero-block')).toHaveAttribute('data-look', 'next');
  await expect(page.locator('.nx-hero-block')).toHaveClass(/look-next/);
  await expect(page.getByRole('main').locator('[data-look]').nth(1)).toHaveAttribute('data-look', 'classic');
  await page.goto('/projects', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'classic');
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'classic');

  await page.clock.setFixedTime(new Date('2027-04-15T06:00:00Z'));
  await page.goto('/projects', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'next');
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'classic');

  await page.clock.setFixedTime(new Date('2027-06-15T06:00:00Z'));
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'next');
  await page.goto('/contact', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'classic');

  await page.clock.setFixedTime(new Date('2027-07-15T06:00:00Z'));
  await page.goto('/contact', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'next');
  await page.goto('/reviews', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('main').locator('[data-look]')).toHaveAttribute('data-look', 'next');
});

test('homepage navigation loads pricing on demand', async ({ page, isMobile }) => {
  const modules = [];
  page.on('request', (request) => modules.push(request.url()));
  await page.addInitScript(() => {
    const observer = new MutationObserver(() => {
      const splash = document.querySelector('[role="status"][aria-label="Loading NHubX"]');
      if (/INITIALIZING SYSTEMS\.\.\.|LOADING NHUBX/.test(splash?.textContent ?? '') && /\d+%/.test(splash?.textContent ?? '')) {
        document.documentElement.dataset.sawStartupSplash = 'true';
        observer.disconnect();
      }
    });
    observer.observe(document, { childList: true, subtree: true });
  });
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.locator('html')).toHaveAttribute('data-saw-startup-splash', 'true');
  await expect(page.getByRole('heading', { name: 'Custom websites for Sri Lankan small businesses', level: 1 })).toBeVisible();
  expect(modules.some((url) => /\/assets\/Pricing-/.test(url))).toBe(false);

  if (isMobile) {
    const toggle = page.getByRole('button', { name: /navigation/ });
    await toggle.click();
    await expect(toggle).toHaveAttribute('aria-expanded', 'true');
    await page.keyboard.press('Escape');
    await expect(toggle).toHaveAttribute('aria-expanded', 'false');
    await expect(toggle).toBeFocused();
    await toggle.click();
  }

  const navigation = page.getByRole('navigation', { name: 'Main navigation' });
  const pricingChunk = Promise.withResolvers();
  await page.route('**/assets/Pricing-*.js', async (route) => {
    await pricingChunk.promise;
    await route.continue();
  });
  try {
    await navigation.getByRole('link', { name: 'Pricing', exact: true }).click();
    await expect(page.getByRole('main').getByRole('status', { name: 'Loading page' })).toBeVisible();
    await expect(navigation).toBeVisible();
    await expect(page.getByRole('contentinfo')).toBeVisible();
    await expect(page.getByRole('status', { name: 'Loading NHubX' })).toHaveCount(0);
  } finally {
    pricingChunk.resolve();
  }
  await expect(page).toHaveURL(/\/pricing$/);
  await expect(page.getByRole('button', { name: 'Choose plan' })).toHaveCount(5);
  expect(modules.some((url) => /\/assets\/Pricing-/.test(url))).toBe(true);
});

test('pricing shows inline errors, retains details offline, and restores keyboard focus', async ({ page, context }) => {
  test.setTimeout(60_000);
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  const opener = page.getByRole('button', { name: 'Choose plan' }).first();
  await opener.click();
  const dialog = page.getByRole('dialog', { name: 'Mini' });
  await expect(dialog).toBeVisible();

  const submit = dialog.getByRole('button', { name: 'Send enquiry' });
  await submit.click();
  await expect(dialog.getByRole('alert')).toContainText('Enter at least two characters');
  await dialog.getByLabel('Your name').fill('Test Visitor');
  const email = dialog.getByLabel('Email address');
  await email.fill('visitor@');
  await submit.click();
  await expect(email).toBeFocused();
  await expect(dialog.getByRole('alert')).toContainText('Enter a valid email address');
  await email.fill('visitor@example.com');
  const phone = dialog.getByRole('textbox', { name: 'WhatsApp number' });
  await expect(phone).toBeHidden();
  await dialog.getByText(/Add a WhatsApp number/).click();
  await phone.fill('12345');
  await submit.click();
  await expect(phone).toBeFocused();
  await expect(phone).toHaveAttribute('aria-invalid', 'true');
  await expect(dialog.getByRole('alert')).toContainText('valid WhatsApp number');

  await phone.clear();
  await expect(dialog.getByRole('alert')).toHaveCount(0);
  await expect(dialog.getByLabel('Your name')).toHaveValue('Test Visitor');
  await expect(dialog.getByLabel('Email address')).toHaveValue('visitor@example.com');
  await page.setViewportSize({ width: 360, height: 440 });
  await submit.scrollIntoViewIfNeeded();
  await expect(submit).toBeInViewport();

  await context.setOffline(true);
  await submit.click();
  await expect(dialog.getByRole('alert')).toContainText('You’re offline');
  await expect(email).toHaveValue('visitor@example.com');
  await context.setOffline(false);

  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(opener).toBeFocused();
});

test('the current fire palette applies with reduced motion enabled', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.clock.setFixedTime(new Date('2026-12-31T18:30:00Z'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect.poll(() => page.locator('html').evaluate((element) => element.style.getPropertyValue('--fire-primary'))).toBe('249 82 36');
  await expect(page.locator('canvas')).toHaveCount(0);
});

test('project case studies show real screenshots and demo links', async ({ page }) => {
  await page.goto('/projects', { waitUntil: 'domcontentloaded' });
  const studies = page.getByRole('region', { name: 'Project case studies' });
  await expect(studies.getByRole('heading', { name: 'NextPath Advisory' })).toBeVisible({ timeout: 15_000 });
  await expect(studies.getByRole('heading', { name: 'RoutineX' })).toBeVisible();
  for (const image of await studies.getByRole('img').all()) {
    await image.scrollIntoViewIfNeeded();
    await expect.poll(() => image.evaluate((element) => element.naturalWidth)).toBeGreaterThan(0);
  }
  await expect(studies.getByRole('link', { name: /RoutineX live demo/ })).toHaveAttribute('href', 'https://routinex.nhubx.com/');
});

test('pricing comparison and FAQs clarify the plan costs and handover', async ({ page }) => {
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  const comparison = page.getByRole('region', { name: 'Scrollable plan comparison' });
  const mini = comparison.getByRole('row', { name: /Mini/ });
  await expect(mini.getByRole('cell', { name: 'LKR 4,999' })).toBeVisible();
  await expect(mini.getByRole('cell', { name: 'LKR 499/year' })).toBeVisible();
  const question = page.getByText('Who owns the website and its accounts?', { exact: true });
  await question.click();
  await expect(page.getByText(/proposal will spell out what files and account access/)).toBeVisible();
});

test('homepage turns a starting-price offer into a Mini quote or WhatsApp enquiry', async ({ page }) => {
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const main = page.getByRole('main');
  await expect(main.getByText('LKR 4,999', { exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: /NextPath Advisory live demo/ })).toHaveAttribute('href', 'https://nextpath.profhelper.com');
  const whatsapp = new URL(await main.getByRole('link', { name: 'Chat on WhatsApp' }).getAttribute('href'));
  expect(whatsapp.origin).toBe('https://wa.me');
  expect(whatsapp.searchParams.get('text')).toContain('Mini website plan');

  await main.getByRole('link', { name: 'Get a quote' }).click();
  await expect(page).toHaveURL(/\/pricing\?plan=Mini$/);
  const dialog = page.getByRole('dialog', { name: 'Mini' });
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('link', { name: 'Chat on WhatsApp' })).toHaveAttribute('href', whatsapp.href);
  await dialog.getByRole('button', { name: 'Close', exact: true }).click();
  await expect(page).toHaveURL(/\/pricing$/);
  const examples = page.getByRole('region', { name: 'See what we can build' });
  await expect(examples.getByRole('heading', { name: 'RoutineX' })).toBeVisible();
  const starter = main.getByRole('article').filter({ has: page.getByRole('heading', { name: 'Starter', exact: true }) });
  const starterChat = new URL(await starter.getByRole('link', { name: 'Chat on WhatsApp' }).getAttribute('href'));
  expect(starterChat.searchParams.get('text')).toContain('Starter website plan');
});

test('service business landing page keeps outreach attribution through the quote link', async ({ page }) => {
  await page.goto('/websites-for-service-businesses?utm_source=nhubx_outreach&utm_medium=outreach', { waitUntil: 'domcontentloaded' });
  const main = page.getByRole('main');
  await expect(main.getByRole('heading', { name: 'Websites for Sri Lankan service businesses' })).toBeVisible({ timeout: 15_000 });
  await expect(main.getByText('From LKR 4,999', { exact: true })).toBeVisible();
  await expect(main.getByRole('link', { name: 'View NextPath live demo' })).toHaveAttribute('href', 'https://nextpath.profhelper.com');
  await main.getByRole('link', { name: 'Get a quote' }).click();
  await expect(page.getByRole('dialog', { name: 'Mini' })).toBeVisible();
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem('nhubxLeadSource'))).toBe('outreach');
});

test('order portal requires sign-in before showing customer records', async ({ page }) => {
  await page.goto('/orders', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'My orders' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Sign in with Google' })).toBeVisible();
  await expect(page.getByText('Balance due', { exact: true })).toHaveCount(0);
});

test('admin sign-in preserves a quote creation deep link', async ({ page }) => {
  await page.goto('/admin?tab=orders&enquiry=example', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'NHubX Admin' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Continue with Google' })).toBeVisible();
  await expect(page).toHaveURL(/\?tab=orders&enquiry=example$/);
  await expect(page.getByRole('button', { name: 'Create and send quote' })).toHaveCount(0);
});

async function mockSignedInUser(page, email) {
  await page.addInitScript(({ email }) => {
    const getItem = Storage.prototype.getItem;
    const token = 'eyJhbGciOiJub25lIn0.' + btoa(JSON.stringify({ sub: 'user-fixture', firebase: { sign_in_provider: 'google.com' } })) + '.signature';
    Storage.prototype.getItem = function (key) {
      return getItem.call(this, key) ?? (key.startsWith('firebase:authUser:') ? JSON.stringify({
        uid: 'user-fixture', email, emailVerified: true, isAnonymous: false, providerData: [],
        stsTokenManager: { accessToken: token, refreshToken: 'fixture', expirationTime: Date.now() + 3_600_000 },
      }) : null);
    };
  }, { email });
  await page.route('https://identitytoolkit.googleapis.com/**', (route) => route.fulfill({
    json: { users: [{ localId: 'user-fixture', email, emailVerified: true, displayName: 'Test user' }] },
  }));
}

test('admin groups sections and preserves order and email navigation', async ({ page, isMobile }) => {
  await mockSignedInUser(page, 'stharunindu@gmail.com');
  await page.route('**/api/orders', (route) => {
    const { action } = route.request().postDataJSON();
    const result = action === 'adminEmailConfig'
      ? { configured: true, senderDomain: 'email.nhubx.com', senderAddress: 'orders@email.nhubx.com', recipientLimit: 25 }
      : action === 'adminMailboxList' ? { items: [], next: null } : action === 'list' ? [{
        id: 'fixture-order', orderNumber: 'NHX-00001', title: 'Example website', stage: 'Accepted',
        customerName: 'Example customer', customerEmail: 'client@example.com',
        total: 5000, paid: 0, deposit: 1000, services: [], timeline: [], receipts: [],
      }] : [];
    return route.fulfill({ json: { result } });
  });

  await page.goto('/admin?tab=orders&enquiry=example');
  await expect(page.getByRole('heading', { name: 'Orders', exact: true })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByRole('button', { name: 'Create and send quote' })).toBeVisible();
  await expect(page.getByText('Development payments', { exact: true })).toBeVisible();
  await expect(page.getByText('Annual services and renewals', { exact: true })).toBeVisible();
  const navigation = page.getByRole('navigation', { name: 'Admin sections' });
  if (isMobile) {
    const toggle = page.getByRole('button', { name: /Admin sections Orders/i });
    await toggle.click();
    await expect(navigation).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(toggle).toBeFocused();
    await toggle.click();
  }
  await expect(navigation.getByText('Communication', { exact: true })).toBeVisible();
  await expect(navigation.getByText('Website', { exact: true })).toBeVisible();
  await navigation.getByRole('link', { name: 'Email', exact: true }).click();
  await expect(page).toHaveURL(/\/admin\?tab=email$/);
  await expect(page.getByRole('heading', { name: 'Compose email' })).toBeVisible();
  if (isMobile) await expect(page.getByRole('button', { name: /Admin sections Email/i })).toHaveAttribute('aria-expanded', 'false');
  else await expect(navigation.getByRole('link', { name: 'Email', exact: true })).toHaveAttribute('aria-current', 'page');
  await page.getByRole('button', { name: 'Inbox', exact: true }).click();
  await expect(page.getByText('No email received by Resend yet.')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(page.viewportSize().width);
});

test('reviews page explains when there are no verified reviews', async ({ page }) => {
  await page.route('**/api/reviews', (route) => route.fulfill({ json: { count: 0, average: null, reviews: [], next: null } }));
  await page.goto('/reviews');
  await expect(page.getByRole('heading', { name: 'Customer reviews' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('No verified customer reviews have been published yet.')).toBeVisible();
});

test('homepage formats a perfect average without a trailing decimal', async ({ page }) => {
  const reviews = [24, 25].map((day) => ({ rating: 5, comment: 'Test review', displayName: 'Verified customer', publishedAt: '2026-11-' + day + 'T08:00:00.000Z' }));
  await page.route('**/api/reviews*', (route) => route.fulfill({ json: { average: 5, count: 2, reviews, next: null } }));
  await page.goto('/');
  await expect(page.getByRole('region', { name: 'Customer reviews' }).getByText('5/5 from 2 verified reviews')).toBeVisible();
});

test('home shows three verified reviews and links to the full reviews page', async ({ page }) => {
  const longerComment = 'Review example 4. ' + 'The website worked well and the updates were clear. '.repeat(3) + 'This final sentence appears after expanding.';
  const reviews = Array.from({ length: 4 }, (_, index) => ({
    displayName: 'Verified customer',
    rating: 5 - index,
    comment: index === 3 ? longerComment : 'Review example ' + (index + 1),
    publishedAt: '2026-11-' + (24 - index) + 'T08:00:00.000Z',
  }));
  await page.route('**/api/reviews*', (route) => {
    const limit = new URL(route.request().url()).searchParams.get('limit');
    return route.fulfill({ json: { count: 4, average: 3.5, reviews: limit === '3' ? reviews.slice(0, 3) : reviews, next: null } });
  });
  await page.goto('/');
  const preview = page.getByRole('region', { name: 'Customer reviews' });
  await expect(preview.getByRole('article')).toHaveCount(3, { timeout: 15_000 });
  await expect(preview.getByText('from 4 verified reviews')).toBeVisible();
  await expect(preview.getByRole('img', { name: '3.5 out of 5 stars' })).toBeVisible();
  const track = preview.locator('#home-review-track');
  const pause = preview.getByRole('button', { name: 'Pause scrolling' });
  await expect(track).toHaveCSS('animation-name', 'review-marquee-scroll');
  await pause.click();
  await expect(track).toHaveCSS('animation-play-state', 'paused');
  const loop = await track.evaluate((element) => {
    const [first, duplicate] = Array.from(element.children, (group) => group.getBoundingClientRect());
    return {
      viewportWidth: element.parentElement.clientWidth,
      groupWidth: first.width,
      repeatOffset: duplicate.left - first.left,
      travelDistance: element.getBoundingClientRect().width / 2,
    };
  });
  expect(loop.groupWidth).toBeGreaterThanOrEqual(loop.viewportWidth - 1);
  expect(loop.repeatOffset).toBeCloseTo(loop.travelDistance, 0);
  await preview.getByRole('button', { name: 'Resume scrolling' }).press('Enter');
  await expect(track).toHaveCSS('animation-play-state', 'running');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(await page.evaluate(() => document.documentElement.clientWidth));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(track).toHaveCSS('animation-name', 'none');
  await expect(track.locator(':scope > [aria-hidden="true"]')).toBeHidden();
  await expect(pause).toBeHidden();
  await preview.getByRole('link', { name: 'View all reviews' }).click();
  await expect(page).toHaveURL(/\/reviews$/);
  await expect(page.getByText('Review example 4')).toBeVisible();
  await expect(page.getByText('Based on 4 verified reviews')).toBeVisible();
  await expect(page.getByText('This final sentence appears after expanding.')).toHaveCount(0);
  const more = page.getByRole('button', { name: 'Read more' });
  await expect(more).toHaveAttribute('aria-expanded', 'false');
  await more.click();
  await expect(page.getByText(longerComment)).toBeVisible();
  const less = page.getByRole('button', { name: 'Read less' });
  await expect(less).toHaveAttribute('aria-expanded', 'true');
  await less.click();
  await expect(page.getByText('This final sentence appears after expanding.')).toHaveCount(0);
});

test('customer can submit a verified review with keyboard-selected stars', async ({ page }) => {
  await mockSignedInUser(page, 'customer@example.com');
  let submitted;
  await page.route('**/api/orders', (route) => {
    const input = route.request().postDataJSON();
    if (input.action === 'submitReview') {
      submitted = input;
      return route.fulfill({ json: { result: { status: 'pending' } } });
    }
    return route.fulfill({ json: { result: [{
      id: 'completed', orderNumber: 'NHX-00002', title: 'Delivered website', stage: 'Delivered',
      total: 5000, paid: 5000, deposit: 1000, services: [], timeline: [], receipts: [],
    }] } });
  });
  await page.goto('/orders');
  await page.getByText('Leave a review', { exact: true }).click();
  const fourthStar = page.getByRole('radio', { name: '4 stars', exact: true });
  await fourthStar.focus();
  await page.keyboard.press('Space');
  await expect(fourthStar).toBeChecked();
  await page.getByRole('textbox', { name: /Your review/ }).fill('Helpful work.');
  await expect(page.getByText('13/1,000 characters')).toBeVisible();
  await page.getByRole('checkbox', { name: /I agree/ }).check();
  await page.getByRole('button', { name: 'Submit review' }).click();
  await expect(page.getByText('Review awaiting moderation')).toBeVisible();
  expect(submitted).toMatchObject({ rating: 4, comment: 'Helpful work.', display: 'anonymous', consent: true });
});

test('admin review queue shows stars and can publish a low-rated verified review', async ({ page }) => {
  await mockSignedInUser(page, 'stharunindu@gmail.com');
  await page.route('**/api/orders', (route) => {
    const { action } = route.request().postDataJSON();
    return route.fulfill({ json: { result: action === 'reviewQueue' ? [{
      id: 'completed', orderNumber: 'NHX-00002', displayName: 'Verified customer',
      rating: 2, comment: 'Delivery took longer than expected.', createdAt: '2026-11-24T08:00:00.000Z',
    }] : { status: 'published' } } });
  });
  await page.goto('/admin?tab=reviews');
  await expect(page.getByRole('region', { name: 'Moderation queue' }).getByRole('img', { name: '2 out of 5 stars' })).toBeVisible();
  await page.getByRole('button', { name: 'Publish review' }).click();
  await expect(page.getByText('Review published.')).toBeVisible();
  await expect(page.getByText('No reviews awaiting moderation.')).toBeVisible();
});

test('admin can edit, hide the name, and link a published review to a case study', async ({ page }) => {
  await mockSignedInUser(page, 'stharunindu@gmail.com');
  const review = { id: 'review-example', projectKey: '', displayName: 'Example', editableName: 'Example', editVersion: 0, rating: 4, comment: 'The consultancy site works well.', publishedAt: '2026-11-24T08:00:00.000Z' };
  let linkedProject = '';
  await page.route('**/api/orders', (route) => {
    const input = route.request().postDataJSON();
    if (input.action === 'editPublishedReview') {
      expect(input.showName).toBe(false);
      Object.assign(review, { comment: input.comment, rating: input.rating, displayName: 'Verified customer', editVersion: 1 });
      return route.fulfill({ json: { result: review } });
    }
    if (input.action === 'reviewLinkProject') linkedProject = input.projectKey;
    return route.fulfill({ json: { result: input.action === 'reviewPublished' ? { items: [review], next: null } : { projectKey: linkedProject } } });
  });
  await page.route('**/api/reviews?projects=*', (route) => route.fulfill({ json: { projects: { [linkedProject]: [review] } } }));
  await page.goto('/admin?tab=reviews&view=published');
  await page.getByRole('button', { name: 'Edit review' }).click();
  await page.getByRole('checkbox', { name: 'Show customer name publicly' }).uncheck();
  await page.getByRole('textbox', { name: 'Review text' }).fill('The consultancy site is easy to use.');
  await page.getByRole('button', { name: 'Save review' }).click();
  await expect(page.getByText('Published review updated.')).toBeVisible();
  await expect(page.getByText('Example', { exact: true })).toHaveCount(0);
  await page.getByRole('combobox', { name: 'Linked project' }).selectOption({ label: 'NextPath Advisory' });
  await page.getByRole('button', { name: 'Save project link' }).click();
  await expect(page.getByText('Project link saved.')).toBeVisible();
  expect(linkedProject).toBe('case-nextpath');
  await page.goto('/projects');
  const project = page.getByRole('region', { name: 'Project case studies' }).getByRole('article').filter({ has: page.getByRole('heading', { name: 'NextPath Advisory' }) });
  await expect(project.getByText(review.comment)).toBeVisible();
  await expect(page.getByRole('region', { name: 'Project case studies' }).getByText(review.comment)).toHaveCount(1);
});

test('contact lists Matara and opens a city-level map', async ({ page }) => {
  await page.goto('/contact');
  const map = page.getByRole('link', { name: 'Matara, Sri Lanka on Google Maps (opens in a new tab)' });
  await expect(map).toBeVisible({ timeout: 15_000 });
  await expect(map).toHaveAttribute('href', /query=Matara%2C%20Sri%20Lanka$/);
  await expect(page.getByRole('contentinfo').getByText('Matara, Sri Lanka')).toBeVisible();
});

test('admin previews the full new website from the panel without publishing it', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T06:00:00Z'));
  await mockSignedInUser(page, 'stharunindu@gmail.com');
  await page.goto('/admin?tab=content', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('heading', { name: 'Site content' })).toBeVisible({ timeout: 15_000 });
  await expect(page.getByText('Admin preview', { exact: true })).toBeVisible();

  await page.getByRole('button', { name: 'View full new website' }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole('complementary', { name: 'Admin preview notice' })).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveAttribute('data-look', 'next');

  await page.getByRole('button', { name: 'Exit preview' }).click();
  await expect(page.getByRole('complementary', { name: 'Admin preview notice' })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveAttribute('data-look', 'classic');
});

test('the admin look preview stays private when no admin is signed in', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-31T06:00:00Z'));
  await page.addInitScript(() => window.localStorage.setItem('nhubx:admin-look-preview', 'final'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('navigation', { name: 'Main navigation' })).toHaveAttribute('data-look', 'classic');
  await expect(page.getByRole('complementary', { name: 'Admin preview notice' })).toHaveCount(0);
});

test('the home hero greets visitors for New Year 2027 until 31 January 2027', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-15T06:00:00Z'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  const greeting = page.getByRole('region', { name: 'New Year 2027 greeting' });
  await expect(greeting).toBeVisible();
  await expect(greeting.getByRole('heading', { name: 'Happy New Year 2027' })).toBeVisible();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await page.goto('/pricing', { waitUntil: 'domcontentloaded' });
  await expect(greeting).toHaveCount(0);
});

test('the home page is back to normal after 31 January 2027', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2027-01-31T18:30:00Z'));
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  await expect(page.getByRole('region', { name: 'New Year 2027 greeting' })).toHaveCount(0);
});
