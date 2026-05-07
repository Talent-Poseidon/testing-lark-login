import { test, expect } from '@playwright/test';

test.describe('Admin can manage master data setup', () => {
  test.beforeEach(async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /admin/master-data-setup...`);

    const response = await page.goto('/admin/master-data-setup');
    console.log(`[Test: ${title}] Status: ${response?.status()} | URL: ${page.url()}`);

    await expect(page).toHaveURL(/\/admin\/master-data-setup/);
  });

  test('Admin submits Kamus by template', async ({ page }) => {
    const uniqueName = `E2E Kamus ${Date.now()}`;

    await expect(page.getByTestId('setup-kamus-form')).toBeVisible();

    await page.getByTestId('kamus-name-input').fill(uniqueName);
    await page.getByTestId('kamus-template-input').fill('template-e2e');
    await page.getByTestId('submit-kamus-btn').click();

    await expect(page.getByTestId('submission-confirmation'))
      .toContainText('Kamus submitted successfully');
    console.log(`[Kamus] Created: ${uniqueName}`);
  });

  test('Admin submits Standar', async ({ page }) => {
    const uniqueName = `E2E Standar ${Date.now()}`;

    await expect(page.getByTestId('setup-standar-form')).toBeVisible();

    await page.getByTestId('standar-name-input').fill(uniqueName);
    await page.getByTestId('standar-description-input').fill('E2E test description');
    await page.getByTestId('submit-standar-btn').click();

    await expect(page.getByTestId('submission-confirmation'))
      .toContainText('Standar submitted successfully');
    console.log(`[Standar] Created: ${uniqueName}`);
  });

  test('Admin submits Scenario', async ({ page }) => {
    const uniqueName = `E2E Scenario ${Date.now()}`;

    await expect(page.getByTestId('setup-scenario-form')).toBeVisible();

    await page.getByTestId('scenario-name-input').fill(uniqueName);
    await page.getByTestId('scenario-description-input').fill('E2E test description');
    await page.getByTestId('submit-scenario-btn').click();

    await expect(page.getByTestId('submission-confirmation'))
      .toContainText('Scenario submitted successfully');
    console.log(`[Scenario] Created: ${uniqueName}`);
  });
});
