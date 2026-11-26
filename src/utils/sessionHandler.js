/**
 * Session Handler Utility
 * Manages session storage and auto-logout functionality
 * Uses Cookies for storage to match tokenService
 */
import Cookies from "js-cookie";

/**
 * Save session ID to Cookies and localStorage
 * @param {string} sessionId - The session ID to store
 */
export const saveSessionId = (sessionId) => {
    if (typeof window !== 'undefined' && sessionId) {
        Cookies.set("session_id", sessionId, {
            expires: 7,
            sameSite: "Strict",
            path: "/",
        });
        try {
            localStorage.setItem('session_id', sessionId);
        } catch (e) {}
    }
};

/**
 * Get session ID from Cookies or localStorage
 * @returns {string|null} The session ID or null if not found
 */
export const getSessionId = () => {
    if (typeof window !== 'undefined') {
        return Cookies.get("session_id") || localStorage.getItem('session_id') || null;
    }
    return null;
};

/**
 * Clear all session data from Cookies and localStorage
 * Clears session_id, access_token, and refresh_token
 */
export const clearSession = () => {
    if (typeof window !== 'undefined') {
        Cookies.remove("session_id", { path: "/" });
        Cookies.remove("access_token", { path: "/" });
        Cookies.remove("refresh_token", { path: "/" });
        Cookies.remove("user", { path: "/" });
        Cookies.remove("device", { path: "/" });

        try {
            localStorage.removeItem('session_id');
            localStorage.removeItem('access_token');
            localStorage.removeItem('refresh_token');
            localStorage.removeItem('user');
        } catch (e) {}
    }
};

/**
 * Check if a session is currently active
 * @returns {boolean} True if session_id exists in Cookies or localStorage
 */
export const isSessionActive = () => {
    if (typeof window !== 'undefined') {
        return !!(Cookies.get('session_id') || localStorage.getItem('session_id'));
    }
    return false;
};

/**
 * Handle auto-logout when session is invalid
 * Clears session data, shows notification, and redirects to login
 * @param {string} reason - The reason for logout (e.g., 'Session has been revoked')
 */
export const handleAutoLogout = (reason = 'Session expired') => {
    // Clear session data
    clearSession();

    // Show notification using snackbar (if available)
    if (typeof window !== 'undefined' && window.showSnackbar) {
        window.showSnackbar(reason, 'warning', 5000);
    }

    // Redirect to login page with reason
    if (typeof window !== 'undefined') {
        const loginUrl = `/auth/login?reason=${encodeURIComponent(reason)}`;
        window.location.href = loginUrl;
    }
};

/**
 * Save access token to localStorage and Cookies
 * @param {string} token - The access token to store
 */
export const saveAccessToken = (token) => {
    if (typeof window !== 'undefined' && token) {
        Cookies.set("access_token", token, {
            expires: 7,
            sameSite: "Strict",
            path: "/",
        });
        try {
            localStorage.setItem('access_token', token);
        } catch (e) {}
    }
};

/**
 * Get access token from Cookies or localStorage
 * @returns {string|null} The access token or null if not found
 */
export const getAccessToken = () => {
    if (typeof window !== 'undefined') {
        return Cookies.get("access_token") || localStorage.getItem('access_token') || null;
    }
    return null;
};

/**
 * Save refresh token to localStorage and Cookies
 * @param {string} token - The refresh token to store
 */
export const saveRefreshToken = (token) => {
    if (typeof window !== 'undefined' && token) {
        Cookies.set("refresh_token", token, {
            expires: 7,
            sameSite: "Strict",
            path: "/",
        });
        try {
            localStorage.setItem('refresh_token', token);
        } catch (e) {}
    }
};

/**
 * Get refresh token from Cookies or localStorage
 * @returns {string|null} The refresh token or null if not found
 */
export const getRefreshToken = () => {
    if (typeof window !== 'undefined') {
        return Cookies.get("refresh_token") || localStorage.getItem('refresh_token') || null;
    }
    return null;
};

/**
 * Resolve a UserSession object's tri-state lifecycle status ('active' | 'expired' | 'revoked').
 * Prefers backend-computed `status`, falling back to timestamp/revocation flags.
 */
export const getSessionStatus = (session) => {
    if (!session) return 'revoked';
    if (session.status) return session.status;
    if (session.is_revoked || session.revoked_at || session.is_active === false) {
        return 'revoked';
    }
    if (session.is_expired || (session.expires_at && new Date(session.expires_at) <= new Date())) {
        return 'expired';
    }
    return 'active';
};

/**
 * Human-readable labels for tri-state session lifecycle statuses.
 */
export const SESSION_STATUS_LABELS = {
    active: 'Active',
    expired: 'Expired',
    revoked: 'Revoked',
};
