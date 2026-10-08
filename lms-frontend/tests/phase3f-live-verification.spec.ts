import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

test.describe('Phase 3F — Multi-Role Authentication & Session Isolation (Deployed NGINX Stack)', () => {

  test('1. Student Lifecycle: Login, Refresh, and Session Persistence', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'student@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/student.*/, { timeout: 15000 });
    
    // Refresh page and ensure session persists
    await page.reload();
    await expect(page).toHaveURL(/.*\/student.*/, { timeout: 10000 });

    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('STUDENT');
  });

  test('2. Instructor Lifecycle: Login, Refresh, and Dashboard Verification', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'instructor@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    await page.reload();
    await expect(page).toHaveURL(/.*\/instructor.*/, { timeout: 10000 });

    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('INSTRUCTOR');
  });

  test('3. Admin Lifecycle: Login, Refresh, and Dashboard Verification', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'admin@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/admin.*/, { timeout: 15000 });

    await page.reload();
    await expect(page).toHaveURL(/.*\/admin.*/, { timeout: 10000 });

    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('ADMIN');
  });

  test('4. Parent Lifecycle: Login, Refresh, and Dashboard Verification', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'parent@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/parent.*/, { timeout: 15000 });

    await page.reload();
    await expect(page).toHaveURL(/.*\/parent.*/, { timeout: 10000 });

    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('PARENT');
  });

  test('5. Super Admin Lifecycle: Login, Refresh, and Dashboard Route Verification', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'superadmin@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/super-admin.*/, { timeout: 15000 });

    await page.reload();
    await expect(page).toHaveURL(/.*\/super-admin.*/, { timeout: 10000 });

    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('SUPER_ADMIN');
  });

  test('6. CRITICAL MULTI-ROLE & MULTI-CONTEXT ISOLATION AUDIT', async ({ browser }) => {
    // Context A: Instructor
    const contextA = await browser.newContext();
    const pageA = await contextA.newPage();

    // Context B: Student
    const contextB = await browser.newContext();
    const pageB = await contextB.newPage();

    // Context C: Admin
    const contextC = await browser.newContext();
    const pageC = await contextC.newPage();

    // 1. Authenticate Instructor in Context A
    await pageA.goto(`${BASE_URL}/login`);
    await pageA.fill('input[type="email"]', 'instructor@lms.com');
    await pageA.fill('input[type="password"]', 'password123');
    await pageA.click('button[type="submit"]');
    await expect(pageA).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    // 2. Authenticate Student in Context B
    await pageB.goto(`${BASE_URL}/login`);
    await pageB.fill('input[type="email"]', 'student@lms.com');
    await pageB.fill('input[type="password"]', 'password123');
    await pageB.click('button[type="submit"]');
    await expect(pageB).toHaveURL(/.*\/student.*/, { timeout: 15000 });

    // 3. Authenticate Admin in Context C
    await pageC.goto(`${BASE_URL}/login`);
    await pageC.fill('input[type="email"]', 'admin@lms.com');
    await pageC.fill('input[type="password"]', 'password123');
    await pageC.click('button[type="submit"]');
    await expect(pageC).toHaveURL(/.*\/admin.*/, { timeout: 15000 });

    // 4. Repeated alternating reloads across all three contexts
    for (let round = 1; round <= 3; round++) {
      await pageA.reload();
      await pageB.reload();
      await pageC.reload();

      const roleA = await pageA.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      const roleB = await pageB.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      const roleC = await pageC.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });

      expect(roleA?.toUpperCase()).toBe('INSTRUCTOR');
      expect(roleB?.toUpperCase()).toBe('STUDENT');
      expect(roleC?.toUpperCase()).toBe('ADMIN');
      expect(pageA.url()).toContain('/instructor');
      expect(pageB.url()).toContain('/student');
      expect(pageC.url()).toContain('/admin');
    }

    await contextA.close();
    await contextB.close();
    await contextC.close();
  });
});
