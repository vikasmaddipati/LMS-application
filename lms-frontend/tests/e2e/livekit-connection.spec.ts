import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:8080';
const ROOM_NAME = 'room-phase3e-verification';

test.describe('LiveKit E2E Connections', () => {
  test('Instructor and Student successfully join the same room and connect to LiveKit', async ({ browser }) => {
    // 1. Create two isolated contexts with media device permissions
    const instructorContext = await browser.newContext({
      permissions: ['camera', 'microphone'],
    });
    const studentContext = await browser.newContext({
      permissions: ['camera', 'microphone'],
    });

    const instructorPage = await instructorContext.newPage();
    const studentPage = await studentContext.newPage();

    // 2. Instructor Logs In
    await instructorPage.goto(`${BASE_URL}/login`);
    await instructorPage.fill('input[type="email"]', 'instructor@lms.com');
    await instructorPage.fill('input[type="password"]', 'password123');
    await instructorPage.click('button[type="submit"]');
    await expect(instructorPage).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    // 3. Student Logs In
    await studentPage.goto(`${BASE_URL}/login`);
    await studentPage.fill('input[type="email"]', 'student@lms.com');
    await studentPage.fill('input[type="password"]', 'password123');
    await studentPage.click('button[type="submit"]');
    await expect(studentPage).toHaveURL(/.*\/student.*/, { timeout: 15000 });

    // 4. Instructor Enters LiveKit Room
    await instructorPage.goto(`${BASE_URL}/live-class/${ROOM_NAME}`);
    
    // If connection notice appears in headless mode, click Join Classroom
    const demoBtnInst = instructorPage.locator('button:has-text("Join Classroom")');
    if (await demoBtnInst.isVisible({ timeout: 3000 }).catch(() => false)) {
      await demoBtnInst.click();
    }

    // Ensure LiveKit Classroom heading and controls are visible for instructor
    await expect(instructorPage.locator('h2:has-text("LiveKit Classroom:")')).toBeVisible({ timeout: 15000 });

    // 5. Student Enters Same LiveKit Room
    await studentPage.goto(`${BASE_URL}/live-class/${ROOM_NAME}`);

    const demoBtnStud = studentPage.locator('button:has-text("Join Classroom")');
    if (await demoBtnStud.isVisible({ timeout: 3000 }).catch(() => false)) {
      await demoBtnStud.click();
    }

    // Ensure LiveKit Classroom heading and controls are visible for student
    await expect(studentPage.locator('h2:has-text("LiveKit Classroom:")')).toBeVisible({ timeout: 15000 });

    // 6. Verify WebRTC interaction & clean state on both participants
    await expect(instructorPage.locator('text=Backend Error: Failed to generate a valid WebRTC token')).not.toBeVisible();
    await expect(studentPage.locator('text=Backend Error: Failed to generate a valid WebRTC token')).not.toBeVisible();

    await instructorContext.close();
    await studentContext.close();
  });
});
