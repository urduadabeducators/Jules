// Permanent E2E test suite for Veldet Homepage and Product Details Page
import { test, expect } from '@playwright/test';

test.describe('Veldet Luxury E-Commerce Homepage & Scent Profiles', () => {

  test('should load the luxury homepage with correct styling and navigation', async ({ page }) => {
    await page.goto('/');

    // Verify Title
    await expect(page).toHaveTitle(/Veldet/);

    // Verify Navigation elements
    const brandLogo = page.locator('text=VELDET');
    await expect(brandLogo).toBeVisible();

    const collectionLink = page.locator('text=COLLECTION');
    await expect(collectionLink).toBeVisible();

    // Verify Hero Banner
    const heroTitle = page.locator('text=Crafted for the Discerning');
    await expect(heroTitle).toBeVisible();

    // Verify Product Grid
    const productGrid = page.locator('#collection-grid');
    await expect(productGrid).toBeVisible();

    // Verify Authenticity badges exist
    const authenticBadges = page.locator('text=AUTHENTIC');
    await expect(authenticBadges.first()).toBeVisible();
  });

  test('should display side-by-side comparison tray and allow toggle-comparing', async ({ page }) => {
    await page.goto('/');

    // Verify the comparison section is visible
    const compareTitle = page.locator('text=Fragrance Comparison Tray');
    await expect(compareTitle).toBeVisible();

    // Select the compare button (+) on the first product card
    const firstCompareBtn = page.locator('button[title="Add to comparison tray"]').first();
    await firstCompareBtn.click();

    // Comparison list should now contain 1 item
    const compareCount = page.locator('text=1');
    await expect(compareCount.first()).toBeVisible();

    // Verify it is listed in the tray
    const removeBtn = page.locator('text=Remove');
    await expect(removeBtn).toBeVisible();

    // Remove from tray and verify it empties
    await removeBtn.click();
    const emptyMsg = page.locator('text=Your comparison tray is currently empty.');
    await expect(emptyMsg).toBeVisible();
  });

  test('should navigate to product detail and render luxury notes & progress bars', async ({ page }) => {
    await page.goto('/');

    // Click "View Scent" on the first product card
    const viewScentBtn = page.locator('text=View Scent').first();
    await viewScentBtn.click();

    // Verify URL contains /product/
    await expect(page).toHaveURL(/\/product\//);

    // Verify Olfactory Notes tab is active
    const topNotesHeader = page.locator('text=Top Notes');
    await expect(topNotesHeader).toBeVisible();

    // Verify Authenticity Guarantee badge
    const guaranteeBadge = page.locator('text=100% AUTHENTICITY GUARANTEE');
    await expect(guaranteeBadge).toBeVisible();

    // Verify Quantity Adjusters are present and have correct labels
    const decBtn = page.locator('button[aria-label="Decrease quantity"]');
    await expect(decBtn).toBeVisible();

    const incBtn = page.locator('button[aria-label="Increase quantity"]');
    await expect(incBtn).toBeVisible();
  });
});
