// Session management utilities
class SessionManager {
  constructor() {
    this.SESSION_KEY = 'sheetora_session';
    this.LAST_CHECK_KEY = 'sheetora_last_check';
    this.CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes
  }

  // Check if we should attempt session validation
  shouldCheckSession() {
    const lastCheck = localStorage.getItem(this.LAST_CHECK_KEY);
    if (!lastCheck) return true;
    
    const timeSinceLastCheck = Date.now() - parseInt(lastCheck);
    return timeSinceLastCheck > this.CHECK_INTERVAL;
  }

  // Check if we recently failed authentication (LOOP PREVENTION)
  hasRecentAuthFailure() {
    const lastFailure = localStorage.getItem('sheetora_auth_failure');
    if (!lastFailure) return false;
    
    const timeSinceFailure = Date.now() - parseInt(lastFailure);
    return timeSinceFailure < (2 * 60 * 1000); // 2 minutes prevention to reduce wait time
  }

  // Mark authentication failure
  markAuthFailure() {
    localStorage.setItem('sheetora_auth_failure', Date.now().toString());
  }

  // Mark that we've checked the session
  markSessionChecked() {
    localStorage.setItem(this.LAST_CHECK_KEY, Date.now().toString());
  }

  // Set session info when user logs in
  setSession(user) {
    localStorage.setItem(this.SESSION_KEY, JSON.stringify({
      user,
      timestamp: Date.now()
    }));
    this.markSessionChecked();
  }

  // Get cached session info
  getSession() {
    try {
      const session = localStorage.getItem(this.SESSION_KEY);
      return session ? JSON.parse(session) : null;
    } catch {
      return null;
    }
  }

  // Clear session when user logs out
  clearSession() {
    localStorage.removeItem(this.SESSION_KEY);
    localStorage.removeItem(this.LAST_CHECK_KEY);
    localStorage.removeItem('sheetora_auth_failure');
  }

  // Check if session exists and is recent
  hasValidSession() {
    const session = this.getSession();
    if (!session) return false;
    
    // Session expires after 24 hours of inactivity
    const SESSION_TIMEOUT = 24 * 60 * 60 * 1000;
    const isExpired = Date.now() - session.timestamp > SESSION_TIMEOUT;
    
    if (isExpired) {
      this.clearSession();
      return false;
    }
    
    return true;
  }

  // Update session timestamp on activity
  updateActivity() {
    const session = this.getSession();
    if (session) {
      session.timestamp = Date.now();
      localStorage.setItem(this.SESSION_KEY, JSON.stringify(session));
    }
  }

  // Check if we have a JWT token (basic check without API call)
  hasToken() {
    const token = localStorage.getItem('token');
    return !!token && token.length > 0;
  }

  // Clear authentication failure when user successfully logs in
  clearAuthFailure() {
    localStorage.removeItem('sheetora_auth_failure');
  }
}

export const sessionManager = new SessionManager();
export default sessionManager;
