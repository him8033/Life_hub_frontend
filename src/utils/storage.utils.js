/**
 * Shared formatting and parsing helpers for Storage Hub frontend components.
 */

export const CATEGORY_SCOPE_OPTIONS = [
    { value: "travel_spot", label: "Travel Spots" },
    { value: "user_profile", label: "User Profiles" },
    { value: "portfolio_project", label: "Portfolio Projects" },
    { value: "resume", label: "Resumes & Exports" },
    { value: "general", label: "General / Manual" },
];

export const BADGE_VARIANT_OPTIONS = [
    { value: "active", label: "Success (Green)" },
    { value: "warning", label: "Warning (Amber)" },
    { value: "pending", label: "Info / Primary (Blue)" },
    { value: "inactive", label: "Danger (Red)" },
    { value: "muted", label: "Muted (Gray)" },
];

export function formatBytes(bytes, decimals = 2) {
    const val = Number(bytes || 0);
    if (!Number.isFinite(val) || val <= 0) return "0 B";
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ["B", "KB", "MB", "GB", "TB"];
    const i = Math.min(sizes.length - 1, Math.floor(Math.log(val) / Math.log(k)));
    return `${parseFloat((val / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

export function parseCommaSeparatedList(text, stripDot = false) {
    if (!text) return [];
    const seen = new Set();
    const out = [];
    for (const part of String(text).split(",")) {
        let cleaned = part.trim().toLowerCase();
        if (stripDot) cleaned = cleaned.replace(/^\.+/, "");
        if (cleaned && !seen.has(cleaned)) {
            seen.add(cleaned);
            out.push(cleaned);
        }
    }
    return out;
}
