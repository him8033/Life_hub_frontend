/**
 * Shared pure helpers for scheduled site notices (Important Updates, Offers,
 * Announcements, and Scheduled Maintenance) served from SSR site-bootstrap.
 * Evaluates start/end windows unambiguously using UTC ISO-8601 timestamps
 * while formatting human-friendly local date/time strings.
 */

import { normalizeHexColor } from "@/lib/siteTheme";

export const NOTICE_CHANNELS = [
    { key: "update", label: "Important Updates", defaultBadge: "Update" },
    { key: "offer", label: "Offers", defaultBadge: "Offer" },
    { key: "announcement", label: "Announcements", defaultBadge: "Announcement" },
    { key: "maintenance", label: "Maintenance", defaultBadge: "Maintenance" },
];

export const MAINTENANCE_DISPLAY_OPTIONS = [
    { value: "banner", label: "Top Warning Banner (Site stays accessible)" },
    { value: "full_page", label: "Full-Page Maintenance Screen" },
];

function parseIsoMs(raw) {
    if (!raw || typeof raw !== "string") return null;
    const trimmed = raw.trim();
    if (!trimmed) return null;
    const ms = Date.parse(trimmed);
    return Number.isFinite(ms) ? ms : null;
}

/**
 * Converts a browser `<input type="datetime-local">` value (`YYYY-MM-DDTHH:mm`)
 * interpreted in local time to a normalized UTC ISO-8601 string (`...Z`).
 */
export function localInputToIso(localVal) {
    if (!localVal || typeof localVal !== "string") return "";
    const trimmed = localVal.trim();
    if (!trimmed) return "";
    const date = new Date(trimmed);
    if (!Number.isFinite(date.getTime())) return "";
    return date.toISOString();
}

/**
 * Converts an ISO-8601 timestamp into the browser's local `YYYY-MM-DDTHH:mm`
 * string suitable for `<input type="datetime-local">`.
 */
