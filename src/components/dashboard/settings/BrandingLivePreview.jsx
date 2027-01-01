"use client";

import { useState } from "react";
import { FiGlobe, FiMoon, FiSun } from "react-icons/fi";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

const SANS_VAR_MAP = {
    assistant: "var(--font-pick-assistant)",
    inter: "var(--font-pick-inter)",
    plus_jakarta_sans: "var(--font-pick-plus-jakarta-sans)",
    poppins: "var(--font-pick-poppins)",
    dm_sans: "var(--font-pick-dm-sans)",
};

const EDITORIAL_VAR_MAP = {
    instrument_serif: "var(--font-pick-instrument-serif)",
    playfair_display: "var(--font-pick-playfair-display)",
    lora: "var(--font-pick-lora)",
    assistant: "var(--font-pick-assistant)",
};

function buildPaletteVars(palette, fontKey, editorialFontKey, radius) {
    return {
        "--pv-primary": palette.primary,
        "--pv-primary-fg": palette.primary_foreground,
        "--pv-secondary": palette.secondary,
        "--pv-secondary-surface": palette.secondary_surface,
        "--pv-secondary-fg": palette.secondary_foreground,
        "--pv-bg": palette.background,
        "--pv-fg": palette.foreground,
        "--pv-card": palette.card,
        "--pv-card-fg": palette.card_foreground,
        "--pv-border": palette.border,
        "--pv-muted": palette.muted,
        "--pv-muted-fg": palette.muted_foreground,
        "--pv-accent": palette.accent,
        "--pv-accent-fg": palette.accent_foreground,
        "--pv-success": palette.success,
        "--pv-warning": palette.warning,
        "--pv-error": palette.error,
        "--pv-info": palette.info,
        "--pv-sans": SANS_VAR_MAP[fontKey] || "var(--font-sans)",
        "--pv-editorial": EDITORIAL_VAR_MAP[editorialFontKey] || "var(--font-editorial)",
        "--pv-radius": radius || "0.65rem",
    };
}

/**
 * Interactive live preview sandbox for Branding & Theme settings.
 * Renders a simulated browser tab (with favicon & theme_color), navbar (with logo),
 * hero heading (showing primary + editorial fonts), input, buttons, and status chips.
 */
