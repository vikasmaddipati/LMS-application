"use client";

export type WorkspaceRole = 'INSTRUCTOR' | 'STUDENT' | 'ADMIN' | 'SUPER_ADMIN';

/**
 * Resolves the active workspace role based on URL path or tab-scoped sessionStorage context
 */
export function getWorkspaceRole(pathname?: string): WorkspaceRole {
  if (typeof window === 'undefined') return 'STUDENT';

  const currentPath = pathname || window.location.pathname;

  if (currentPath.startsWith('/instructor')) {
    return 'INSTRUCTOR';
  }
  if (currentPath.startsWith('/student')) {
    return 'STUDENT';
  }
  if (currentPath.startsWith('/admin') || currentPath.startsWith('/super-admin') || currentPath.startsWith('/tenant-management')) {
    return 'ADMIN';
  }

  // Check tab-scoped sessionStorage fallback
  const tabRole = sessionStorage.getItem('lms_active_role');
  if (tabRole === 'INSTRUCTOR' || tabRole === 'TEACHER' || tabRole === 'ADMIN') {
    return 'INSTRUCTOR';
  }
  if (tabRole === 'STUDENT') {
    return 'STUDENT';
  }

  return 'STUDENT';
}

/**
 * Retrieves workspace-isolated token and user profile
 */
export function getWorkspaceAuth(pathname?: string) {
  if (typeof window === 'undefined') {
    return { token: null, refreshToken: null, user: null, role: 'STUDENT' as WorkspaceRole };
  }

  const role = getWorkspaceRole(pathname);
  const isInstructor = role === 'INSTRUCTOR' || role === 'ADMIN';

  const tokenKey = isInstructor ? 'lms_instructor_access_token' : 'lms_student_access_token';
  const legacyTokenKey = isInstructor ? 'lms_instructor_token' : 'lms_student_token';
  const refreshKey = isInstructor ? 'lms_instructor_refresh_token' : 'lms_student_refresh_token';
  const userKey = isInstructor ? 'lms_instructor_user' : 'lms_student_user';

  // Read workspace-specific keys first, with fallback to legacy keys if matching role
  let token = localStorage.getItem(tokenKey) || localStorage.getItem(legacyTokenKey) || sessionStorage.getItem(tokenKey);
  let refreshToken = localStorage.getItem(refreshKey) || sessionStorage.getItem(refreshKey);
  let userStr = localStorage.getItem(userKey) || sessionStorage.getItem(userKey);

  // Fallback to legacy single key if role matches
  if (!token) {
    const rawLegacyToken = localStorage.getItem('lms_access_token') || localStorage.getItem('lms_token');
    const rawLegacyUser = localStorage.getItem('lms_user');
    if (rawLegacyUser) {
      try {
        const parsed = JSON.parse(rawLegacyUser);
        const parsedRole = (parsed?.role || parsed?.userRole || '').toUpperCase();
        const parsedIsInstructor = parsedRole === 'INSTRUCTOR' || parsedRole === 'TEACHER' || parsedRole === 'ADMIN';
        if (parsedIsInstructor === isInstructor) {
          token = rawLegacyToken;
          userStr = rawLegacyUser;
        }
      } catch (_) {}
    }
  }

  let user: any = null;
  if (userStr) {
    try {
      user = JSON.parse(userStr);
    } catch (_) {}
  }

  return { token: token && token !== 'null' && token !== 'undefined' ? token.trim() : null, refreshToken, user, role };
}

/**
 * Saves authentication credentials into role/workspace-namespaced storage
 */
export function setWorkspaceAuth(user: any, token: string, refreshToken?: string) {
  if (typeof window === 'undefined') return;

  const rawRole = (user?.role || user?.userRole || 'STUDENT').toUpperCase();
  const isInstructor = rawRole === 'INSTRUCTOR' || rawRole === 'TEACHER' || rawRole === 'ADMIN' || rawRole === 'SUPER_ADMIN';
  const targetRole: WorkspaceRole = isInstructor ? 'INSTRUCTOR' : 'STUDENT';

  // Set tab-scoped sessionStorage context
  sessionStorage.setItem('lms_active_role', targetRole);

  const tokenKey = isInstructor ? 'lms_instructor_access_token' : 'lms_student_access_token';
  const legacyTokenKey = isInstructor ? 'lms_instructor_token' : 'lms_student_token';
  const refreshKey = isInstructor ? 'lms_instructor_refresh_token' : 'lms_student_refresh_token';
  const userKey = isInstructor ? 'lms_instructor_user' : 'lms_student_user';

  if (token) {
    localStorage.setItem(tokenKey, token);
    localStorage.setItem(legacyTokenKey, token);
    sessionStorage.setItem(tokenKey, token);

    // Also update current active token key for general compatibility
    localStorage.setItem('lms_access_token', token);
    localStorage.setItem('lms_token', token);
  }

  if (refreshToken) {
    localStorage.setItem(refreshKey, refreshToken);
    sessionStorage.setItem(refreshKey, refreshToken);
    localStorage.setItem('lms_refresh_token', refreshToken);
  }

  if (user) {
    const userStr = JSON.stringify(user);
    localStorage.setItem(userKey, userStr);
    sessionStorage.setItem(userKey, userStr);
    localStorage.setItem('lms_user', userStr);
  }
}

/**
 * Clears workspace-isolated credentials for a specific workspace
 */
export function clearWorkspaceAuth(roleOrPath?: string) {
  if (typeof window === 'undefined') return;

  const role = getWorkspaceRole(roleOrPath);
  const isInstructor = role === 'INSTRUCTOR' || role === 'ADMIN';

  const tokenKey = isInstructor ? 'lms_instructor_access_token' : 'lms_student_access_token';
  const legacyTokenKey = isInstructor ? 'lms_instructor_token' : 'lms_student_token';
  const refreshKey = isInstructor ? 'lms_instructor_refresh_token' : 'lms_student_refresh_token';
  const userKey = isInstructor ? 'lms_instructor_user' : 'lms_student_user';

  localStorage.removeItem(tokenKey);
  localStorage.removeItem(legacyTokenKey);
  localStorage.removeItem(refreshKey);
  localStorage.removeItem(userKey);
  sessionStorage.removeItem(tokenKey);
  sessionStorage.removeItem(legacyTokenKey);
  sessionStorage.removeItem(refreshKey);
  sessionStorage.removeItem(userKey);
  sessionStorage.removeItem('lms_active_role');

  // If active user matches logged out role, clear fallback keys
  const legacyUserStr = localStorage.getItem('lms_user');
  if (legacyUserStr) {
    try {
      const parsed = JSON.parse(legacyUserStr);
      const parsedRole = (parsed?.role || parsed?.userRole || '').toUpperCase();
      const parsedIsInstructor = parsedRole === 'INSTRUCTOR' || parsedRole === 'TEACHER' || parsedRole === 'ADMIN';
      if (parsedIsInstructor === isInstructor) {
        localStorage.removeItem('lms_access_token');
        localStorage.removeItem('lms_token');
        localStorage.removeItem('lms_refresh_token');
        localStorage.removeItem('lms_user');
      }
    } catch (_) {
      localStorage.removeItem('lms_access_token');
      localStorage.removeItem('lms_token');
      localStorage.removeItem('lms_refresh_token');
      localStorage.removeItem('lms_user');
    }
  }
}
