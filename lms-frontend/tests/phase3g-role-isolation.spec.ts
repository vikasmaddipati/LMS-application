import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

test.describe('Phase 3G — Comprehensive 6-Role Lifecycle & Multi-Context Isolation Gate', () => {

  test('1. Student Role: Login & Multi-Cycle Refresh Persistence', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'student@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/student.*/, { timeout: 15000 });

    for (let i = 1; i <= 3; i++) {
      await page.reload();
      await expect(page).toHaveURL(/.*\/student.*/, { timeout: 10000 });
      const role = await page.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      expect(role?.toUpperCase()).toBe('STUDENT');
    }
  });

  test('2. Instructor Role: Login & Multi-Cycle Refresh Persistence', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'instructor@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    for (let i = 1; i <= 3; i++) {
      await page.reload();
      await expect(page).toHaveURL(/.*\/instructor.*/, { timeout: 10000 });
      const role = await page.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      expect(role?.toUpperCase()).toBe('INSTRUCTOR');
    }
  });

  test('3. Admin Role: Login & Multi-Cycle Refresh Persistence', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'admin@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/admin.*/, { timeout: 15000 });

    for (let i = 1; i <= 3; i++) {
      await page.reload();
      await expect(page).toHaveURL(/.*\/admin.*/, { timeout: 10000 });
      const role = await page.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      expect(role?.toUpperCase()).toBe('ADMIN');
    }
  });

  test('4. Parent Role: Login & Multi-Cycle Refresh Persistence', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'parent@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/parent.*/, { timeout: 15000 });

    for (let i = 1; i <= 3; i++) {
      await page.reload();
      await expect(page).toHaveURL(/.*\/parent.*/, { timeout: 10000 });
      const role = await page.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      expect(role?.toUpperCase()).toBe('PARENT');
    }
  });

  test('5. Super Admin Role: Login & Multi-Cycle Refresh Persistence', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'superadmin@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/super-admin.*/, { timeout: 15000 });

    for (let i = 1; i <= 3; i++) {
      await page.reload();
      await expect(page).toHaveURL(/.*\/super-admin.*/, { timeout: 10000 });
      const role = await page.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      expect(role?.toUpperCase()).toBe('SUPER_ADMIN');
    }
  });

  test('6. Partner Role: Login & Multi-Cycle Refresh Persistence', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'partner@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    await expect(page).toHaveURL(/.*\/partner.*/, { timeout: 15000 });

    for (let i = 1; i <= 3; i++) {
      await page.reload();
      const role = await page.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      expect(role?.toUpperCase()).toBe('PARTNER');
    }
  });

  test('7. CRITICAL 4-CONTEXT PARALLEL ROLE ISOLATION: Simultaneous Sessions with Repeated Reloads', async ({ browser }) => {
    const contextInstructor = await browser.newContext();
    const pageInstructor = await contextInstructor.newPage();

    const contextStudent = await browser.newContext();
    const pageStudent = await contextStudent.newPage();

    const contextAdmin = await browser.newContext();
    const pageAdmin = await contextAdmin.newPage();

    const contextPartner = await browser.newContext();
    const pagePartner = await contextPartner.newPage();

    // Authenticate all 4 contexts in parallel
    await pageInstructor.goto(`${BASE_URL}/login`);
    await pageInstructor.fill('input[type="email"]', 'instructor@lms.com');
    await pageInstructor.fill('input[type="password"]', 'password123');
    await pageInstructor.click('button[type="submit"]');
    await expect(pageInstructor).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    await pageStudent.goto(`${BASE_URL}/login`);
    await pageStudent.fill('input[type="email"]', 'student@lms.com');
    await pageStudent.fill('input[type="password"]', 'password123');
    await pageStudent.click('button[type="submit"]');
    await expect(pageStudent).toHaveURL(/.*\/student.*/, { timeout: 15000 });

    await pageAdmin.goto(`${BASE_URL}/login`);
    await pageAdmin.fill('input[type="email"]', 'admin@lms.com');
    await pageAdmin.fill('input[type="password"]', 'password123');
    await pageAdmin.click('button[type="submit"]');
    await expect(pageAdmin).toHaveURL(/.*\/admin.*/, { timeout: 15000 });

    await pagePartner.goto(`${BASE_URL}/login`);
    await pagePartner.fill('input[type="email"]', 'partner@lms.com');
    await pagePartner.fill('input[type="password"]', 'password123');
    await pagePartner.click('button[type="submit"]');
    await expect(pagePartner).toHaveURL(/.*\/partner.*/, { timeout: 15000 });

    // Alternating reloads across all contexts
    for (let round = 1; round <= 3; round++) {
      await pageInstructor.reload();
      await pageStudent.reload();
      await pageAdmin.reload();
      await pagePartner.reload();

      const roleInst = await pageInstructor.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      const roleStud = await pageStudent.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      const roleAdmin = await pageAdmin.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      const rolePart = await pagePartner.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });

      expect(roleInst?.toUpperCase()).toBe('INSTRUCTOR');
      expect(roleStud?.toUpperCase()).toBe('STUDENT');
      expect(roleAdmin?.toUpperCase()).toBe('ADMIN');
      expect(rolePart?.toUpperCase()).toBe('PARTNER');

      expect(pageInstructor.url()).toContain('/instructor');
      expect(pageStudent.url()).toContain('/student');
      expect(pageAdmin.url()).toContain('/admin');
      expect(pagePartner.url()).toContain('/partner');
    }

    await contextInstructor.close();
    await contextStudent.close();
    await contextAdmin.close();
    await contextPartner.close();
  });
});
