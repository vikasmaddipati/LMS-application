import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';

test.describe('Phase 3E Deployed Stack Verification', () => {

  test('1. Student Login and Dashboard Navigation via Deployed NGINX Stack', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'student@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Wait for redirect to student portal
    await expect(page).toHaveURL(/.*\/student.*/, { timeout: 15000 });
    
    // Validate student session state from lms_user
    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('STUDENT');
  });

  test('2. Instructor Login and Dashboard Navigation via Deployed NGINX Stack', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'instructor@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Wait for redirect to instructor portal
    await expect(page).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    // Validate instructor session state
    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('INSTRUCTOR');
  });

  test('3. Admin Login and Dashboard Navigation via Deployed NGINX Stack', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'admin@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Wait for redirect to admin portal
    await expect(page).toHaveURL(/.*\/admin.*/, { timeout: 15000 });

    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('ADMIN');
  });

  test('4. Parent Login and Dashboard Navigation via Deployed NGINX Stack', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'parent@lms.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');

    // Wait for redirect to parent portal
    await expect(page).toHaveURL(/.*\/parent.*/, { timeout: 15000 });

    const role = await page.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(role?.toUpperCase()).toBe('PARENT');
  });

  test('5. CRITICAL AUTH ISOLATION: Simultaneous Multi-Role Sessions with Repeated Refresh', async ({ browser }) => {
    // Create Context A (Instructor)
    const contextInstructor = await browser.newContext();
    const pageInstructor = await contextInstructor.newPage();

    // Create Context B (Student)
    const contextStudent = await browser.newContext();
    const pageStudent = await contextStudent.newPage();

    // Login Instructor in Context A
    await pageInstructor.goto(`${BASE_URL}/login`);
    await pageInstructor.fill('input[type="email"]', 'instructor@lms.com');
    await pageInstructor.fill('input[type="password"]', 'password123');
    await pageInstructor.click('button[type="submit"]');
    await expect(pageInstructor).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    // Login Student in Context B
    await pageStudent.goto(`${BASE_URL}/login`);
    await pageStudent.fill('input[type="email"]', 'student@lms.com');
    await pageStudent.fill('input[type="password"]', 'password123');
    await pageStudent.click('button[type="submit"]');
    await expect(pageStudent).toHaveURL(/.*\/student.*/, { timeout: 15000 });

    // Verify initial states
    const initialRoleA = await pageInstructor.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    const initialRoleB = await pageStudent.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    expect(initialRoleA?.toUpperCase()).toBe('INSTRUCTOR');
    expect(initialRoleB?.toUpperCase()).toBe('STUDENT');

    // Perform 5 alternating reloads on both contexts
    for (let i = 0; i < 5; i++) {
      await pageInstructor.reload();
      await pageStudent.reload();

      await expect(pageInstructor).toHaveURL(/.*\/instructor.*/);
      await expect(pageStudent).toHaveURL(/.*\/student.*/);

      const currentRoleA = await pageInstructor.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });
      const currentRoleB = await pageStudent.evaluate(() => {
        const u = sessionStorage.getItem('lms_user');
        return u ? JSON.parse(u).role : null;
      });

      expect(currentRoleA?.toUpperCase()).toBe('INSTRUCTOR');
      expect(currentRoleB?.toUpperCase()).toBe('STUDENT');
    }

    await contextInstructor.close();
    await contextStudent.close();
  });
});
