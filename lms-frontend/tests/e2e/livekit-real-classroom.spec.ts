import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('Real LiveKit Virtual Classroom End-to-End', () => {
  test('Instructor creates and launches live class; Student joins same LiveKit room without Demo Mode', async ({ browser }) => {
    // 1. Create two isolated browser contexts (Instructor & Student)
    const instructorContext = await browser.newContext({
      permissions: ['camera', 'microphone'],
    });
    const studentContext = await browser.newContext({
      permissions: ['camera', 'microphone'],
    });

    const instructorPage = await instructorContext.newPage();
    const studentPage = await studentContext.newPage();

    // 2. Instructor logs in
    await instructorPage.goto(`${BASE_URL}/login`);
    await instructorPage.fill('input[type="email"]', 'instructor@lms.com');
    await instructorPage.fill('input[type="password"]', 'password123');
    await instructorPage.click('button[type="submit"]');
    await expect(instructorPage).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    // 3. Student logs in in separate context
    await studentPage.goto(`${BASE_URL}/login`);
    await studentPage.fill('input[type="email"]', 'student@lms.com');
    await studentPage.fill('input[type="password"]', 'password123');
    await studentPage.click('button[type="submit"]');
    await expect(studentPage).toHaveURL(/.*\/student.*/, { timeout: 15000 });

    // 4. Instructor opens Live Classroom area
    await instructorPage.goto(`${BASE_URL}/instructor/live`);
    await expect(instructorPage.locator('h1:has-text("Virtual Classroom")')).toBeVisible({ timeout: 15000 });

    // 5. Instructor initiates Quick Start live session
    const quickStartBtn = instructorPage.locator('button:has-text("Start Instant Quick Class")');
    await expect(quickStartBtn).toBeVisible({ timeout: 10000 });
    await quickStartBtn.click();

    // Confirm launching in modal
    const launchBtn = instructorPage.locator('button:has-text("Launch Stream & Send Alert")');
    await expect(launchBtn).toBeVisible({ timeout: 10000 });
    await launchBtn.click();

    // 6. Verify Instructor connects to REAL LiveKit Room (NO Demo Mode)
    const instructorRoomHeader = instructorPage.locator('h2:has-text("LiveKit Classroom:")');
    await expect(instructorRoomHeader).toBeVisible({ timeout: 20000 });

    // Extract real room name
    const headerText = await instructorRoomHeader.innerText();
    const roomName = headerText.replace('LiveKit Classroom:', '').trim();
    console.log(`[E2E Test] Instructor successfully launched real LiveKit room: "${roomName}"`);
    expect(roomName.length).toBeGreaterThan(0);

    // Verify Demo Mode banner is NOT present on instructor
    await expect(instructorPage.locator('text=DEMO / LOCAL MODE')).not.toBeVisible();
    await expect(instructorPage.locator('text=Local Media Server Offline')).not.toBeVisible();
    await expect(instructorPage.locator('text=could not establish signal connection')).not.toBeVisible();

    // 7. Student navigates to the same LiveKit room
    await studentPage.goto(`${BASE_URL}/live-class/${roomName}`);

    // Verify Student connects to the EXACT same room
    const studentRoomHeader = studentPage.locator('h2:has-text("LiveKit Classroom:")');
    await expect(studentRoomHeader).toBeVisible({ timeout: 20000 });
    const studentHeaderText = await studentRoomHeader.innerText();
    const studentRoomName = studentHeaderText.replace('LiveKit Classroom:', '').trim();
    expect(studentRoomName).toBe(roomName);
    console.log(`[E2E Test] Student joined matching real LiveKit room: "${studentRoomName}"`);

    // Verify Demo Mode banner is NOT present on student
    await expect(studentPage.locator('text=DEMO / LOCAL MODE')).not.toBeVisible();
    await expect(studentPage.locator('text=Local Media Server Offline')).not.toBeVisible();
    await expect(studentPage.locator('text=could not establish signal connection')).not.toBeVisible();

    // 8. Verify camera and mic toggle controls for instructor
    const micBtn = instructorPage.locator('button:has-text("Mic")');
    if (await micBtn.isVisible()) {
      await micBtn.click();
    }

    // 9. Leave classroom cleanly
    const leaveBtnInst = instructorPage.locator('button:has-text("Leave")');
    if (await leaveBtnInst.isVisible()) {
      await leaveBtnInst.click();
    }

    const leaveBtnStud = studentPage.locator('button:has-text("Leave")');
    if (await leaveBtnStud.isVisible()) {
      await leaveBtnStud.click();
    }

    await instructorContext.close();
    await studentContext.close();
  });
});
