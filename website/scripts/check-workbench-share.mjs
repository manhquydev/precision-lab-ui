import assert from 'node:assert/strict';
import { chromium } from 'playwright';

// Run against a local Workbench instance. Set CHROME_PATH only when using a custom binary.
const base = new URL(process.argv[2] ?? 'http://127.0.0.1:3000');
assert.ok(['localhost', '127.0.0.1', '[::1]'].includes(base.hostname), 'Expected a local Workbench');
const fixture = {
  tab: 'brief',
  scope: 'brownfield',
  scenario: 'saas-pricing',
  fw: 'react',
  agent: 'codex',
  brand: 'Xưởng Gốm Bình Minh – Bộ sưu tập mùa đông',
  action: 'Xem gói và chọn lịch trải nghiệm',
  guards: '1111',
};
const url = new URL('/tokens?' + new URLSearchParams(fixture), base);
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH || undefined });

try {
  for (const width of [1153, 440]) {
    const context = await browser.newContext({ viewport: { width, height: 773 }, locale: 'en-US' });
    try {
      await context.route('**/*', (route) =>
        new URL(route.request().url()).origin === base.origin ? route.continue() : route.abort(),
      );
      await context.addInitScript(() => {
        window.briefHistoryWrites = [];
        const original = history.replaceState;
        history.replaceState = function (...args) {
          const before = location.search;
          const result = Reflect.apply(original, this, args);
          if (location.search !== before) window.briefHistoryWrites.push(location.search);
          return result;
        };
      });
      const page = await context.newPage();
      const brandInput = page.locator('#brief-brand-name');
      const assistant = page.locator('#brief-assistant');
      const action = page.locator('#brief-visitor-action');
      const status = page.locator('[data-brief-status]');
      const draft = page.getByTestId('brief-draft-card');

      async function expectDraft(expectedBrand) {
        // Wait for normalization and interactive content, not SSR default values.
        await page.waitForFunction(
          (expected) => new URLSearchParams(location.search).has('bPol')
            && document.querySelector('#brief-brand-name')?.value === expected
            && document.querySelector('#brief-assistant')?.value === 'codex',
          expectedBrand,
        );
        await draft.getByText('DRAFT', { exact: true }).waitFor();
        assert.equal(await action.inputValue(), fixture.action);
        assert.equal(await status.getAttribute('data-brief-status'), 'draft');
        assert.equal(await status.locator('pre').count(), 0);
      }

      await page.goto(url.href);
      await page.waitForFunction(() => new URLSearchParams(location.search).has('bPol'));
      const writes = await page.evaluate(() => window.briefHistoryWrites);
      assert.ok(writes.length > 0, 'expected the Workbench to normalize the link');
      for (const search of writes) {
        const params = new URLSearchParams(search);
        assert.equal(params.get('brand'), fixture.brand, 'must never write the default brand during hydration');
        assert.equal(params.get('agent'), fixture.agent, 'must never write the default assistant during hydration');
      }
      await expectDraft(fixture.brand);
      assert.equal(await brandInput.inputValue(), fixture.brand);
      assert.equal(await assistant.inputValue(), fixture.agent);

      await page.getByTestId('approve-brief-btn').click();
      await page.getByText('APPROVED SNAPSHOT', { exact: true }).waitFor();
      assert.ok(await status.locator('pre').count() > 0);

      await page.reload();
      await expectDraft(fixture.brand);
      const edited = fixture.brand + '!';
      await brandInput.fill(edited);
      await page.waitForFunction((expected) => new URLSearchParams(location.search).get('brand') === expected, edited);
      await page.reload();
      await expectDraft(edited);
      console.log(`PASS ${width}×773: shared fields preserved, reload requires reapproval, edited draft persists`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
