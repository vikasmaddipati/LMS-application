import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Parent Portal — AI Insights End-to-End Flow & Unconfigured Provider Handling', () => {
  test('Parent can submit questions to AI Copilot and receives clear provider-unavailable state without synthetic answers or UI hang', async ({ page }) => {
    // 1. Authenticate as Parent
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'parent@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/parent.*/, { timeout: 15000 });

    // 2. Navigate to /parent/ai-insights
    await page.goto(`${BASE_URL}/parent/ai-insights`);
    await expect(page.locator('h1:has-text("AI Parent Assistant")')).toBeVisible({ timeout: 15000 });

    // 3. Verify suggestions and chat UI are present
    const textarea = page.locator('textarea[placeholder="Ask about grades, attendance, fees..."]');
    await expect(textarea).toBeVisible();

    const sendBtn = page.locator('button[title="Send Message"]');
    await expect(sendBtn).toBeVisible();

    // Send button should be disabled when textarea is empty
    await expect(sendBtn).toBeDisabled();

    // 4. Type query: "Can you explain her latest Math test results in simple terms?"
    const testQuery = `Can you explain her latest Math test results in simple terms? (${Date.now()})`;
    await textarea.fill(testQuery);
    await expect(sendBtn).toBeEnabled();

    // 5. Submit the chat message
    await sendBtn.click();

    // 6. User message should appear immediately in the chat stream
    await expect(page.locator(`text=${testQuery}`).first()).toBeVisible({ timeout: 10000 });

    // 7. Verify graceful provider-unavailable response from backend (no fake invented answer)
    await expect(
      page.locator('text=External Provider Offline').first()
    ).toBeVisible({ timeout: 15000 });

    await expect(
      page.locator('text=AI Copilot is currently offline').first()
    ).toBeVisible({ timeout: 10000 });

    // 8. Verify the UI remains interactive: textarea is cleared and send button is ready for subsequent input
    await expect(textarea).toHaveValue('');
    await expect(textarea).toBeEnabled();

    // 9. Test suggestion chip click
    const suggestionBtn = page.locator('button:has-text("Generate a weekend study plan for Physics")').first();
    if (await suggestionBtn.isVisible()) {
      await suggestionBtn.click();
      await expect(page.locator('text=Generate a weekend study plan for Physics').first()).toBeVisible({ timeout: 10000 });
      await expect(page.locator('text=External Provider Offline').nth(1)).toBeVisible({ timeout: 15000 });
    }
  });
});
