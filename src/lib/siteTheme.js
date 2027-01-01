/**
 * Pure theme & site-bootstrap normalization utilities.
 * Validates hex colors and CSS radius strictly before generating <style> overrides,
 * derives harmonious light/dark scales, and guards readability via WCAG contrast checks.
 */

import {
    DEFAULT_PUBLIC_SUMMARY,
    DEFAULT_SITE_BOOTSTRAP,
    DEFAULT_THEME_CONFIG,
} from "@/lib/defaultSiteBootstrap";

export const PRIMARY_FONT_OPTIONS = [
    { value: "assistant", label: "Assistant (Default)" },
    { value: "inter", label: "Inter (Clean UI)" },
    { value: "plus_jakarta_sans", label: "Plus Jakarta Sans (Modern)" },
    { value: "poppins", label: "Poppins (Geometric)" },
    { value: "dm_sans", label: "DM Sans (Minimal)" },
];

export const EDITORIAL_FONT_OPTIONS = [
    { value: "instrument_serif", label: "Instrument Serif (Default)" },
    { value: "playfair_display", label: "Playfair Display (Classic)" },
    { value: "lora", label: "Lora (Balanced Serif)" },
    { value: "assistant", label: "Assistant (Match Primary Sans)" },
];

export const THEME_COLOR_GROUPS = [
    {
        id: "brand",
        title: "Brand & Buttons",
        fields: [
            { key: "primary", label: "Primary Color" },
            { key: "primary_foreground", label: "Primary Button Text" },
            { key: "secondary", label: "Gradient Accent" },
            { key: "secondary_surface", label: "Secondary Button Bg" },
            { key: "secondary_foreground", label: "Secondary Button Text" },
        ],
    },
    {
        id: "surfaces",
        title: "Surfaces & Body Text",
        fields: [
            { key: "background", label: "Page Background" },
            { key: "foreground", label: "Page Text" },
            { key: "card", label: "Card / Sidebar Bg" },
            { key: "card_foreground", label: "Card / Sidebar Text" },
            { key: "border", label: "Borders & Inputs" },
        ],
    },
    {
        id: "muted",
        title: "Muted & Hover States",
        fields: [
            { key: "muted", label: "Muted Surface" },
            { key: "muted_foreground", label: "Muted / Helper Text" },
            { key: "accent", label: "Hover / Active Bg" },
            { key: "accent_foreground", label: "Hover / Active Text" },
        ],
    },
    {
        id: "status",
        title: "Status Colors",
        fields: [
            { key: "success", label: "Success" },
            { key: "warning", label: "Warning" },
            { key: "error", label: "Error / Danger" },
            { key: "info", label: "Info" },
        ],
    },
];

export const ALL_THEME_COLOR_KEYS = THEME_COLOR_GROUPS.flatMap((g) =>
    g.fields.map((f) => f.key)
);

export const CONTRAST_CHECK_PAIRS = [
    { fg: "foreground", bg: "background", min: 3.0, label: "Page text on page background" },
    { fg: "card_foreground", bg: "card", min: 3.0, label: "Card text on card surface" },
    { fg: "primary_foreground", bg: "primary", min: 3.0, label: "Primary button text on primary" },
    {
        fg: "secondary_foreground",
        bg: "secondary_surface",
        min: 3.0,
        label: "Secondary button text on surface",
    },
    { fg: "muted_foreground", bg: "muted", min: 2.6, label: "Muted text on muted surface" },
    { fg: "accent_foreground", bg: "accent", min: 3.0, label: "Hover text on accent surface" },
];

const SANS_FONT_VAR_MAP = {
    assistant: "var(--font-pick-assistant)",
    inter: "var(--font-pick-inter)",
    plus_jakarta_sans: "var(--font-pick-plus-jakarta-sans)",
    poppins: "var(--font-pick-poppins)",
    dm_sans: "var(--font-pick-dm-sans)",
};

const EDITORIAL_FONT_VAR_MAP = {
    instrument_serif: "var(--font-pick-instrument-serif)",
    playfair_display: "var(--font-pick-playfair-display)",
    lora: "var(--font-pick-lora)",
    assistant: "var(--font-pick-assistant)",
};

const HEX_COLOR_RE = /^#(?:[0-9a-f]{3}|[0-9a-f]{6})$/i;
const CSS_RADIUS_RE = /^\d+(?:\.\d{1,3})?(?:rem|px)$/;
const TOKEN_KEY_RE = /^[a-z][a-z0-9_-]{1,39}$/;

export const DEFAULT_FAVICON_PATH = "/default-favicon.ico";

const ICON_MIME_TYPE_MAP = {
    ico: "image/x-icon",
    png: "image/png",
    svg: "image/svg+xml",
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    webp: "image/webp",
    gif: "image/gif",
};

