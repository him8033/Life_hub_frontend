"use client";
import Cookies from "js-cookie";
import { ROUTES } from '@/routes/routes.constants';
import { clearSession } from '@/utils/sessionHandler';

class TokenService {
    store({ access, refresh, user, session_id, device }) {
        if (!access) return;

        // Set access token cookie (7-day cookie max-age; JWT has its own exp claim)
        Cookies.set("access_token", access, {
            expires: 7,
            sameSite: "Strict",
            path: "/",
        });

        if (typeof window !== 'undefined') {
            try {
                localStorage.setItem("access_token", access);
            } catch (e) {
                console.error("Failed to save access_token to localStorage:", e);
            }
        }

        if (refresh) {
            Cookies.set("refresh_token", refresh, {
                expires: 7,
                sameSite: "Strict",
                path: "/",
            });

            if (typeof window !== 'undefined') {
                try {
                    localStorage.setItem("refresh_token", refresh);
                } catch (e) {
                    console.error("Failed to save refresh_token to localStorage:", e);
                }
            }
        }

        if (user) {
            Cookies.set("user", JSON.stringify(user), {
                expires: 7,
                sameSite: "Strict",
                path: "/",
            });

            if (typeof window !== 'undefined') {
                try {
                    localStorage.setItem("user", JSON.stringify(user));
                } catch (e) {
                    console.error("Failed to save user to localStorage:", e);
                }
            }
        }

        if (session_id) {
            Cookies.set("session_id", session_id, {
                expires: 7,
                sameSite: "Strict",
                path: "/",
            });

            if (typeof window !== 'undefined') {
                try {
                    localStorage.setItem("session_id", session_id);
                } catch (e) {
                    console.error("Failed to save session_id to localStorage:", e);
                }
            }
        }

        if (device) {
            Cookies.set("device", device, {
                expires: 7,
                sameSite: "Strict",
                path: "/",
            });
        }
    }

    get() {
        let parsedUser = null;
        const userCookie = Cookies.get("user");
        if (userCookie) {
            try {
                parsedUser = JSON.parse(userCookie);
            } catch (e) {
                console.error("Failed to parse user cookie:", e);
                Cookies.remove("user", { path: "/" });
            }
        } else if (typeof window !== 'undefined') {
            try {
                const storedUser = localStorage.getItem("user");
                if (storedUser) parsedUser = JSON.parse(storedUser);
            } catch (e) {}
        }

        const access = Cookies.get("access_token") || (typeof window !== 'undefined' ? localStorage.getItem("access_token") : null);
        const refresh = Cookies.get("refresh_token") || (typeof window !== 'undefined' ? localStorage.getItem("refresh_token") : null);
        const session_id = Cookies.get("session_id") || (typeof window !== 'undefined' ? localStorage.getItem("session_id") : null);
        const device = Cookies.get("device") || null;

        return {
            access: access || null,
            refresh: refresh || null,
            user: parsedUser,
            session_id: session_id || null,
            device: device || null,
        };
    }

    remove() {
        Cookies.remove("access_token", { path: "/" });
        Cookies.remove("refresh_token", { path: "/" });
        Cookies.remove("user", { path: "/" });
        Cookies.remove("session_id", { path: "/" });
        Cookies.remove("device", { path: "/" });

        // Clear session data from localStorage
        clearSession();

        if (typeof window !== 'undefined') {
            try {
                localStorage.removeItem("access_token");
                localStorage.removeItem("refresh_token");
                localStorage.removeItem("user");
                localStorage.removeItem("session_id");
            } catch (e) {}

            // Trigger redirect to login
            window.location.href = ROUTES.AUTH.LOGIN;
        }
    }
}

export const tokenService = new TokenService();
