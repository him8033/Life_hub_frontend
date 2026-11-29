import { fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { Mutex } from "async-mutex";
import { tokenService } from "../auth/token.service";
import { handleAutoLogout } from "@/utils/sessionHandler";

const BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL;

// Mutex to prevent multiple concurrent token refresh calls
const mutex = new Mutex();

// Standard baseQuery for protected application endpoints (includes Bearer token and X-Session-ID header)
const baseQuery = fetchBaseQuery({
    baseUrl: `${BASE_URL}/api/v1/`,
    prepareHeaders: (headers) => {
        const { access, session_id } = tokenService.get();
        if (access) {
            headers.set("authorization", `Bearer ${access}`);
        }
        if (session_id && session_id !== 'undefined' && session_id !== 'null') {
            headers.set("x-session-id", session_id);
        }
        return headers;
    },
});

// Dedicated baseQuery for public endpoints (does NOT send any Authorization or Session headers)
const publicBaseQuery = fetchBaseQuery({
    baseUrl: `${BASE_URL}/api/v1/`,
    prepareHeaders: (headers) => {
        return headers;
    },
});

// Public endpoints that should never send auth headers or trigger re-authentication loops
const publicEndpoints = [
    'auth/login/',
    'auth/register/',
    'auth/token/refresh/',
    'auth/forgot-password/',
    'auth/reset-password/',
    'auth/verify-otp/',
    'auth/resend-otp/',
    'auth/social/login/',
    'public/home-summary/',
];

const checkIsPublic = (args) => {
    const url = typeof args === 'string' ? args : args?.url || '';
    return publicEndpoints.some((endpoint) => url.includes(endpoint));
};

export const baseQueryWithReauth = async (args, api, extraOptions) => {
    // If endpoint is public (login, register, forgot-password, etc.), use publicBaseQuery directly
    const isPublic = checkIsPublic(args);
    if (isPublic) {
        return await publicBaseQuery(args, api, extraOptions);
    }

    // 1. Wait until mutex is unlocked before starting the protected request.
    // If another request is currently refreshing the token, wait for it so we use the new token!
    await mutex.waitForUnlock();

    let result = await baseQuery(args, api, extraOptions);

    // 2. If response is HTTP 401 Unauthorized
    if (result?.error?.status === 401) {
        const errorData = result.error.data;
        const errorMessage =
            errorData?.message ||
            errorData?.detail ||
            errorData?.errors?.non_field_errors?.[0] ||
            '';
        const errorCode =
            errorData?.code ||
            errorData?.errors?.field_errors?.code?.[0] ||
            '';

        // Check if error is due to session revocation or inactivation
        const isRevoked =
            errorCode === 'session_revoked' ||
            errorCode === 'session_expired' ||
            errorData?.data?.reason === 'revoked' ||
            errorData?.data?.reason === 'inactive' ||
            errorMessage.toLowerCase().includes('revoked');

        if (isRevoked) {
            // Admin revoked the session -> Immediately logout, do not attempt refresh
            tokenService.remove();
            handleAutoLogout(errorMessage || 'Session has been revoked by an administrator');
            return result;
        }

        // Check if mutex is available to handle access token refresh
        if (!mutex.isLocked()) {
            const release = await mutex.acquire();
            try {
                const { refresh } = tokenService.get();

                if (!refresh) {
                    tokenService.remove();
                    handleAutoLogout('Your session has expired. Please log in again.');
                    return result;
                }

                // Call token refresh endpoint using publicBaseQuery (no expired authorization header)
                const refreshResult = await publicBaseQuery(
                    {
                        url: "auth/token/refresh/",
                        method: "POST",
                        body: { refresh },
                    },
                    api,
                    extraOptions
                );

                if (refreshResult?.data) {
                    // Extract new access & refresh tokens
                    const dataPayload = refreshResult.data?.data || refreshResult.data;
                    const newAccess = dataPayload?.access;
                    const newRefresh = dataPayload?.refresh;

                    if (newAccess) {
                        // Store the updated tokens in cookies and localStorage
                        tokenService.store({
                            access: newAccess,
                            refresh: newRefresh || refresh,
                        });

                        // Retry the original query with the NEW access token
                        result = await baseQuery(args, api, extraOptions);
                    } else {
                        tokenService.remove();
                        handleAutoLogout('Unable to refresh session. Please log in again.');
                    }
                } else {
                    // Refresh failed: refresh token expired, invalid, or session was revoked
                    const refreshErrorData = refreshResult?.error?.data;
                    const refreshErrorMsg =
                        refreshErrorData?.message ||
                        refreshErrorData?.detail ||
                        refreshErrorData?.errors?.non_field_errors?.[0] ||
                        'Your session has expired. Please log in again.';

                    tokenService.remove();
                    handleAutoLogout(refreshErrorMsg);
                }
            } finally {
                release();
            }
        } else {
            // Mutex is already locked by another request; wait for the refresh to finish
            await mutex.waitForUnlock();

            // Re-check if a valid access token is now available
            const { access } = tokenService.get();
            if (access) {
                // Retry the initial query with the newly refreshed access token
                result = await baseQuery(args, api, extraOptions);
            }
        }
    }

    return result;
};
