"use client";

import { FiEyeOff, FiGlobe, FiImage, FiSearch } from "react-icons/fi";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

/**
 * Live previews for Google Search snippet, Open Graph rich share card,
 * and X/Twitter card (`summary_large_image` vs `summary`).
 */
export default function SeoLivePreview({
    siteName = "LifeHub",
    faviconUrl = "",
    metaTitle = "",
    metaTitleTemplate = "%s | LifeHub",
    metaDescription = "",
    canonicalUrl = "",
    robotsIndex = true,
    robotsFollow = true,
    ogTitle = "",
    ogDescription = "",
    ogImageUrl = "",
    ogSiteName = "",
    twitterCard = "summary_large_image",
    twitterSite = "",
}) {
    const cleanCanonical = (canonicalUrl || "https://lifehub-teal.vercel.app").replace(/\/+$/, "");
    let domain = "lifehub-teal.vercel.app";
    try {
        domain = new URL(cleanCanonical).hostname;
    } catch {
        domain = cleanCanonical;
    }

    const sampleSubTitle = (metaTitleTemplate || "%s | LifeHub").replace("%s", "Travel Spots");
    const effectiveOgTitle = ogTitle || metaTitle || siteName;
    const effectiveOgDesc = ogDescription || metaDescription || "";

    return (
        <div className={settingsStyles.panelCard}>
            <div className={settingsStyles.panelHeader}>
                <div>
                    <h3 className={settingsStyles.panelTitle}>
                        <FiSearch /> Live Search &amp; Social Previews
                    </h3>
                    <p className={settingsStyles.sectionHint}>
                        Real-time view of how Google, WhatsApp, LinkedIn, Facebook, and X render your links.
                    </p>
                </div>
            </div>

            <div className={settingsStyles.seoCardStack}>
                {/* Crawler Directives */}
                <div className={settingsStyles.robotsBadgeRow}>
                    <span
                        className={`${settingsStyles.pvStatusChip} ${
                            robotsIndex ? settingsStyles.pvStatusSuccess : settingsStyles.pvStatusWarning
                        }`}
                    >
                        {robotsIndex ? "robots: index" : "robots: noindex"}
                    </span>
                    <span
                        className={`${settingsStyles.pvStatusChip} ${
                            robotsFollow ? settingsStyles.pvStatusSuccess : settingsStyles.pvStatusWarning
                        }`}
                    >
                        {robotsFollow ? "robots: follow" : "robots: nofollow"}
                    </span>
                    {!robotsIndex && (
                        <span className={settingsStyles.sectionHint} style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
                            <FiEyeOff size={12} /> Hidden from search engines
                        </span>
                    )}
                </div>

                {/* Google SERP Preview */}
                <div className={settingsStyles.seoPreviewCard}>
                    <span className={settingsStyles.telemetryLabel}>Google Search Snippet</span>
                    <div className={settingsStyles.serpHeaderRow}>
                        <div className={settingsStyles.serpFaviconBox}>
                            {faviconUrl ? (
                                <img src={faviconUrl} alt="Favicon" className={settingsStyles.serpFaviconImg} />
                            ) : (
                                <FiGlobe size={12} />
                            )}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: "var(--text-xs)", fontWeight: 600, color: "var(--foreground)" }}>
                                {ogSiteName || siteName}
                            </div>
                            <div className={settingsStyles.seoPreviewUrl}>{cleanCanonical}</div>
                        </div>
                    </div>
                    <div className={settingsStyles.seoPreviewTitle}>{metaTitle || siteName}</div>
                    <div className={settingsStyles.seoPreviewDesc}>
                        {metaDescription || "Add a meta description (120–160 chars) to improve search click-through rate."}
                    </div>
                    <span className={settingsStyles.sectionHint}>
                        Nested page example title: <strong>{sampleSubTitle}</strong>
                    </span>
                </div>

                {/* Open Graph Share Card */}
                <div className={settingsStyles.ogPreviewCard}>
                    {ogImageUrl ? (
                        <img
                            src={ogImageUrl}
                            alt="Open Graph preview"
                            className={settingsStyles.ogPreviewImg}
                        />
                    ) : (
                        <div className={settingsStyles.ogEmptyPlaceholder}>
                            <FiImage size={22} />
                            <span>Upload or enter an OG Image (1200×630)</span>
                        </div>
                    )}
                    <div className={settingsStyles.ogPreviewBody}>
                        <span className={settingsStyles.telemetryLabel}>
                            Open Graph • {domain}
                        </span>
                        <div className={settingsStyles.seoPreviewTitle}>{effectiveOgTitle}</div>
                        <div className={settingsStyles.seoPreviewDesc}>{effectiveOgDesc}</div>
                    </div>
                </div>

                {/* Twitter / X Card */}
                <div>
                    <div className={settingsStyles.telemetryLabel} style={{ marginBottom: "var(--spacing-2)" }}>
                        X / Twitter Card ({twitterCard}) {twitterSite ? `• ${twitterSite}` : ""}
                    </div>
                    {twitterCard === "summary" ? (
                        <div className={settingsStyles.twitterSummaryCard}>
                            {ogImageUrl ? (
                                <img
                                    src={ogImageUrl}
                                    alt="Twitter summary preview"
                                    className={settingsStyles.twitterSummaryThumb}
                                />
                            ) : (
                                <div className={settingsStyles.ogEmptyPlaceholder} style={{ height: 112 }}>
                                    <FiImage size={18} />
                                </div>
                            )}
                            <div className={settingsStyles.ogPreviewBody}>
                                <span className={settingsStyles.seoPreviewUrl}>{domain}</span>
                                <div className={settingsStyles.seoPreviewTitle} style={{ fontSize: "var(--text-sm)" }}>
                                    {effectiveOgTitle}
                                </div>
                                <div className={settingsStyles.seoPreviewDesc}>{effectiveOgDesc}</div>
                            </div>
                        </div>
                    ) : (
                        <div className={settingsStyles.ogPreviewCard}>
                            {ogImageUrl ? (
                                <img
                                    src={ogImageUrl}
                                    alt="Twitter large image preview"
                                    className={settingsStyles.ogPreviewImg}
                                />
                            ) : (
                                <div className={settingsStyles.ogEmptyPlaceholder}>
                                    <FiImage size={20} />
                                    <span>Large banner image preview</span>
                                </div>
                            )}
                            <div className={settingsStyles.ogPreviewBody}>
                                <span className={settingsStyles.seoPreviewUrl}>{domain}</span>
                                <div className={settingsStyles.seoPreviewTitle} style={{ fontSize: "var(--text-sm)" }}>
                                    {effectiveOgTitle}
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
