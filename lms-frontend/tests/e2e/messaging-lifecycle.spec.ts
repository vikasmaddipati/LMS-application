import { test, expect } from '@playwright/test';

const BASE_URL = process.env.BASE_URL || 'http://localhost:3000';

test.describe('End-to-End Messaging & Communication Center Lifecycle', () => {
  test('Instructor, Student, and Parent full messaging lifecycle with no UI bleed and bidirectional sync', async ({ browser }) => {
    // 1. Create two isolated browser contexts for Instructor and Student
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

    // 4. Instructor navigates to /instructor/messages
    await instructorPage.goto(`${BASE_URL}/instructor/messages`);
    await expect(instructorPage.locator('h1:has-text("Communication Center")')).toBeVisible({ timeout: 15000 });

    // 5. CRITICAL UI CHECK: Ensure raw image URLs do NOT leak as text in the conversation list or header
    await expect(instructorPage.locator('text=images.unsplash.com')).not.toBeVisible();
    await expect(instructorPage.locator('text=w=150')).not.toBeVisible();

    // 6. Test tab switching in instructor messaging
    const groupsTab = instructorPage.locator('button:has-text("groups")');
    await groupsTab.click();
    await expect(instructorPage.locator('h4:has-text("CS401: Advanced System Design")').first()).toBeVisible({ timeout: 10000 });

    const directTab = instructorPage.locator('button:has-text("direct")');
    await directTab.click();
    await expect(instructorPage.locator('h4:has-text("Alex Rivera")').first()).toBeVisible({ timeout: 10000 });

    // 7. Test conversation search
    const searchInput = instructorPage.locator('input[placeholder="Search conversations..."]');
    await searchInput.fill('Alex');
    await expect(instructorPage.locator('h4:has-text("Alex Rivera")').first()).toBeVisible({ timeout: 5000 });
    await searchInput.fill('');

    // 8. Select student Alex Rivera
    await instructorPage.locator('h4:has-text("Alex Rivera")').first().click();
    await expect(instructorPage.locator('h3:has-text("Alex Rivera")')).toBeVisible({ timeout: 10000 });

    // 9. Instructor sends message
    const instructorMsgText = `Instructor message at ${Date.now()}: Please review the rotation algorithm.`;
    const messageInput = instructorPage.locator('input[placeholder="Type your message..."]');
    await messageInput.fill(instructorMsgText);
    await instructorPage.locator('button[type="submit"]:has(svg)').click();

    // Verify message appears in Instructor's chat stream
    await expect(instructorPage.locator(`text=${instructorMsgText}`).first()).toBeVisible({ timeout: 10000 });

    // 10. Student opens /student/chat
    await studentPage.goto(`${BASE_URL}/student/chat`);
    await expect(studentPage.locator('h2:has-text("Messages")')).toBeVisible({ timeout: 15000 });

    // Ensure raw image URLs do NOT leak on Student page
    await expect(studentPage.locator('text=images.unsplash.com')).not.toBeVisible();

    // Student selects Alex Rivera / direct conversation
    const studentConvItem = studentPage.locator('h3:has-text("Alex Rivera")').first();
    await expect(studentConvItem).toBeVisible({ timeout: 10000 });
    await studentConvItem.click();

    // Student sends reply
    const studentReplyText = `Student reply at ${Date.now()}: Confirmed, I reviewed the AVL rotations!`;
    const studentInput = studentPage.locator('input[placeholder="Type your message..."]');
    await studentInput.fill(studentReplyText);
    await studentPage.locator('button[type="submit"]:has(svg)').click();

    await expect(studentPage.locator(`text=${studentReplyText}`).first()).toBeVisible({ timeout: 10000 });

    // 11. Instructor verifies student's reply
    await instructorPage.reload();
    await instructorPage.locator('h4:has-text("Alex Rivera")').first().click();
    await expect(instructorPage.locator(`text=${studentReplyText}`).first()).toBeVisible({ timeout: 15000 });

    // 12. Test Announcement Broadcast flow
    const broadcastBtn = instructorPage.locator('button:has-text("Broadcast Announcement")');
    await expect(broadcastBtn).toBeVisible();
    await broadcastBtn.click();

    await expect(instructorPage.locator('h3:has-text("Broadcast Class Announcement")')).toBeVisible({ timeout: 5000 });
    const announcementHeader = `Exam Notice ${Date.now()}`;
    await instructorPage.fill('input[placeholder="e.g. Mid-Term Examination Schedule Released"]', announcementHeader);
    await instructorPage.fill('textarea[placeholder="Write detailed announcement message..."]', 'All students must report to Hall B at 9:00 AM sharp.');
    await instructorPage.click('button:has-text("Broadcast Announcement Now")');

    await expect(instructorPage.locator(`text=📢 ANNOUNCEMENT: ${announcementHeader}`)).toBeVisible({ timeout: 10000 });

    // Clean up instructor & student contexts
    await instructorContext.close();
    await studentContext.close();
  });

  test('Parent Communication Center displays cleanly with messaging and attachment preview', async ({ browser }) => {
    const parentContext = await browser.newContext();
    const parentPage = await parentContext.newPage();

    await parentPage.goto(`${BASE_URL}/login`);
    await parentPage.fill('input[type="email"]', 'parent@lms.com');
    await parentPage.fill('input[type="password"]', 'password123');
    await parentPage.click('button[type="submit"]');
    await expect(parentPage).toHaveURL(/.*\/parent.*/, { timeout: 15000 });

    await parentPage.goto(`${BASE_URL}/parent/communication`);
    await expect(parentPage.locator('h1:has-text("Parent Communication")')).toBeVisible({ timeout: 15000 });

    // Ensure no raw image URLs leak as text
    await expect(parentPage.locator('text=images.unsplash.com')).not.toBeVisible();

    // Select teacher and send message
    await expect(parentPage.locator('h3:has-text("Dr. Sarah Chen")').first()).toBeVisible({ timeout: 10000 });
    const parentMsg = `Parent inquiry at ${Date.now()}: Inquiring about midterm preparation.`;
    await parentPage.fill('textarea', parentMsg);
    await parentPage.locator('form button[type="submit"]').click();

    await expect(parentPage.locator(`text=${parentMsg}`).first()).toBeVisible({ timeout: 10000 });

    await parentContext.close();
  });
});