/**
 * Infers the MIME type for a favicon URL from its pathname extension.
 * Returns "" when the extension is unknown so browsers can sniff safely.
 */
export function inferIconMimeType(url) {
    if (typeof url !== "string" || !url.trim()) return "";
    const clean = url.trim().split(/[?#]/)[0];
    const match = clean.match(/\.([a-z0-9]+)$/i);
    if (!match) return "";
    return ICON_MIME_TYPE_MAP[match[1].toLowerCase()] || "";
}

export function normalizeHexColor(value, fallback = "") {
    if (typeof value !== "string") return fallback;
    const trimmed = value.trim().toLowerCase();
    if (!HEX_COLOR_RE.test(trimmed)) return fallback;
    if (trimmed.length === 4) {
        return `#${trimmed[1]}${trimmed[1]}${trimmed[2]}${trimmed[2]}${trimmed[3]}${trimmed[3]}`;
    }
    return trimmed;
}

function hexToRgb(hex) {
    const safe = normalizeHexColor(hex, "#667eea").slice(1);
    return {
        r: parseInt(safe.slice(0, 2), 16),
        g: parseInt(safe.slice(2, 4), 16),
        b: parseInt(safe.slice(4, 6), 16),
    };
}

function rgbToHex({ r, g, b }) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return (
        "#" +
        [clamp(r), clamp(g), clamp(b)]
            .map((v) => v.toString(16).padStart(2, "0"))
            .join("")
    );
}

function mixHex(hexA, hexB, weightB) {
    const a = hexToRgb(hexA);
    const b = hexToRgb(hexB);
    const w = Math.max(0, Math.min(1, weightB));
    return rgbToHex({
        r: a.r + (b.r - a.r) * w,
        g: a.g + (b.g - a.g) * w,
        b: a.b + (b.b - a.b) * w,
    });
}

function relativeLuminance(hex) {
    const { r, g, b } = hexToRgb(hex);
    const toLinear = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
    };
    return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

export function getContrastRatio(hexA, hexB) {
    const a = normalizeHexColor(hexA, "");
    const b = normalizeHexColor(hexB, "");
    if (!a || !b) return 21;
    const l1 = relativeLuminance(a);
    const l2 = relativeLuminance(b);
    const lighter = Math.max(l1, l2);
    const darker = Math.min(l1, l2);
    return (lighter + 0.05) / (darker + 0.05);
}

export function getBestContrastingForeground(bgHex, darkInk = "#111827", lightInk = "#f9fafb") {
    const darkRatio = getContrastRatio(darkInk, bgHex);
    const lightRatio = getContrastRatio(lightInk, bgHex);
    return darkRatio >= lightRatio ? darkInk : lightInk;
}

export function auditPaletteContrast(palette) {
    const issues = [];
    for (const pair of CONTRAST_CHECK_PAIRS) {
        const fg = normalizeHexColor(palette?.[pair.fg], "");
        const bg = normalizeHexColor(palette?.[pair.bg], "");
        if (!fg || !bg) continue;
        const ratio = getContrastRatio(fg, bg);
        if (ratio < pair.min) {
            issues.push({
                ...pair,
                fgHex: fg,
                bgHex: bg,
                ratio: Number(ratio.toFixed(2)),
                suggested: getBestContrastingForeground(bg, "#111827", "#ffffff"),
            });
        }
    }
    return issues;
}

export function repairPaletteContrast(palette) {
    const fixed = { ...(palette || {}) };
    for (const pair of CONTRAST_CHECK_PAIRS) {
        const fg = normalizeHexColor(fixed[pair.fg], "");
        const bg = normalizeHexColor(fixed[pair.bg], "");
        if (!fg || !bg) continue;
        if (getContrastRatio(fg, bg) < pair.min) {
            fixed[pair.fg] = getBestContrastingForeground(
                bg,
                pair.fg === "muted_foreground" ? "#4b5563" : "#111827",
                pair.fg === "muted_foreground" ? "#d1d5db" : "#ffffff"
            );
        }
    }
    return fixed;
}

function buildPrimaryScaleVars(primaryHex) {
    return {
        "--primary-50": mixHex(primaryHex, "#ffffff", 0.92),
        "--primary-100": mixHex(primaryHex, "#ffffff", 0.84),
        "--primary-200": mixHex(primaryHex, "#ffffff", 0.68),
        "--primary-300": mixHex(primaryHex, "#ffffff", 0.46),
        "--primary-400": mixHex(primaryHex, "#ffffff", 0.24),
        "--primary-500": primaryHex,
        "--primary-600": mixHex(primaryHex, "#000000", 0.14),
        "--primary-700": mixHex(primaryHex, "#000000", 0.28),
        "--primary-800": mixHex(primaryHex, "#000000", 0.42),
        "--primary-900": mixHex(primaryHex, "#000000", 0.56),
    };
}

function sanitizePalette(rawPalette, defaults) {
    const merged = { ...defaults };
    if (rawPalette && typeof rawPalette === "object") {
        for (const [key, val] of Object.entries(rawPalette)) {
            const cleanKey = String(key).trim().toLowerCase();
            if (!TOKEN_KEY_RE.test(cleanKey)) continue;
            const safeHex = normalizeHexColor(val, "");
            if (safeHex) {
                merged[cleanKey] = safeHex;
            }
        }
    }
    return repairPaletteContrast(merged);
}

export function normalizeThemeConfig(rawTheme) {
    const source = rawTheme && typeof rawTheme === "object" ? rawTheme : {};
    const radius =
        typeof source.radius === "string" && CSS_RADIUS_RE.test(source.radius.trim())
            ? source.radius.trim()
            : DEFAULT_THEME_CONFIG.radius;
    const fontKey = SANS_FONT_VAR_MAP[source.font_key]
        ? source.font_key
        : DEFAULT_THEME_CONFIG.font_key;
    const editorialFontKey = EDITORIAL_FONT_VAR_MAP[source.editorial_font_key]
        ? source.editorial_font_key
        : DEFAULT_THEME_CONFIG.editorial_font_key;

    return {
        font_key: fontKey,
        editorial_font_key: editorialFontKey,
        radius,
        light: sanitizePalette(source.light, DEFAULT_THEME_CONFIG.light),
        dark: sanitizePalette(source.dark, DEFAULT_THEME_CONFIG.dark),
    };
}

export function normalizeSiteBootstrap(raw) {
    if (!raw || typeof raw !== "object") {
        return DEFAULT_SITE_BOOTSTRAP;
    }

    const rawSite = raw.site && typeof raw.site === "object" ? raw.site : {};
    const rawSummary =
        raw.home_summary && typeof raw.home_summary === "object"
            ? raw.home_summary
            : {};
    const mergedStats = {
        ...DEFAULT_PUBLIC_SUMMARY.stats,
        ...(rawSummary.stats && typeof rawSummary.stats === "object"
            ? rawSummary.stats
            : {}),
    };

    return {
        schema_version: Number(raw.schema_version || 1),
        updated_at: raw.updated_at || null,
        snapshot_updated_at: raw.snapshot_updated_at || null,
        site: {
            ...DEFAULT_SITE_BOOTSTRAP.site,
            ...rawSite,
            name: rawSite.name || DEFAULT_SITE_BOOTSTRAP.site.name,
        },
        theme: normalizeThemeConfig(raw.theme),
        home_summary: {
            stats: mergedStats,
            featured_spots:
                Array.isArray(rawSummary.featured_spots) && rawSummary.featured_spots.length > 0
                    ? rawSummary.featured_spots
                    : DEFAULT_PUBLIC_SUMMARY.featured_spots,
            popular_categories:
                Array.isArray(rawSummary.popular_categories) &&
                rawSummary.popular_categories.length > 0
                    ? rawSummary.popular_categories
                    : DEFAULT_PUBLIC_SUMMARY.popular_categories,
        },
        public_variables:
            raw.public_variables && typeof raw.public_variables === "object"
                ? raw.public_variables
                : {},
    };
}

function buildModeCssDeclarations(palette, isDark) {
    const vars = {};
    const p = palette || {};
    const primary = normalizeHexColor(p.primary, "");
    const primaryFg = normalizeHexColor(p.primary_foreground, "");
    const secondary = normalizeHexColor(p.secondary, "");
    const secondarySurface = normalizeHexColor(p.secondary_surface, "");
    const secondaryFg = normalizeHexColor(p.secondary_foreground, "");
    const background = normalizeHexColor(p.background, "");
    const foreground = normalizeHexColor(p.foreground, "");
    const card = normalizeHexColor(p.card, "");
    const cardFg = normalizeHexColor(p.card_foreground, "");
    const border = normalizeHexColor(p.border, "");
    const muted = normalizeHexColor(p.muted, "");
    const mutedFg = normalizeHexColor(p.muted_foreground, "");
    const accent = normalizeHexColor(p.accent, "");
    const accentFg = normalizeHexColor(p.accent_foreground, "");
    const success = normalizeHexColor(p.success, "");
    const warning = normalizeHexColor(p.warning, "");
    const error = normalizeHexColor(p.error, "");
    const info = normalizeHexColor(p.info, "");

    if (primary) {
        Object.assign(vars, buildPrimaryScaleVars(primary));
        const safePrimaryFg =
            primaryFg && getContrastRatio(primaryFg, primary) >= 3.0
                ? primaryFg
                : getBestContrastingForeground(primary, "#0a0a0a", "#ffffff");
        vars["--primary"] = primary;
        vars["--primary-foreground"] = safePrimaryFg;
        vars["--ring"] = primary;
        vars["--sidebar-primary"] = primary;
        vars["--sidebar-primary-foreground"] = safePrimaryFg;
        vars["--sidebar-ring"] = primary;
        vars["--chart-1"] = primary;
    }

    if (secondary) {
        vars["--secondary-500"] = secondary;
        vars["--chart-4"] = secondary;
    }

    if (secondarySurface) {
        vars["--secondary"] = secondarySurface;
    }

    if (secondaryFg) {
        vars["--secondary-foreground"] = secondaryFg;
    }

    if (primary || secondary) {
        vars["--brand-gradient"] =
            "linear-gradient(135deg, var(--primary-500) 0%, var(--secondary-500) 100%)";
    }

    if (background) {
        vars["--background"] = background;
        vars["--gray-50"] = background;
    }

    if (foreground) {
        vars["--foreground"] = foreground;
        vars["--text-primary"] = foreground;
        if (!isDark) {
            vars["--gray-800"] = foreground;
        }
    }

    if (card) {
        vars["--card"] = card;
        vars["--popover"] = card;
        vars["--sidebar"] = card;
    }

    if (cardFg || foreground) {
        const resolvedCardFg = cardFg || foreground;
        vars["--card-foreground"] = resolvedCardFg;
        vars["--popover-foreground"] = resolvedCardFg;
        vars["--sidebar-foreground"] = resolvedCardFg;
    }

    if (border) {
        vars["--border"] = border;
        vars["--input"] = border;
        vars["--sidebar-border"] = border;
    }

    if (muted) {
        vars["--muted"] = muted;
    }

    if (mutedFg) {
        vars["--muted-foreground"] = mutedFg;
        vars["--text-secondary"] = mutedFg;
    }

    if (accent) {
        vars["--accent"] = accent;
        vars["--sidebar-accent"] = accent;
    }

    if (accentFg) {
        vars["--accent-foreground"] = accentFg;
        vars["--sidebar-accent-foreground"] = accentFg;
    }

    if (success) {
        vars["--success"] = success;
        vars["--success-foreground"] = getBestContrastingForeground(success, "#0a0a0a", "#ffffff");
        vars["--chart-2"] = success;
    }

    if (warning) {
        vars["--warning"] = warning;
        vars["--warning-foreground"] = getBestContrastingForeground(warning, "#0a0a0a", "#ffffff");
        vars["--chart-3"] = warning;
    }

    if (error) {
        vars["--error"] = error;
        vars["--destructive"] = error;
        vars["--destructive-foreground"] = getBestContrastingForeground(error, "#0a0a0a", "#ffffff");
        vars["--chart-6"] = error;
    }

    if (info) {
        vars["--info"] = info;
        vars["--info-foreground"] = getBestContrastingForeground(info, "#0a0a0a", "#ffffff");
        vars["--chart-5"] = info;
    }

    // Pass through any future validated semantic color tokens directly as --<key>
    const handled = new Set(ALL_THEME_COLOR_KEYS);
    for (const [key, val] of Object.entries(p)) {
        if (handled.has(key) || !TOKEN_KEY_RE.test(key)) continue;
        const safeHex = normalizeHexColor(val, "");
        if (safeHex) {
            vars[`--${key}`] = safeHex;
        }
    }

    return Object.entries(vars)
        .map(([k, v]) => `  ${k}: ${v};`)
        .join("\n");
}

export function buildThemeStyleTagContent(rawTheme) {
    const theme = normalizeThemeConfig(rawTheme);
    const activeSansVar =
        SANS_FONT_VAR_MAP[theme.font_key] || SANS_FONT_VAR_MAP.assistant;
    const activeEditorialVar =
        EDITORIAL_FONT_VAR_MAP[theme.editorial_font_key] ||
        EDITORIAL_FONT_VAR_MAP.instrument_serif;

    const lightDecls = buildModeCssDeclarations(theme.light, false);
    const darkDecls = buildModeCssDeclarations(theme.dark, true);

    return [
        ":root {",
        `  --font-active-sans: ${activeSansVar};`,
        `  --font-active-editorial: ${activeEditorialVar};`,
        `  --font-sans: ${activeSansVar};`,
        `  --font-editorial: ${activeEditorialVar};`,
        `  --radius: ${theme.radius};`,
        lightDecls,
        "}",
        ".dark {",
        darkDecls,
        "}",
    ].join("\n");
}
