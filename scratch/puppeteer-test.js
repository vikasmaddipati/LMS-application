const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: false, defaultViewport: null, args: ['--start-maximized'] });
  const page = await browser.newPage();
  
  await page.goto('http://localhost:3000/login');
  
  await page.waitForSelector('input[type="email"]', { visible: true, timeout: 10000 });
  await page.type('input[type="email"]', 'instructor@lms.com', { delay: 100 });
  await page.type('input[type="password"]', 'password123', { delay: 100 });
  
  await page.click('button[type="submit"]');
  console.log('Instructor login submitted...');
  
  await new Promise(r => setTimeout(r, 8000));
  
  try {
    await page.goto('http://localhost:3000/instructor/live-classes');
    console.log('Navigated to Instructor Live Classes!');
  } catch (e) {}

  const studentPage = await browser.newPage();
  await studentPage.goto('http://localhost:3000/login');
  await studentPage.waitForSelector('input[type="email"]', { visible: true, timeout: 10000 });
  
  await studentPage.type('input[type="email"]', 'student@lms.com', { delay: 100 });
  await studentPage.type('input[type="password"]', 'password123', { delay: 100 });
  await studentPage.click('button[type="submit"]');
  console.log('Student login submitted...');
  
  await new Promise(r => setTimeout(r, 8000));
  
  try {
    await studentPage.goto('http://localhost:3000/student/live-classes');
    console.log('Navigated to Student Live Classes!');
  } catch (e) {}

  console.log('Done! The browser will stay open for you to test.');
})();
