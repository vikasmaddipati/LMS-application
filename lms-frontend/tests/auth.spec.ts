import { test, expect } from '@playwright/test';

test.describe('Authentication and Role Persistence', () => {
  // Use a fixed URL or let Playwright use baseURL from config
  const baseURL = 'http://localhost:3000';

  test.beforeEach(async ({ page }) => {
    // Clear local storage to start fresh
    await page.goto(baseURL);
    await page.evaluate(() => localStorage.clear());
  });

  test('instructor role is preserved after page refresh', async ({ page }) => {
    // 1. Go to login page
    await page.goto(`${baseURL}/login`);
    
    // 2. Mock the login API response for an instructor
    await page.route('**/auth/login', async route => {
      const json = {
        status: 'success',
        data: {
          accessToken: 'mock-access-token',
          refreshToken: 'mock-refresh-token',
          userRole: 'INSTRUCTOR',
          role: 'INSTRUCTOR',
          user: {
            id: 'mock-user-id',
            email: 'instructor@example.com',
            firstName: 'Instructor',
            lastName: 'Test',
            role: 'INSTRUCTOR',
            userRole: 'INSTRUCTOR'
          }
        }
      };
      await route.fulfill({ json });
    });

    // Mock the /auth/me endpoint for the subsequent reload() call
    await page.route('**/auth/me', async route => {
      const json = {
        status: 'success',
        data: {
          id: 'mock-user-id',
          email: 'instructor@example.com',
          firstName: 'Instructor',
          lastName: 'Test',
          role: 'INSTRUCTOR',
          userRole: 'INSTRUCTOR'
        }
      };
      // Delay the response slightly to simulate real network conditions
      await new Promise(r => setTimeout(r, 100));
      await route.fulfill({ json });
    });

    // 3. Fill in login form
    await page.fill('input[name="email"]', 'instructor@example.com');
    await page.fill('input[name="password"]', 'password123');
    await page.click('button[type="submit"]');

    // 4. Verify we are redirected to instructor dashboard
    await expect(page).toHaveURL(/.*\/instructor.*/);
    
    // Ensure dashboard loads (meaning RoleGuard passed)
    await expect(page.locator('text=Verifying session...')).toBeHidden();

    // 5. Refresh the page
    await page.reload();

    // 6. Verify we stay on the instructor dashboard after refresh
    await expect(page).toHaveURL(/.*\/instructor.*/);
    
    // Check that we didn't get redirected to /student
    await expect(page).not.toHaveURL(/.*\/student.*/);
  });
});
