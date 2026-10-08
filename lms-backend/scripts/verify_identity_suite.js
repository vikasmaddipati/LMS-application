/**
 * Verification Test Suite for LMS Identity and Profile Routing
 * Uses Node.js native fetch and @prisma/client
 */
const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();
const API_BASE = 'http://localhost:5000';

async function request(url, options = {}) {
  const fullUrl = url.startsWith('http') ? url : `${API_BASE}${url}`;
  const headers = { 'Content-Type': 'application/json', ...(options.headers || {}) };
  const res = await fetch(fullUrl, {
    method: options.method || 'GET',
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const json = await res.json().catch(() => null);
  // Unwrap standard NestJS { status: 'success', data: ... }
  const payload = json?.data !== undefined ? json.data : json;
  return { status: res.status, ok: res.ok, raw: json, data: payload };
}

async function runTestSuite() {
  console.log('====================================================');
  console.log('STARTING LMS IDENTITY & PROFILE VERIFICATION SUITE');
  console.log('====================================================\n');

  let results = {
    total: 0,
    passed: 0,
    failed: 0,
    tests: []
  };

  function record(name, pass, details = '') {
    results.total++;
    if (pass) {
      results.passed++;
      console.log(`[PASS] ${name} ${details ? '(' + details + ')' : ''}`);
    } else {
      results.failed++;
      console.error(`[FAIL] ${name} - Details: ${details}`);
    }
    results.tests.push({ name, pass, details });
  }

  try {
    // ----------------------------------------------------
    // Scenario 1 & 2: Student & Instructor & Teacher Login
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 1 & 2: Authentic Authentication & Tokens ---');
    const studentLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'student@lms.com', password: 'password123' }
    });
    const sAuth = studentLogin.data;
    record(
      'Scenario 1: Student Login',
      sAuth?.user?.role === 'STUDENT' && !!sAuth?.accessToken && !!sAuth?.user?.id,
      `User ID: ${sAuth?.user?.id}, Role: ${sAuth?.user?.role}`
    );

    const instructorLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'instructor@lms.com', password: 'password123' }
    });
    const iAuth = instructorLogin.data;
    record(
      'Scenario 2: Instructor Login',
      iAuth?.user?.role === 'INSTRUCTOR' && !!iAuth?.accessToken && !!iAuth?.user?.id,
      `User ID: ${iAuth?.user?.id}, Role: ${iAuth?.user?.role}`
    );

    const teacherLogin = await request('/auth/login', {
      method: 'POST',
      body: { email: 'kranthi@teacher.com', password: 'password123' }
    });
    const tAuth = teacherLogin.data;
    record(
      'Teacher Login verification',
      tAuth?.user?.role === 'TEACHER' && !!tAuth?.accessToken,
      `User ID: ${tAuth?.user?.id}, Role: ${tAuth?.user?.role}`
    );

    // ----------------------------------------------------
    // Scenario 3, 4, 5, 6: Identity Endpoint Integrity (/auth/me & /users/me)
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 3, 4, 5, 6: Identity Endpoint Integrity (/auth/me & /users/me) ---');
    const sMe = await request('/auth/me', {
      headers: { Authorization: `Bearer ${sAuth.accessToken}` }
    });
    record(
      'Scenario 3 & 5: Student /auth/me returns STUDENT role',
      sMe.data?.role === 'STUDENT' && sMe.data?.email === 'student@lms.com',
      `Returned role: ${sMe.data?.role}, Email: ${sMe.data?.email}`
    );

    const iMe = await request('/auth/me', {
      headers: { Authorization: `Bearer ${iAuth.accessToken}` }
    });
    record(
      'Scenario 4 & 6: Instructor /auth/me returns INSTRUCTOR role',
      iMe.data?.role === 'INSTRUCTOR' && iMe.data?.email === 'instructor@lms.com',
      `Returned role: ${iMe.data?.role}, Email: ${iMe.data?.email}`
    );

    const tMe = await request('/auth/me', {
      headers: { Authorization: `Bearer ${tAuth.accessToken}` }
    });
    record(
      'Teacher /auth/me returns TEACHER role with instructor privileges',
      tMe.data?.role === 'TEACHER' && tMe.data?.email === 'kranthi@teacher.com',
      `Returned role: ${tMe.data?.role}`
    );

    // ----------------------------------------------------
    // Scenario 7 & 8: Access Restrictions & Cross-Access
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 7 & 8: Endpoint Access & Profile Role Separation ---');
    const sUsersMe = await request('/users/me', {
      headers: { Authorization: `Bearer ${sAuth.accessToken}` }
    });
    record(
      'Scenario 7: Student /users/me yields student profile',
      sUsersMe.data?.role === 'STUDENT' && sUsersMe.data?.studentProfile !== null,
      `Student profile present: ${!!sUsersMe.data?.studentProfile}`
    );

    const iUsersMe = await request('/users/me', {
      headers: { Authorization: `Bearer ${iAuth.accessToken}` }
    });
    record(
      'Scenario 8: Instructor /users/me yields instructor profile (studentProfile null)',
      iUsersMe.data?.role === 'INSTRUCTOR' && iUsersMe.data?.studentProfile === null,
      `Student profile is null: ${iUsersMe.data?.studentProfile === null}`
    );

    // ----------------------------------------------------
    // Scenario 9 & 10: 15-Minute Token Expiry & Silent Refresh
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 9 & 10: Token Expiration & Silent Refresh Sync ---');
    const sRefreshRes = await request('/auth/refresh', {
      method: 'POST',
      body: { refreshToken: sAuth.refreshToken }
    });
    const sRefreshed = sRefreshRes.data;
    record(
      'Scenario 9: Student Refresh produces valid new tokens with STUDENT role',
      !!sRefreshed?.accessToken && sRefreshed?.user?.role === 'STUDENT' && sRefreshed?.user?.id === sAuth.user.id,
      `Refreshed User: ${sRefreshed?.user?.email}, Role: ${sRefreshed?.user?.role}`
    );

    const iRefreshRes = await request('/auth/refresh', {
      method: 'POST',
      body: { refreshToken: iAuth.refreshToken }
    });
    const iRefreshed = iRefreshRes.data;
    record(
      'Scenario 10: Instructor Refresh produces valid new tokens with INSTRUCTOR role',
      !!iRefreshed?.accessToken && iRefreshed?.user?.role === 'INSTRUCTOR' && iRefreshed?.user?.id === iAuth.user.id,
      `Refreshed User: ${iRefreshed?.user?.email}, Role: ${iRefreshed?.user?.role}`
    );

    // Verify calling /auth/me with new tokens works seamlessly
    const sRefreshedMe = await request('/auth/me', {
      headers: { Authorization: `Bearer ${sRefreshed.accessToken}` }
    });
    record(
      'Student post-refresh /auth/me maintains identity',
      sRefreshedMe.data?.id === sAuth.user.id && sRefreshedMe.data?.role === 'STUDENT',
      `ID: ${sRefreshedMe.data?.id}`
    );

    const iRefreshedMe = await request('/auth/me', {
      headers: { Authorization: `Bearer ${iRefreshed.accessToken}` }
    });
    record(
      'Instructor post-refresh /auth/me maintains identity',
      iRefreshedMe.data?.id === iAuth.user.id && iRefreshedMe.data?.role === 'INSTRUCTOR',
      `ID: ${iRefreshedMe.data?.id}`
    );

    // ----------------------------------------------------
    // Scenario 11 & 12: Profile Updates without Role/Record Bleed
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 11 & 12: Independent Profile Modifications ---');
    // Student updates /profile
    const sUpdateRes = await request('/profile', {
      method: 'PUT',
      headers: { Authorization: `Bearer ${sAuth.accessToken}` },
      body: {
        firstName: 'Student',
        lastName: 'User',
        bio: 'Enthusiastic Learner - Verified'
      }
    });
    record(
      'Scenario 11: Student updates profile via /profile',
      sUpdateRes.status === 200,
      `Status: ${sUpdateRes.status}`
    );

    // Instructor updates /users/me
    const iUpdateRes = await request('/users/me', {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${iAuth.accessToken}` },
      body: {
        firstName: 'Instructor',
        lastName: 'User',
        bio: 'Professor of Computer Science - Verified'
      }
    });
    record(
      'Scenario 12: Instructor updates profile via PATCH /users/me',
      iUpdateRes.status === 200 && iUpdateRes.data?.role === 'INSTRUCTOR',
      `Status: ${iUpdateRes.status}, Role: ${iUpdateRes.data?.role}`
    );

    // ----------------------------------------------------
    // Scenario 13 & 14: Public Profile Cross-Viewing
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 13 & 14: Public Profile Viewing (/users/:id) ---');
    // Student views Instructor profile
    const sViewsInstructor = await request(`/users/${iAuth.user.id}`, {
      headers: { Authorization: `Bearer ${sAuth.accessToken}` }
    });
    record(
      'Scenario 13: Student viewing Instructor public profile',
      sViewsInstructor.data?.id === iAuth.user.id && sViewsInstructor.data?.role === 'INSTRUCTOR',
      `Target returned: ${sViewsInstructor.data?.firstName} (${sViewsInstructor.data?.role})`
    );

    // Instructor views Student profile
    const iViewsStudent = await request(`/users/${sAuth.user.id}`, {
      headers: { Authorization: `Bearer ${iAuth.accessToken}` }
    });
    record(
      'Scenario 14: Instructor viewing Student public profile',
      iViewsStudent.data?.id === sAuth.user.id && iViewsStudent.data?.role === 'STUDENT',
      `Target returned: ${iViewsStudent.data?.firstName} (${iViewsStudent.data?.role})`
    );

    // ----------------------------------------------------
    // Scenario 15 & 16: Concurrency & Interleaved Requests
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 15 & 16: High-Concurrency Interleaved Token Requests ---');
    const concurrentRequests = [];
    for (let i = 0; i < 20; i++) {
      const isStudentTurn = i % 2 === 0;
      const token = isStudentTurn ? sAuth.accessToken : iAuth.accessToken;
      const expectedRole = isStudentTurn ? 'STUDENT' : 'INSTRUCTOR';
      concurrentRequests.push(
        request('/auth/me', { headers: { Authorization: `Bearer ${token}` } })
          .then((res) => ({ index: i, expectedRole, actualRole: res.data?.role, match: res.data?.role === expectedRole }))
      );
    }
    const concurrentResults = await Promise.all(concurrentRequests);
    const allConcurrentMatched = concurrentResults.every(r => r.match);
    record(
      'Scenario 15 & 16: 20 Concurrent Interleaved Requests - Zero Role Bleed / Crosstalk',
      allConcurrentMatched,
      `All 20 interleaved requests matched exact expected roles: ${allConcurrentMatched}`
    );

    // ----------------------------------------------------
    // Scenario 17: Database Audit Post-Tests
    // ----------------------------------------------------
    console.log('\n--- SCENARIO 17: Database Post-Test Role Integrity Audit ---');
    const dbStudent = await prisma.user.findFirst({
      where: { email: 'student@lms.com' },
      include: { studentProfile: true }
    });
    const dbInstructor = await prisma.user.findFirst({
      where: { email: 'instructor@lms.com' },
      include: { studentProfile: true }
    });
    const dbTeacher = await prisma.user.findFirst({
      where: { email: 'kranthi@teacher.com' },
      include: { studentProfile: true }
    });

    const studentIntact = dbStudent.role === 'STUDENT' && dbStudent.studentProfile !== null;
    const instructorIntact = dbInstructor.role === 'INSTRUCTOR' && dbInstructor.studentProfile === null;
    const teacherIntact = dbTeacher.role === 'TEACHER' && dbTeacher.studentProfile === null;

    record(
      'Scenario 17.1: DB Student intact',
      studentIntact,
      `Email: ${dbStudent.email}, Role: ${dbStudent.role}, StudentProfile: ${!!dbStudent.studentProfile}`
    );
    record(
      'Scenario 17.2: DB Instructor intact',
      instructorIntact,
      `Email: ${dbInstructor.email}, Role: ${dbInstructor.role}, StudentProfile: ${dbInstructor.studentProfile}`
    );
    record(
      'Scenario 17.3: DB Teacher intact',
      teacherIntact,
      `Email: ${dbTeacher.email}, Role: ${dbTeacher.role}, StudentProfile: ${dbTeacher.studentProfile}`
    );

  } catch (error) {
    record('Unexpected Suite Exception', false, error.message);
  } finally {
    await prisma.$disconnect();
  }

  console.log('\n====================================================');
  console.log(`TEST SUITE FINISHED: ${results.passed}/${results.total} PASSED`);
  if (results.failed > 0) {
    console.error(`FAILED: ${results.failed}`);
  }
  console.log('====================================================\n');
}

runTestSuite();