export default function BrandingLivePreview({
    siteName = "LifeHub",
    siteTagline = "",
    lightLogoUrl = "",
    darkLogoUrl = "",
    faviconUrl = "",
    themeColor = "",
    fontKey = "assistant",
    editorialFontKey = "instrument_serif",
    radius = "0.65rem",
    lightPalette = {},
    darkPalette = {},
}) {
    const [mode, setMode] = useState("light");
    const activePalette = mode === "dark" ? darkPalette : lightPalette;
    const activeLogo = mode === "dark" ? darkLogoUrl || lightLogoUrl : lightLogoUrl;
    const activeThemeColor = themeColor || activePalette.primary;
    const pvStyle = buildPaletteVars(activePalette, fontKey, editorialFontKey, radius);

    return (
        <div className={settingsStyles.panelCard}>
            <div className={settingsStyles.panelHeader}>
                <div>
                    <h3 className={settingsStyles.panelTitle}>Live Site Preview</h3>
                    <p className={settingsStyles.sectionHint}>
                        Switch between Light and Dark mode to inspect logo, favicon, fonts, radius, and colors.
                    </p>
                </div>

                <div className={settingsStyles.modeTabs} role="tablist" aria-label="Preview color mode">
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "light"}
                        onClick={() => setMode("light")}
                        className={`${settingsStyles.modeTab} ${
                            mode === "light" ? settingsStyles.modeTabActive : ""
                        }`}
                    >
                        <FiSun size={12} style={{ display: "inline", marginRight: 4 }} />
                        Light
                    </button>
                    <button
                        type="button"
                        role="tab"
                        aria-selected={mode === "dark"}
                        onClick={() => setMode("dark")}
                        className={`${settingsStyles.modeTab} ${
                            mode === "dark" ? settingsStyles.modeTabActive : ""
                        }`}
                    >
                        <FiMoon size={12} style={{ display: "inline", marginRight: 4 }} />
                        Dark
                    </button>
                </div>
            </div>

            <div className={settingsStyles.previewSandboxWrap}>
                <div className={settingsStyles.previewSandboxFrame} style={pvStyle}>
                    {/* Browser Tab & Theme Color */}
                    <div className={settingsStyles.previewBrowserBar}>
                        <div className={settingsStyles.previewTrafficDots}>
                            <span className={settingsStyles.previewDot} />
                            <span className={settingsStyles.previewDot} />
                            <span className={settingsStyles.previewDot} />
                        </div>
                        <div className={settingsStyles.previewBrowserTab}>
                            {faviconUrl ? (
                                <img
                                    src={faviconUrl}
                                    alt="Favicon"
                                    className={settingsStyles.previewTabFavicon}
                                />
                            ) : (
                                <FiGlobe size={12} />
                            )}
                            <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {siteName || "LifeHub"}
                            </span>
                        </div>
                        <div className={settingsStyles.previewThemeSwatch}>
                            <span
                                className={settingsStyles.previewThemeSwatchDot}
                                style={{ background: activeThemeColor }}
                            />
                            <span>{activeThemeColor}</span>
                        </div>
                    </div>

                    {/* Navbar */}
                    <div className={settingsStyles.previewNavbar}>
                        <div className={settingsStyles.previewBrand}>
                            {activeLogo ? (
                                <img
                                    src={activeLogo}
                                    alt={`${mode} logo`}
                                    className={settingsStyles.previewBrandLogo}
                                />
                            ) : null}
                            <span>{siteName || "LifeHub"}</span>
                        </div>
                        <div className={settingsStyles.previewNavLinks}>
                            <span>Home</span>
                            <span>Spots</span>
                            <span>Locations</span>
                            <span className={settingsStyles.pvBtnPrimary}>Dashboard</span>
                        </div>
                    </div>

                    {/* Body & Controls */}
                    <div className={settingsStyles.previewBodyArea}>
                        <div>
                            <h4 className={settingsStyles.previewHeroHeading}>
                                Discover <span className={settingsStyles.previewEditorialAccent}>unforgettable</span> places
                            </h4>
                            <p
                                style={{
                                    margin: "var(--spacing-1) 0 0 0",
                                    fontSize: "var(--text-xs)",
                                    color: "var(--pv-muted-fg)",
                                }}
                            >
                                {siteTagline || "Unified platform for travel discovery, locations, and personal portfolios."}
                            </p>
                        </div>

                        <div className={settingsStyles.palettePreviewCard}>
                            <strong style={{ fontSize: "var(--text-sm)" }}>Sample Card Component</strong>
                            <div className={settingsStyles.palettePreviewMuted}>
                                Muted helper surface &amp; table metadata text
                            </div>
                            <div className={settingsStyles.previewMockInput}>
                                Search destinations, pincodes, or portfolios...
                            </div>
                            <div className={settingsStyles.palettePreviewRow}>
                                <span className={settingsStyles.pvBtnPrimary}>Primary</span>
                                <span className={settingsStyles.pvBtnSecondary}>Secondary</span>
                                <span className={settingsStyles.pvBtnOutline}>Outline</span>
                                <span className={settingsStyles.pvBtnAccent}>Hover</span>
                            </div>
                            <div className={settingsStyles.pvStatusDotRow}>
                                <span className={`${settingsStyles.pvStatusChip} ${settingsStyles.pvStatusSuccess}`}>
                                    Success
                                </span>
                                <span className={`${settingsStyles.pvStatusChip} ${settingsStyles.pvStatusWarning}`}>
                                    Warning
                                </span>
                                <span className={`${settingsStyles.pvStatusChip} ${settingsStyles.pvStatusError}`}>
                                    Error
                                </span>
                                <span className={`${settingsStyles.pvStatusChip} ${settingsStyles.pvStatusInfo}`}>
                                    Info
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
