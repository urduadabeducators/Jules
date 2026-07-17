// Permanent E2E test suite for checkout and user authentication
import { test, expect } from '@playwright/test';

test.describe('Veldet Authentication & Cart Checkout Flows', () => {

  test('should register and login a new user securely', async ({ page }) => {
    await page.goto('/login');

    // Toggle to registration panel
    const createAccountBtn = page.locator('text=Create Account');
    await createAccountBtn.click();

    // Fill form fields
    await page.fill('#username', 'testbuyer');
    await page.fill('#email', 'buyer@veldet.pk');
    await page.fill('#password', 'Prestige123!');

    // Submit form
    const registerBtn = page.locator('text=Register Account');
    await registerBtn.click();

    // Redirect to home on success
    await page.waitForURL('/');

    // Header should now show username 'testbuyer'
    const profileLink = page.locator('text=testbuyer');
    await expect(profileLink).toBeVisible();
  });

  test('should handle complete COD reservation and auto-booking on PostEx', async ({ page }) => {
    await page.goto('/');

    // View product details
    const viewScentBtn = page.locator('text=View Scent').first();
    await viewScentBtn.click();

    // Add to cart
    const addToCartBtn = page.locator('text=Reserve Bottle');
    await addToCartBtn.click();

    // Click checkout icon in header
    const cartIcon = page.locator('a[aria-label="View cart and checkout"]');
    await cartIcon.click();

    // Fill in customer delivery details
    await page.fill('#customer_name', 'Imran Malik');
    await page.fill('#customer_email', 'imran@domain.pk');
    await page.fill('#customer_phone', '03211234567');
    await page.fill('#shipping_address', 'House 142, Street 5, Phase 8, DHA');
    await page.fill('#city', 'Karachi');

    // COD is selected by default. Submit checkout
    const submitBtn = page.locator('text=Finalize Reservation');
    await submitBtn.click();

    // Order placing success screen should load and show tracking number
    const successTitle = page.locator('text=Order Placed!');
    await expect(successTitle).toBeVisible();

    const trackingCode = page.locator('text=PE-VLDT-');
    await expect(trackingCode).toBeVisible();
  });
});
