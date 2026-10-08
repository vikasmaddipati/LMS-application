import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('1-on-1 Coaching & Mentorship Lifecycle (Isolated Contexts)', () => {
  test('Instructor creates availability slot, student books slot, instructor sees booking without session crossover', async ({ browser }) => {
    // 1. Create two isolated browser contexts
    const instructorContext = await browser.newContext();
    const studentContext = await browser.newContext();

    const instructorPage = await instructorContext.newPage();
    const studentPage = await studentContext.newPage();

    // 2. Instructor logs in
    await instructorPage.goto(`${BASE_URL}/login`);
    await instructorPage.fill('input[type="email"]', 'instructor@lms.com');
    await instructorPage.fill('input[type="password"]', 'password123');
    await instructorPage.click('button[type="submit"]');
    await expect(instructorPage).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    // 3. Student logs in in isolated context
    await studentPage.goto(`${BASE_URL}/login`);
    await studentPage.fill('input[type="email"]', 'student@lms.com');
    await studentPage.fill('input[type="password"]', 'password123');
    await studentPage.click('button[type="submit"]');
    await expect(studentPage).toHaveURL(/.*\/student.*/, { timeout: 15000 });

    // 4. Instructor navigates to 1-on-1 Coaching
    await instructorPage.goto(`${BASE_URL}/instructor/coaching`);
    await expect(instructorPage.locator('h1:has-text("1-on-1 Coaching")')).toBeVisible({ timeout: 15000 });

    // 5. Fill and submit availability slot (future date)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 2);
    const startIso = tomorrow.toISOString().slice(0, 16); // YYYY-MM-DDTHH:mm
    tomorrow.setHours(tomorrow.getHours() + 1);
    const endIso = tomorrow.toISOString().slice(0, 16);

    const startInput = instructorPage.locator('input[type="datetime-local"]').first();
    const endInput = instructorPage.locator('input[type="datetime-local"]').nth(1);

    await startInput.fill(startIso);
    await endInput.fill(endIso);

    const createSlotBtn = instructorPage.locator('button:has-text("Create Availability Slot")');
    await expect(createSlotBtn).toBeVisible();
    await createSlotBtn.click();

    // 6. Verify slot creation success and persistence in UI
    await expect(instructorPage.locator('text=Coaching availability slot successfully created and saved to database!')).toBeVisible({ timeout: 15000 });
    await expect(instructorPage.locator('text=Cannot POST /v1/mentorship/slots')).not.toBeVisible();
    await expect(instructorPage.getByText('OPEN', { exact: true }).first()).toBeVisible({ timeout: 10000 });

    // 7. Student checks Expert Directory
    await studentPage.goto(`${BASE_URL}/student/experts`);
    await expect(studentPage.locator('h1:has-text("Expert Directory")')).toBeVisible({ timeout: 15000 });

    // Verify instructor appears in Expert Directory
    const instructorCard = studentPage.locator('div:has-text("Instructor User")').first();
    await expect(instructorCard).toBeVisible({ timeout: 15000 });

    // 8. Student books the available slot
    const bookSessionBtn = studentPage.locator('[data-slot="dialog-trigger"]:has-text("Book Session")').first();
    await expect(bookSessionBtn).toBeVisible({ timeout: 10000 });
    await bookSessionBtn.click();

    // In modal, click Book on the slot
    const slotBookBtn = studentPage.locator('button:has-text("Book")').last();
    await expect(slotBookBtn).toBeVisible({ timeout: 10000 });
    await slotBookBtn.click();

    // Verify confirmation message
    await expect(studentPage.locator('text=Session booked successfully!')).toBeVisible({ timeout: 10000 });

    // 9. Back in Instructor page: Verify booking appears
    await instructorPage.reload();
    await expect(instructorPage.locator('h1:has-text("1-on-1 Coaching")')).toBeVisible({ timeout: 15000 });

    // Check that Booked Student Sessions shows the booking
    await expect(instructorPage.locator('h4:has-text("Alex Student")').first()).toBeVisible({ timeout: 15000 });
    await expect(instructorPage.locator('text=CONFIRMED').first()).toBeVisible({ timeout: 10000 });

    // 10. Crucial: Verify multi-context session isolation (no crossover)
    const instructorUserRole = await instructorPage.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });
    const studentUserRole = await studentPage.evaluate(() => {
      const u = sessionStorage.getItem('lms_user');
      return u ? JSON.parse(u).role : null;
    });

    expect(instructorUserRole?.toUpperCase()).toBe('INSTRUCTOR');
    expect(studentUserRole?.toUpperCase()).toBe('STUDENT');

    // Clean up contexts
    await instructorContext.close();
    await studentContext.close();
  });

  test('Teacher Role: kranthi@teacher.com creates availability slot on /instructor/coaching successfully', async ({ page }) => {
    await page.goto(`${BASE_URL}/login`);
    await page.fill('input[type="email"]', 'kranthi@teacher.com');
    await page.fill('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL(/.*\/instructor.*/, { timeout: 15000 });

    await page.goto(`${BASE_URL}/instructor/coaching`);
    await expect(page.locator('h1:has-text("1-on-1 Coaching")')).toBeVisible({ timeout: 15000 });

    const nextWeek = new Date();
    nextWeek.setDate(nextWeek.getDate() + 5);
    const startIso = nextWeek.toISOString().slice(0, 16);
    nextWeek.setHours(nextWeek.getHours() + 1);
    const endIso = nextWeek.toISOString().slice(0, 16);

    const startInput = page.locator('input[type="datetime-local"]').first();
    const endInput = page.locator('input[type="datetime-local"]').nth(1);

    await startInput.fill(startIso);
    await endInput.fill(endIso);

    const createSlotBtn = page.locator('button:has-text("Create Availability Slot")');
    await expect(createSlotBtn).toBeVisible();
    await createSlotBtn.click();

    await expect(page.locator('text=Coaching availability slot successfully created and saved to database!')).toBeVisible({ timeout: 15000 });
    await expect(page.locator('text=Cannot POST /v1/mentorship/slots')).not.toBeVisible();
    await expect(page.getByText('OPEN', { exact: true }).first()).toBeVisible({ timeout: 10000 });
  });
});
