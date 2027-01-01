/**
 * Server-side cached fetcher for the unified public site-bootstrap payload.
 * Runs exclusively on the Next.js server (never in browser bundles) so public
 * pages render with zero client API calls and zero color/logo/font flash.
 */

import {
    DEFAULT_SITE_BOOTSTRAP,
    SITE_BOOTSTRAP_TAG,
} from "@/lib/defaultSiteBootstrap";
import { normalizeSiteBootstrap } from "@/lib/siteTheme";

const FETCH_TIMEOUT_MS = 4000;

function getBootstrapEndpoint() {
    const baseUrl = (
        process.env.API_INTERNAL_URL ||
        process.env.NEXT_PUBLIC_API_BASE_URL ||
        ""
    ).replace(/\/+$/, "");
    if (!baseUrl) return "";
    return `${baseUrl}/api/v1/public/site-bootstrap/`;
}

async function fetchBootstrapWithTimeout(url, options = {}) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FETCH_TIMEOUT_MS);
    try {
        return await fetch(url, {
            ...options,
            signal: controller.signal,
        });
    } finally {
        clearTimeout(timer);
    }
}

export async function getSiteBootstrap() {
    const endpoint = getBootstrapEndpoint();
    if (!endpoint) {
        return DEFAULT_SITE_BOOTSTRAP;
    }

    try {
        const res = await fetchBootstrapWithTimeout(endpoint, {
            next: { tags: [SITE_BOOTSTRAP_TAG] },
        });
        if (!res.ok) {
            return DEFAULT_SITE_BOOTSTRAP;
        }
        const json = await res.json();
        const payload = json?.data ?? json;
        return normalizeSiteBootstrap(payload);
    } catch {
        return DEFAULT_SITE_BOOTSTRAP;
    }
}

export async function warmSiteBootstrapCache() {
    const endpoint = getBootstrapEndpoint();
    if (!endpoint) {
        return { warmed: false, reason: "missing_api_url" };
    }

    try {
        const res = await fetchBootstrapWithTimeout(endpoint, {
            next: { tags: [SITE_BOOTSTRAP_TAG] },
        });
        return { warmed: res.ok, status: res.status };
    } catch (err) {
        return { warmed: false, reason: err?.message || "fetch_failed" };
    }
}
