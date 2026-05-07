import { test, expect } from '@playwright/test';

test.describe('Admin can manage projects', () => {
  test('Admin creates a new project', async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /project-management/create...`);

    const response = await page.goto('/project-management/create');
    console.log(`[Test: ${title}] Status: ${response?.status()} | URL: ${page.url()}`);

    await expect(page).toHaveURL(/\/project-management\/create/);
    await expect(page.getByTestId('project-page-nav')).toBeVisible();

    const uniqueName = `E2E Project ${Date.now()}`;

    await page.getByTestId('project-name-input').fill(uniqueName);

    const inputValue = await page.getByTestId('project-name-input').inputValue();
    expect(inputValue).toBe(uniqueName);

    await page.getByTestId('submit-project-btn').click();

    await expect(page.getByTestId('project-created-alert'))
      .toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('project-created-alert'))
      .toContainText('Project created successfully');
    console.log(`[Test: ${title}] Created project: ${uniqueName}`);
  });

  test('Admin sees validation error for empty project name', async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /project-management/create...`);

    await page.goto('/project-management/create');
    await expect(page.getByTestId('project-page-nav')).toBeVisible();

    await page.getByTestId('submit-project-btn').click();

    // Zod validation message for empty field
    await expect(page.getByText('Project name is required')).toBeVisible({ timeout: 5000 });
    console.log(`[Test: ${title}] Validation error shown for empty name`);
  });
});

test.describe('Admin can manage invitations', () => {
  test('Admin sends an invitation', async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /project-management/invitations...`);

    const response = await page.goto('/project-management/invitations');
    console.log(`[Test: ${title}] Status: ${response?.status()} | URL: ${page.url()}`);

    await expect(page).toHaveURL(/\/project-management\/invitations/);
    await expect(page.getByTestId('invitation-page-nav')).toBeVisible();

    // Wait for projects to load in dropdown
    await expect(page.getByTestId('invitation-project-select')).toBeVisible({ timeout: 10000 });

    // Select the seed project
    await page.getByTestId('invitation-project-select').click();
    await page.getByRole('option', { name: 'Seed Project' }).click();

    // Fill in email
    const uniqueEmail = `e2e-${Date.now()}@example.com`;
    await page.getByTestId('invitation-email-input').fill(uniqueEmail);

    // Click send
    await page.getByTestId('send-invitation-btn').click();

    await expect(page.getByTestId('invitation-created-alert'))
      .toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('invitation-created-alert'))
      .toContainText('Invitation sent successfully');
    console.log(`[Test: ${title}] Invitation sent to: ${uniqueEmail}`);
  });

  test('Admin sees validation error when sending invitation without required fields', async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /project-management/invitations...`);

    await page.goto('/project-management/invitations');
    await expect(page.getByTestId('invitation-page-nav')).toBeVisible();

    // Click send without selecting project or entering email
    await page.getByTestId('send-invitation-btn').click();

    await expect(page.getByTestId('invitation-error-alert'))
      .toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('invitation-error-alert'))
      .toContainText('Please select a project and enter an email');
    console.log(`[Test: ${title}] Validation error shown`);
  });

  test('Admin views invitation list', async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /project-management/invitations...`);

    await page.goto('/project-management/invitations');
    await expect(page.getByTestId('invitation-page-nav')).toBeVisible();

    await expect(page.getByTestId('invitation-list-container')).toBeVisible();

    // Wait for seed invitation to load
    const firstItem = page.locator('[data-testid^="invitation-item-"]').first();
    await expect(firstItem).toBeVisible({ timeout: 10000 });

    const count = await page.locator('[data-testid^="invitation-item-"]').count();
    console.log(`[Test: ${title}] Found ${count} invitations`);
    expect(count).toBeGreaterThan(0);
  });
});

test.describe('Admin can assign assessors', () => {
  test('Admin assigns an assessor to a project', async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /project-management/assign...`);

    const response = await page.goto('/project-management/assign');
    console.log(`[Test: ${title}] Status: ${response?.status()} | URL: ${page.url()}`);

    await expect(page).toHaveURL(/\/project-management\/assign/);
    await expect(page.getByTestId('assign-page-nav')).toBeVisible();

    // Wait for selects to load
    await expect(page.getByTestId('assign-project-select')).toBeVisible({ timeout: 10000 });

    // Select the seed project
    await page.getByTestId('assign-project-select').click();
    await page.getByRole('option', { name: 'Seed Project' }).click();

    // Select an assessor (Test User from seed)
    await page.getByTestId('assign-assessor-select').click();
    await page.getByRole('option', { name: 'Test User' }).click();

    // Click assign
    await page.getByTestId('assign-assessor-btn').click();

    await expect(page.getByTestId('assign-created-alert'))
      .toBeVisible({ timeout: 10000 });
    await expect(page.getByTestId('assign-created-alert'))
      .toContainText('Assessor assigned successfully');
    console.log(`[Test: ${title}] Assessor assigned successfully`);
  });

  test('Admin sees validation error when assigning without required fields', async ({ page }) => {
    const title = test.info().title;
    console.log(`[Test: ${title}] Navigating to /project-management/assign...`);

    await page.goto('/project-management/assign');
    await expect(page.getByTestId('assign-page-nav')).toBeVisible();

    // Click assign without selecting anything
    await page.getByTestId('assign-assessor-btn').click();

    await expect(page.getByTestId('assign-error-alert'))
      .toBeVisible({ timeout: 5000 });
    await expect(page.getByTestId('assign-error-alert'))
      .toContainText('Please select a project and an assessor');
    console.log(`[Test: ${title}] Validation error shown`);
  });
});
