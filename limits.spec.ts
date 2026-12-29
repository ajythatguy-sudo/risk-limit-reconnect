import { test, expect, type Page } from 'playwright/test';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const fixture = pathToFileURL(join(__dirname, 'index.html')).href;

function controls(page: Page) {
  const button = (name: string) => page.getByRole('button', { name, exact: true });
  return {
    active: page.getByLabel('Active limit'),
    saved: page.getByLabel('Saved limit'),
    apply: button('Apply saved limit'),
    disconnect: button('Disconnect'),
    reconnect: button('Reconnect'),
    close: button('Simulate close'),
    open: button('Simulate open'),
  };
}

test.beforeEach(async ({ page }) => { await page.goto(fixture); });

test('a lost connection never promotes a saved limit to active', async ({ page }) => {
  const ui = controls(page);
  await expect(ui.active).toHaveText('$650');
  await expect(ui.saved).toHaveText('$1,000');
  await expect(ui.apply).toBeDisabled();
  await ui.disconnect.click();
  await expect(ui.active).toHaveText('Unknown');
  await expect(ui.saved).toHaveText('$1,000');
  await expect(ui.apply).toBeDisabled();
  await ui.reconnect.click();
  await expect(ui.active).toHaveText('$650');
  await expect(ui.saved).toHaveText('$1,000');
  await expect(ui.apply).toBeDisabled();
});

test('a close while offline requires a fresh snapshot and explicit application', async ({ page }) => {
  const ui = controls(page);
  await ui.disconnect.click();
  await ui.close.click();
  await expect(ui.apply).toBeDisabled();
  await ui.reconnect.click();
  await expect(ui.active).toHaveText('$650');
  await expect(ui.apply).toBeEnabled();
  await ui.apply.click();
  await expect(ui.active).toHaveText('$1,000');
  await expect(ui.apply).toBeDisabled();
  await ui.disconnect.click();
  await ui.reconnect.click();
  await expect(ui.active).toHaveText('$1,000');
});

test('a position opened offline invalidates earlier permission to apply', async ({ page }) => {
  const ui = controls(page);
  await ui.close.click();
  await expect(ui.apply).toBeEnabled();
  await ui.disconnect.click();
  await ui.open.click();
  await ui.reconnect.click();
  await expect(page.getByText('Connected · Position open', { exact: true })).toBeVisible();
  await expect(ui.apply).toBeDisabled();
  await expect(ui.active).toHaveText('$650');
});
