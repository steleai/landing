import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { expect, test, type Page } from '@playwright/test';
import { loadEnv } from 'vite';

// The hiring and contact forms must be able to send from the site as it is published. By default the test opens the
// build in dist/ at the real address, with the API stubbed. With E2E_LIVE=1 it opens the site online and asks the
// real API whether applications are open. Submissions are always stubbed: no test application or email is created.
const LIVE = process.env.E2E_LIVE === '1';
const SITE = 'https://stele.it.com';
const API = loadEnv('production', process.cwd(), 'VITE_').VITE_HIRING_API_URL;
const DIST = path.resolve('dist');
const CORS = { 'access-control-allow-origin': SITE, 'access-control-allow-headers': 'Content-Type,Idempotency-Key' };
const TYPES: Record<string, string> = {
  '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png',
};

type Submission = { url: string; idempotencyKey: string | undefined; body: string };

async function openSite(page: Page, route: string): Promise<Submission[]> {
  const submissions: Submission[] = [];
  await page.route(/iubenda\.com/, (r) => r.abort());
  if (!LIVE) {
    await page.route(`${SITE}/**`, (r) => {
      const name = decodeURIComponent(new URL(r.request().url()).pathname);
      const file = path.join(DIST, name.endsWith('/') ? `${name}index.html` : name);
      if (!existsSync(file)) return r.fulfill({ status: 404, body: '' });
      return r.fulfill({ body: readFileSync(file), contentType: TYPES[path.extname(file)] ?? 'application/octet-stream' });
    });
    await page.route(`${API}/v1/hiring`, (r) => r.fulfill({ headers: CORS, json: { open: true } }));
  }
  // Any host: a submission to a wrong address is caught here and fails the URL check below.
  await page.route(/\/v1\/(applications|contact)$/, (r) => {
    const request = r.request();
    if (request.method() === 'OPTIONS') return r.fulfill({ status: 204, headers: CORS });
    submissions.push({
      url: request.url(),
      idempotencyKey: request.headers()['idempotency-key'],
      body: request.postDataBuffer()?.toString('latin1') ?? '',
    });
    return request.url().endsWith('/applications')
      ? r.fulfill({ status: 201, headers: CORS, json: { applicationId: 'e2e-reference' } })
      : r.fulfill({ status: 202, headers: CORS, json: {} });
  });
  await page.goto(`${SITE}${route}`);
  return submissions;
}

test('a candidate can send an application', async ({ page }) => {
  const submissions = await openSite(page, '/lavora-con-noi/');
  const send = page.getByRole('button', { name: 'Invia candidatura' });
  await expect(send).toBeEnabled({ timeout: 15_000 });
  await expect(page.getByText('Il modulo di candidatura non è attualmente disponibile.')).toHaveCount(0);

  await page.locator('[name=name]').fill('Prova e2e');
  await page.locator('[name=email]').fill('e2e@example.com');
  await page.locator('[name=cv]').setInputFiles({
    name: 'cv.pdf', mimeType: 'application/pdf', buffer: Buffer.from('%PDF-1.4\n%%EOF'),
  });
  await page.locator('[name=privacyAcknowledged]').check();
  await send.click();

  await expect(page.getByText('e2e-reference')).toBeVisible();
  expect(submissions).toHaveLength(1);
  expect(submissions[0].url).toBe(`${API}/v1/applications`);
  expect(submissions[0].idempotencyKey).toBeTruthy();
  expect(submissions[0].body).toContain('e2e@example.com');
  expect(submissions[0].body).toContain('filename="cv.pdf"');
});

test('a visitor can send a message from the home page', async ({ page }) => {
  const submissions = await openSite(page, '/');
  const form = page.locator('#contact-form');
  await form.locator('[name=name]').fill('Prova e2e');
  await form.locator('[name=email]').fill('e2e@example.com');
  await form.locator('[name=message]').fill('Messaggio di prova');
  await form.locator('button[type=submit]').click();

  // The form is emptied only after the API has accepted the message.
  await expect(form.locator('[name=message]')).toHaveValue('');
  expect(submissions).toHaveLength(1);
  expect(submissions[0].url).toBe(`${API}/v1/contact`);
  expect(submissions[0].idempotencyKey).toBeTruthy();
  expect(JSON.parse(submissions[0].body)).toMatchObject({ email: 'e2e@example.com', message: 'Messaggio di prova' });
});