export function isoToLocalInput(isoVal) {
    const ms = parseIsoMs(isoVal);
    if (ms === null) return "";
    const d = new Date(ms);
    const pad = (n) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(
        d.getHours()
    )}:${pad(d.getMinutes())}`;
}

export function formatScheduleDateTime(isoOrLocal) {
    const ms = parseIsoMs(isoOrLocal);
    if (ms === null) return "";
    try {
        return new Intl.DateTimeFormat("en-IN", {
            day: "numeric",
            month: "short",
            year: "numeric",
            hour: "numeric",
            minute: "2-digit",
            hour12: true,
        }).format(new Date(ms));
    } catch {
        return new Date(ms).toLocaleString();
    }
}

export function formatDurationSpan(startIso, endIso) {
    const s = parseIsoMs(startIso);
    const e = parseIsoMs(endIso);
    if (s === null || e === null || e <= s) return "";
    const totalMins = Math.round((e - s) / 60000);
    const days = Math.floor(totalMins / (60 * 24));
    const hours = Math.floor((totalMins % (60 * 24)) / 60);
    const mins = totalMins % 60;
    const parts = [];
    if (days > 0) parts.push(`${days}d`);
    if (hours > 0) parts.push(`${hours}h`);
    if (mins > 0 || parts.length === 0) parts.push(`${mins}m`);
    return parts.join(" ");
}

export function formatScheduleWindow(startAt, endAt) {
    const startLabel = formatScheduleDateTime(startAt);
    const endLabel = formatScheduleDateTime(endAt);
    if (startLabel && endLabel) return `${startLabel} – ${endLabel}`;
    if (startLabel) return `Starts ${startLabel}`;
    if (endLabel) return `Until ${endLabel}`;
    return "";
}

/**
 * Evaluates a notice window status at `nowMs`:
 *   - "inactive"  : channel toggle is off
 *   - "scheduled" : enabled, but start_at is in the future
 *   - "expired"   : enabled, and end_at has passed
 *   - "active"    : enabled and currently inside [start_at, end_at]
 */
export function evaluateNoticeWindow(enabled, startAt, endAt, nowMs = Date.now()) {
    if (!enabled) return "inactive";
    const startMs = parseIsoMs(startAt);
    const endMs = parseIsoMs(endAt);
    if (endMs !== null && nowMs > endMs) return "expired";
    if (startMs !== null && nowMs < startMs) return "scheduled";
    return "active";
}

function toBool(value, fallback = false) {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
        const lower = value.trim().toLowerCase();
        if (lower === "true" || lower === "1") return true;
        if (lower === "false" || lower === "0") return false;
    }
    return fallback;
}

export function buildNoticeSignature(notice) {
    return [
        notice.channel,
        notice.title,
        notice.message,
        notice.code || "",
        notice.startAt || "",
        notice.endAt || "",
        notice.status,
    ].join("|");
}

export function buildNoticeStyleVars(notice) {
    const bgVar = notice?.bgColor || "";
    const fgVar = notice?.textColor || "";

    let defaultBg = "color-mix(in srgb, var(--info) 12%, var(--card))";
    let defaultAccent = "var(--info)";
    if (notice?.channel === "offer") {
        defaultBg = "color-mix(in srgb, var(--success) 12%, var(--card))";
        defaultAccent = "var(--success)";
    } else if (notice?.channel === "announcement") {
        defaultBg = "color-mix(in srgb, var(--primary) 12%, var(--card))";
        defaultAccent = "var(--primary)";
    } else if (notice?.channel === "maintenance") {
        defaultBg = "color-mix(in srgb, var(--warning) 14%, var(--card))";
        defaultAccent = "var(--warning)";
    }

    return {
        "--notice-bg": bgVar || defaultBg,
        "--notice-fg": fgVar || "var(--foreground)",
        "--notice-accent": defaultAccent,
    };
}

export function isSafeLinkUrl(url) {
    if (!url || typeof url !== "string") return false;
    const trimmed = url.trim();
    if (!trimmed || /\s/.test(trimmed)) return false;
    if (trimmed.startsWith("/") && !trimmed.startsWith("//")) return true;
    return /^https?:\/\/\S+$/i.test(trimmed);
}

/**
 * Resolves all 4 scheduled notice objects with live window status.
 */
export function resolveAllSiteNotices(site = {}, publicVariables = {}, nowMs = Date.now()) {
    const v = publicVariables && typeof publicVariables === "object" ? publicVariables : {};

    const buildStandard = (channel, defaultBadge) => {
        const enabled = toBool(v[`${channel}_enabled`], false);
        const startAt = String(v[`${channel}_start_at`] || "").trim();
        const endAt = String(v[`${channel}_end_at`] || "").trim();
        const status = evaluateNoticeWindow(enabled, startAt, endAt, nowMs);
        const ctaUrl = String(v[`${channel}_cta_url`] || "").trim();
        const notice = {
            channel,
            enabled,
            status,
            badge: String(v[`${channel}_badge`] || defaultBadge).trim() || defaultBadge,
            title: String(v[`${channel}_title`] || "").trim(),
            message: String(v[`${channel}_message`] || "").trim(),
            code: channel === "offer" ? String(v.offer_code || "").trim() : "",
            ctaLabel: String(v[`${channel}_cta_label`] || "").trim(),
            ctaUrl: isSafeLinkUrl(ctaUrl) ? ctaUrl : "",
            startAt,
            endAt,
            scheduleLabel: formatScheduleWindow(startAt, endAt),
            showTimer: toBool(v[`${channel}_show_timer`], true),
            dismissible: toBool(v[`${channel}_dismissible`], true),
            bgColor: normalizeHexColor(v[`${channel}_bg_color`] || "", ""),
            textColor: normalizeHexColor(v[`${channel}_text_color`] || "", ""),
        };
        notice.signature = buildNoticeSignature(notice);
        return notice;
    };

    const maintenanceEnabled = Boolean(site?.maintenance_mode);
    const maintenanceStartAt = String(v.maintenance_start_at || "").trim();
    const maintenanceEndAt = String(v.maintenance_end_at || "").trim();
    const maintenanceStatus = evaluateNoticeWindow(
        maintenanceEnabled,
        maintenanceStartAt,
        maintenanceEndAt,
        nowMs
    );
    const maintenanceShowBefore = toBool(v.maintenance_show_before_start, false);
    const maintenance = {
        channel: "maintenance",
        enabled: maintenanceEnabled,
        status: maintenanceStatus,
        badge: maintenanceStatus === "scheduled" ? "Upcoming Maintenance" : "Maintenance",
        title: String(v.maintenance_title || "Scheduled Maintenance").trim() || "Scheduled Maintenance",
        message: String(
            site?.maintenance_message ||
                "We are currently performing scheduled maintenance. Please check back shortly."
        ).trim(),
        displayMode: v.maintenance_display_mode === "full_page" ? "full_page" : "banner",
        startAt: maintenanceStartAt,
        endAt: maintenanceEndAt,
        scheduleLabel: formatScheduleWindow(maintenanceStartAt, maintenanceEndAt),
        showTimer: toBool(v.maintenance_show_timer, true),
        showBeforeStart: maintenanceShowBefore,
        allowDashboardAccess: toBool(v.maintenance_allow_dashboard_access, true),
        dismissible: maintenanceStatus === "scheduled",
        bgColor: normalizeHexColor(v.maintenance_bg_color || "", ""),
        textColor: normalizeHexColor(v.maintenance_text_color || "", ""),
    };
    maintenance.signature = buildNoticeSignature(maintenance);

    return {
        update: buildStandard("update", "Update"),
        offer: buildStandard("offer", "Offer"),
        announcement: buildStandard("announcement", "Announcement"),
        maintenance,
    };
}

/**
 * Generates a tiny XSS-safe blocking <head> script emitted only when full-page
 * maintenance mode is enabled. Prevents any flash of cached static HTML when a
 * scheduled window crosses `start_at` after the page was built/revalidated.
 */
export function buildMaintenanceGuardScript(site = {}, publicVariables = {}) {
    if (!site?.maintenance_mode) return "";
    const vars = publicVariables && typeof publicVariables === "object" ? publicVariables : {};
    if (vars.maintenance_display_mode !== "full_page") return "";

    const startMs = parseIsoMs(String(vars.maintenance_start_at || ""));
    const endMs = parseIsoMs(String(vars.maintenance_end_at || ""));
    const allowDashboardAccess = toBool(vars.maintenance_allow_dashboard_access, true);

    const cfgJson = JSON.stringify({
        s: startMs,
        e: endMs,
        a: allowDashboardAccess,
    }).replace(/</g, "\\u003c");

    return `(function(){try{var c=${cfgJson};var n=Date.now();if(c.s!==null&&n<c.s)return;if(c.e!==null&&n>c.e)return;var p=window.location.pathname||"";if(p.indexOf("/portfolio-preview")!==-1||p.indexOf("/resume-preview")!==-1||p.indexOf("/portfolio/")===0||p.indexOf("/resume/")===0)return;if(c.a&&(p.indexOf("/dashboard")===0||p.indexOf("/auth")===0))return;document.documentElement.setAttribute("data-maintenance-active","true");}catch(e){}})();`;
}
