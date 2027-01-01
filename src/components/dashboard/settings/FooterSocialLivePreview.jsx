"use client";

import { useState } from "react";
import { FiMoon, FiSun } from "react-icons/fi";
import {
    FaClock,
    FaFacebook,
    FaGithub,
    FaInstagram,
    FaLinkedin,
    FaMailBulk,
    FaMapMarkerAlt,
    FaPhoneAlt,
    FaTwitter,
    FaWhatsapp,
    FaYoutube,
} from "react-icons/fa";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

/**
 * Faithful mini live preview mirroring src/components/layout/Footer.jsx.
 * Only networks with valid http(s):// URLs display in the preview, matching live site behavior.
 */
export default function FooterSocialLivePreview({
    siteName = "LifeHub",
    lightLogoUrl = "",
    darkLogoUrl = "",
    footerDescription = "",
    copyrightText = "© {year} {site_name}. All rights reserved.",
    socialUrls = {},
    contact = {},
    lightPalette = {},
    darkPalette = {},
}) {
    const [mode, setMode] = useState("light");
    const activePalette = mode === "dark" ? darkPalette : lightPalette;
    const activeLogo = mode === "dark" ? darkLogoUrl || lightLogoUrl : lightLogoUrl;

    const pvStyle = {
        "--pv-primary": activePalette.primary || "var(--primary)",
        "--pv-card": activePalette.card || "var(--card)",
        "--pv-card-fg": activePalette.card_foreground || "var(--card-foreground)",
        "--pv-muted": activePalette.muted || "var(--muted)",
        "--pv-muted-fg": activePalette.muted_foreground || "var(--muted-foreground)",
        "--pv-border": activePalette.border || "var(--border)",
    };

    const resolvedCopyright = String(copyrightText || "© {year} {site_name}. All rights reserved.")
        .replaceAll("{year}", String(new Date().getFullYear()))
        .replaceAll("{site_name}", siteName || "LifeHub");

    const socialItems = [
        { icon: FaFacebook, href: socialUrls.social_facebook_url, label: "Facebook" },
        { icon: FaTwitter, href: socialUrls.social_twitter_url, label: "Twitter" },
        { icon: FaInstagram, href: socialUrls.social_instagram_url, label: "Instagram" },
        { icon: FaLinkedin, href: socialUrls.social_linkedin_url, label: "LinkedIn" },
        { icon: FaYoutube, href: socialUrls.social_youtube_url, label: "YouTube" },
        { icon: FaGithub, href: socialUrls.social_github_url, label: "GitHub" },
        { icon: FaWhatsapp, href: socialUrls.social_whatsapp_url, label: "WhatsApp" },
    ].filter((s) => typeof s.href === "string" && /^https?:\/\//i.test(s.href.trim()));

    const fullAddress = [contact.contact_address, contact.contact_city].filter(Boolean).join(", ");
    const displayEmail = contact.contact_email || contact.support_email || "info@lifehub.com";

    return (
        <div className={settingsStyles.panelCard}>
            <div className={settingsStyles.panelHeader}>
                <div>
                    <h3 className={settingsStyles.panelTitle}>Live Footer Preview</h3>
                    <p className={settingsStyles.sectionHint}>
                        Only networks with valid http(s):// links appear in the public footer.
                    </p>
                </div>

                <div className={settingsStyles.modeTabs} role="tablist" aria-label="Footer preview mode">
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

            <div className={settingsStyles.previewSandboxFrame} style={pvStyle}>
                <div className={settingsStyles.footerPreviewSurface}>
                    <div className={settingsStyles.footerPreviewGrid}>
                        <div>
                            <div className={settingsStyles.previewBrand} style={{ marginBottom: "var(--spacing-2)" }}>
                                {activeLogo && (
                                    <img
                                        src={activeLogo}
                                        alt="Footer logo"
                                        className={settingsStyles.previewBrandLogo}
                                        style={{ maxHeight: 22 }}
                                    />
                                )}
                                <span>{siteName || "LifeHub"}</span>
                            </div>
                            <p className={settingsStyles.footerPreviewText}>
                                {footerDescription || "Add a footer description to introduce your platform."}
                            </p>
                            {socialItems.length > 0 ? (
                                <div className={settingsStyles.footerPreviewSocialRow}>
                                    {socialItems.map((s) => (
                                        <span
                                            key={s.label}
                                            className={settingsStyles.footerPreviewSocialIcon}
                                            title={s.label}
                                        >
                                            <s.icon />
                                        </span>
                                    ))}
                                </div>
                            ) : (
                                <p className={settingsStyles.footerPreviewText} style={{ marginTop: "var(--spacing-2)", fontStyle: "italic" }}>
                                    No social icons visible yet — add a valid URL on the left.
                                </p>
                            )}
                        </div>

                        <div>
                            <h4 className={settingsStyles.footerPreviewHeading}>Quick Links</h4>
                            <div className={settingsStyles.footerPreviewContactList}>
                                <span>Home</span>
                                <span>Travel Spots</span>
                                <span>About Us</span>
                                <span>Services</span>
                                <span>Contact</span>
                            </div>
                        </div>

                        <div>
                            <h4 className={settingsStyles.footerPreviewHeading}>Contact Us</h4>
                            <div className={settingsStyles.footerPreviewContactList}>
                                {fullAddress && (
                                    <div className={settingsStyles.footerPreviewContactItem}>
                                        <FaMapMarkerAlt style={{ marginTop: 2, flexShrink: 0, color: "var(--pv-primary)" }} />
                                        <span>{fullAddress}</span>
                                    </div>
                                )}
                                {contact.contact_phone && (
                                    <div className={settingsStyles.footerPreviewContactItem}>
                                        <FaPhoneAlt style={{ marginTop: 2, flexShrink: 0, color: "var(--pv-primary)" }} />
                                        <span>{contact.contact_phone}</span>
                                    </div>
                                )}
                                <div className={settingsStyles.footerPreviewContactItem}>
                                    <FaMailBulk style={{ marginTop: 2, flexShrink: 0, color: "var(--pv-primary)" }} />
                                    <span>{displayEmail}</span>
                                </div>
                                {contact.business_hours && (
                                    <div className={settingsStyles.footerPreviewContactItem}>
                                        <FaClock style={{ marginTop: 2, flexShrink: 0, color: "var(--pv-primary)" }} />
                                        <span>{contact.business_hours}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    <div className={settingsStyles.footerPreviewBottom}>
                        <span>{resolvedCopyright}</span>
                        <span>Privacy · Terms · Cookies · Sitemap</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
