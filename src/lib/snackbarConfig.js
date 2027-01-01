/**
 * Pure normalization helpers for global notification snackbar settings
 * served from SSR site-bootstrap public_variables.
 * Empty color overrides fall back to globals.css semantic design tokens.
 */

import { DEFAULT_SITE_BOOTSTRAP } from "@/lib/defaultSiteBootstrap";
import { normalizeHexColor } from "@/lib/siteTheme";

const DEF_VARS = DEFAULT_SITE_BOOTSTRAP.public_variables;

export const SNACKBAR_POSITION_OPTIONS = [
    { value: "top-center", label: "Top Center" },
    { value: "top-left", label: "Top Left" },
    { value: "top-right", label: "Top Right" },
    { value: "bottom-center", label: "Bottom Center" },
    { value: "bottom-left", label: "Bottom Left" },
    { value: "bottom-right", label: "Bottom Right" },
];

const VALID_POSITIONS = new Set(SNACKBAR_POSITION_OPTIONS.map((o) => o.value));

export const DEFAULT_SNACKBAR_SETTINGS = {
    position: DEF_VARS.snackbar_position,
    durationMs: DEF_VARS.snackbar_duration_ms,
    forceGlobalDuration: DEF_VARS.snackbar_force_global_duration,
    minWidth: DEF_VARS.snackbar_min_width,
    maxWidth: DEF_VARS.snackbar_max_width,
    minHeight: DEF_VARS.snackbar_min_height,
    borderRadius: DEF_VARS.snackbar_border_radius,
    offsetPx: DEF_VARS.snackbar_offset_px,
    showCloseButton: DEF_VARS.snackbar_show_close_button,
    showCountdown: DEF_VARS.snackbar_show_countdown,
    showProgressBar: DEF_VARS.snackbar_show_progress_bar,
    showLeftStrip: DEF_VARS.snackbar_show_left_strip,
    showIcon: DEF_VARS.snackbar_show_icon,
    pauseOnHover: DEF_VARS.snackbar_pause_on_hover,
    bgColor: "",
    textColor: "",
    mutedTextColor: "",
    successColor: "",
    errorColor: "",
    warningColor: "",
    infoColor: "",
};

function clampInt(value, fallback, min, max) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed)) return fallback;
    return Math.min(max, Math.max(min, Math.round(parsed)));
}

function toBool(value, fallback) {
    if (typeof value === "boolean") return value;
    if (typeof value === "string") {
        const lower = value.trim().toLowerCase();
        if (lower === "true" || lower === "1") return true;
        if (lower === "false" || lower === "0") return false;
    }
    return fallback;
}

export function resolveSnackbarSettings(publicVariables = {}) {
    const vars = publicVariables && typeof publicVariables === "object" ? publicVariables : {};
    const rawPosition = String(vars.snackbar_position || DEFAULT_SNACKBAR_SETTINGS.position).trim();
    const minWidth = clampInt(vars.snackbar_min_width, DEFAULT_SNACKBAR_SETTINGS.minWidth, 220, 640);
    const rawMaxWidth = clampInt(vars.snackbar_max_width, DEFAULT_SNACKBAR_SETTINGS.maxWidth, 260, 900);

    return {
        position: VALID_POSITIONS.has(rawPosition) ? rawPosition : DEFAULT_SNACKBAR_SETTINGS.position,
        durationMs: clampInt(vars.snackbar_duration_ms, DEFAULT_SNACKBAR_SETTINGS.durationMs, 1000, 30000),
        forceGlobalDuration: toBool(
            vars.snackbar_force_global_duration,
            DEFAULT_SNACKBAR_SETTINGS.forceGlobalDuration
        ),
        minWidth,
        maxWidth: Math.max(minWidth, rawMaxWidth),
        minHeight: clampInt(vars.snackbar_min_height, DEFAULT_SNACKBAR_SETTINGS.minHeight, 40, 240),
        borderRadius: clampInt(
            vars.snackbar_border_radius,
            DEFAULT_SNACKBAR_SETTINGS.borderRadius,
            0,
            32
        ),
        offsetPx: clampInt(vars.snackbar_offset_px, DEFAULT_SNACKBAR_SETTINGS.offsetPx, 8, 96),
        showCloseButton: toBool(
            vars.snackbar_show_close_button,
            DEFAULT_SNACKBAR_SETTINGS.showCloseButton
        ),
        showCountdown: toBool(
            vars.snackbar_show_countdown,
            DEFAULT_SNACKBAR_SETTINGS.showCountdown
        ),
        showProgressBar: toBool(
            vars.snackbar_show_progress_bar,
            DEFAULT_SNACKBAR_SETTINGS.showProgressBar
        ),
        showLeftStrip: toBool(
            vars.snackbar_show_left_strip,
            DEFAULT_SNACKBAR_SETTINGS.showLeftStrip
        ),
        showIcon: toBool(vars.snackbar_show_icon, DEFAULT_SNACKBAR_SETTINGS.showIcon),
        pauseOnHover: toBool(vars.snackbar_pause_on_hover, DEFAULT_SNACKBAR_SETTINGS.pauseOnHover),
        bgColor: normalizeHexColor(vars.snackbar_bg_color || "", ""),
        textColor: normalizeHexColor(vars.snackbar_text_color || "", ""),
        mutedTextColor: normalizeHexColor(vars.snackbar_muted_text_color || "", ""),
        successColor: normalizeHexColor(vars.snackbar_success_color || "", ""),
        errorColor: normalizeHexColor(vars.snackbar_error_color || "", ""),
        warningColor: normalizeHexColor(vars.snackbar_warning_color || "", ""),
        infoColor: normalizeHexColor(vars.snackbar_info_color || "", ""),
    };
}

export function buildSnackbarCssVars(config) {
    const safe = config || DEFAULT_SNACKBAR_SETTINGS;
    return {
        "--sb-min-width": `${safe.minWidth}px`,
        "--sb-max-width": `${safe.maxWidth}px`,
        "--sb-min-height": `${safe.minHeight}px`,
        "--sb-radius": `${safe.borderRadius}px`,
        "--sb-offset": `${safe.offsetPx}px`,
        "--sb-bg": safe.bgColor || "var(--card)",
        "--sb-fg": safe.textColor || "var(--foreground)",
        "--sb-muted": safe.mutedTextColor || "var(--muted-foreground)",
        "--sb-success": safe.successColor || "var(--success)",
        "--sb-error": safe.errorColor || "var(--error)",
        "--sb-warning": safe.warningColor || "var(--warning)",
        "--sb-info": safe.infoColor || "var(--primary)",
    };
}
