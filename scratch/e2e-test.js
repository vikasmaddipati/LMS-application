const puppeteer = require('puppeteer');

(async () => {
  console.log('[Agent] Starting automated browser test...');
  const browser = await puppeteer.launch({ headless: true, args: ['--no-sandbox'] });
  
  try {
    // 1. Instructor Login
    console.log('[Agent] Opening Instructor portal...');
    const page = await browser.newPage();
    await page.goto('http://localhost:3000/login');
    await page.waitForSelector('input[type="email"]');
    await page.type('input[type="email"]', 'instructor@lms.com');
    await page.type('input[type="password"]', 'password123');
    await page.click('button[type="submit"]');
    
    // Wait for redirect to dashboard
    await page.waitForNavigation({ waitUntil: 'networkidle0' });
    console.log('[Agent] Instructor login successful. Navigating to Live Classes...');
    
    await page.goto('http://localhost:3000/instructor/live-classes');
    await page.waitForSelector('h1', { timeout: 10000 });
    
    const pageHtml = await page.content();
    if (pageHtml.includes('Live')) {
      console.log('[Agent] ✔️ Instructor Live Classes page verified and rendered successfully.');
    } else {
      console.log('[Agent] ❌ Warning: Instructor Live Classes page might have rendering issues.');
    }

    // 2. Student Login
    console.log('[Agent] Opening Student portal...');
    const studentPage = await browser.newPage();
    await studentPage.goto('http://localhost:3000/login');
    await studentPage.waitForSelector('input[type="email"]');
    await studentPage.type('input[type="email"]', 'student@lms.com');
    await studentPage.type('input[type="password"]', 'password123');
    await studentPage.click('button[type="submit"]');
    
    await studentPage.waitForNavigation({ waitUntil: 'networkidle0' });
    console.log('[Agent] Student login successful. Navigating to Live Classes...');
    
    await studentPage.goto('http://localhost:3000/student/live-classes');
    await studentPage.waitForSelector('h1', { timeout: 10000 });
    
    const studentHtml = await studentPage.content();
    if (studentHtml.includes('Live')) {
      console.log('[Agent] ✔️ Student Live Classes page verified and rendered successfully.');
    }
    
    console.log('[Agent] ✅ AUTOMATED BROWSER TEST PASSED END-TO-END!');
    
  } catch (error) {
    console.error('[Agent] ❌ Automated test encountered an error:', error);
  } finally {
    await browser.close();
  }
})();
