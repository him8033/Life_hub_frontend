"use client";

import { useState } from "react";
import Link from "next/link";
import {
    FiBell,
    FiCalendar,
    FiChevronRight,
    FiDatabase,
    FiGlobe,
    FiImage,
    FiPhone,
    FiSearch,
    FiSettings,
    FiShare2,
    FiSliders,
} from "react-icons/fi";
import SimpleInput from "@/components/common/forms/SimpleInput";
import {
    useGetDatabaseOverviewQuery,
    useGetProjectVariablesQuery,
} from "@/services/api/dashboard/settings/settingsApi";
import { ROUTES } from "@/routes/routes.constants";
import { formatBytes } from "@/utils/storage.utils";
import listingStyles from "@/styles/common/CommonListing.module.css";
import tableStyles from "@/styles/common/TableStyles.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

export default function SettingsHubPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const { data: pvRes } = useGetProjectVariablesQuery();
    const { data: overviewRes } = useGetDatabaseOverviewQuery();

    const configData = pvRes?.data?.config;
    const vars = pvRes?.data?.variables || {};
    const overview = overviewRes?.data;

    const configuredSocialCount = [
        vars.social_facebook_url,
        vars.social_twitter_url,
        vars.social_instagram_url,
        vars.social_linkedin_url,
        vars.social_youtube_url,
        vars.social_github_url,
        vars.social_whatsapp_url,
    ].filter((url) => typeof url === "string" && /^https?:\/\//i.test(url.trim())).length;

    const settingModules = [
        {
            key: "general",
            title: "General Settings",
            description:
                "Configure registration and social login access controls, database backup defaults, status polling interval, and backup alert email.",
            href: ROUTES.DASHBOARD.SETTINGS.GENERAL,
            icon: <FiSliders />,
            iconVariant: "",
            tags: ["Access Controls", "Backup Defaults", "Alerts"],
            metaText: configData
                ? `Poll ${configData.backup_status_poll_interval_seconds ?? 10}s • ${
                      configData.allow_new_registrations !== false ? "Signup Open" : "Signup Closed"
                  }`
                : "Access controls & backup policy defaults",
        },
        {
            key: "branding",
            title: "Branding & Theme",
            description:
                "Upload & crop Light/Dark logos and Favicon (or enter manual URLs / $bucket_path), pick fonts, border radius, and all 18 light & dark colors with live preview.",
            href: ROUTES.DASHBOARD.SETTINGS.BRANDING,
            icon: <FiImage />,
            iconVariant: "",
            tags: ["Upload & Cropper", "Light/Dark Logos", "Favicon", "Fonts & Colors", "Live Preview"],
            metaText: configData
                ? `${configData.font_key || "assistant"} • Radius ${
                      configData.theme_config?.radius || "0.65rem"
                  } • ${configData.logo_url ? "Logo Set" : "Default Wordmark"}`
                : "Logos, favicon, typography & color palette",
        },
        {
            key: "seo",
            title: "SEO, Meta & Open Graph",
            description:
                "Manage HTML meta title/template/description, canonical base URL, robots directives, Open Graph banner (upload with 1200×630 cropper or URL), X/Twitter cards, and GA with live previews.",
            href: ROUTES.DASHBOARD.SETTINGS.SEO,
            icon: <FiSearch />,
            iconVariant: "info",
            tags: ["Meta & Robots", "OG Banner Cropper", "Twitter Card", "SERP Preview"],
            metaText: configData
                ? `${vars.robots_index === false ? "noindex" : "index"} • ${
                      vars.twitter_card || "summary_large_image"
                  } • ${vars.og_image_url ? "OG Image Set" : "No OG Image"}`
                : "Search snippet, OG share card & analytics",
        },
        {
            key: "social",
            title: "Footer & Social Links",
            description:
                "Customize footer description, dynamic {year}/{site_name} copyright text, and social share profile URLs (Facebook, X, Instagram, LinkedIn, YouTube, GitHub, WhatsApp) with live footer preview.",
            href: ROUTES.DASHBOARD.SETTINGS.SOCIAL,
            icon: <FiShare2 />,
            iconVariant: "",
            tags: ["Social URLs", "Footer Copy", "Copyright Template", "Live Footer Preview"],
            metaText: configData
                ? `${configuredSocialCount} Active Social ${
                      configuredSocialCount === 1 ? "Link" : "Links"
                  }`
                : "Footer copy & social profiles",
        },
        {
            key: "contact",
            title: "Contact Us Details",
            description:
                "Manage public support & general emails, phone number, office address, business hours, and response SLA badge displayed on both Footer and /contact with live preview.",
            href: ROUTES.DASHBOARD.SETTINGS.CONTACT,
            icon: <FiPhone />,
            iconVariant: "success",
            tags: ["Emails & Phone", "Address & Hours", "Response SLA", "Live Contact Preview"],
            metaText: configData
                ? `${vars.contact_phone || "No Phone"} • SLA ${vars.support_response_sla || "< 24h"}`
                : "Support contact details & hours",
        },
        {
            key: "notifications",
            title: "Notification Snackbar",
            description:
                "Customize global toast notifications: screen position, timer duration, min/max width, height, radius, close button, countdown, progress bar, pause on hover, and optional colors with live preview.",
            href: ROUTES.DASHBOARD.SETTINGS.NOTIFICATIONS,
            icon: <FiBell />,
            iconVariant: "warning",
            tags: ["Position & Size", "Timer & Hover", "Close Button", "Colors", "Live Preview"],
            metaText: configData
                ? `${vars.snackbar_position || "top-center"} • ${Math.round(
                      Number(vars.snackbar_duration_ms || 5000) / 1000
                  )}s • ${vars.snackbar_show_close_button === false ? "Close Hidden" : "Close On"}`
                : "Global toast layout, timer & colors",
        },
        {
            key: "notices",
            title: "Updates, Offers, Announcements & Maintenance",
            description:
                "Schedule time-bound Important Updates, promotional Offers (with promo code), Announcements, and Maintenance windows (banner or full-page) with exact start and end date/time.",
            href: ROUTES.DASHBOARD.SETTINGS.NOTICES,
            icon: <FiCalendar />,
            iconVariant: "warning",
            tags: ["Time Scheduling", "Updates & Offers", "Announcements", "Maintenance Mode"],
            metaText: configData
                ? `${configData.maintenance_mode ? "Maintenance On" : "Site Live"} • ${
                      [vars.update_enabled, vars.offer_enabled, vars.announcement_enabled].filter(Boolean).length
                  } Banners Enabled`
                : "Scheduled banners & maintenance windows",
        },
        {
            key: "variables",
            title: "Variables & SSR Cache",
            description:
                "Inspect cached home-summary metrics, trigger manual Next.js SSR cache revalidation, and manage all public and internal/secret system variables in one unified table.",
            href: ROUTES.DASHBOARD.SETTINGS.VARIABLES,
            icon: <FiGlobe />,
            iconVariant: "",
            tags: ["SSR Snapshot", "Revalidate Cache", "Public & Secret Vars"],
            metaText: configData
                ? `${configData.public_variables_count ?? 0} Public Vars • ${
                      configData.public_snapshot_updated_at ? "Snapshot Synced" : "Pending Sync"
                  }`
                : "SSR bootstrap cache & all custom variables",
        },
        {
            key: "database",
            title: "Database Backup & Migration",
            description:
                "Inspect active database tables and volume, download portable CSV (.zip) or SQL (.sql) backups, test target PostgreSQL connections, restore backups, or run 1-click DB clones.",
            href: ROUTES.DASHBOARD.SETTINGS.DATABASE,
            icon: <FiDatabase />,
            iconVariant: "info",
            tags: ["CSV (.zip) & SQL (.sql)", "Target Restore", "1-Click Clone", "Audit Log"],
            metaText: overview
                ? `${overview.total_tables ?? 0} Tables • ${Number(
                      overview.total_rows || 0
                  ).toLocaleString()} Rows • ${formatBytes(overview.database_size_bytes)}`
                : "Export, restore & clone PostgreSQL databases",
        },
    ];

    const query = searchTerm.trim().toLowerCase();
    const filteredModules = settingModules.filter(
        (item) =>
            !query ||
            item.title.toLowerCase().includes(query) ||
            item.description.toLowerCase().includes(query) ||
            item.tags.some((t) => t.toLowerCase().includes(query))
    );

    return (
        <div className={listingStyles.pageContainer}>
            <div className={listingStyles.pageHeader}>
                <div className={listingStyles.pageTitleWrapper}>
                    <FiSettings className={listingStyles.pageIcon} />
                    <div>
                        <h1 className={listingStyles.pageTitle}>Settings</h1>
                        <p className={settingsStyles.sectionHint}>
                            Each section opens a dedicated configuration screen with live previews and instant SSR cache sync.
                        </p>
                    </div>
                </div>
            </div>

            <div className={settingsStyles.panelCard}>
                <div className={settingsStyles.panelHeader}>
                    <div>
                        <h2 className={settingsStyles.panelTitle}>
                            <FiSettings /> Setting Modules ({filteredModules.length})
                        </h2>
                        <p className={settingsStyles.sectionHint}>
                            Select a setting module below to configure options and preview how changes look live.
                        </p>
                    </div>

                    <div style={{ width: "260px", maxWidth: "100%" }}>
                        <SimpleInput
                            name="settingsFilter"
                            placeholder="Filter settings..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            icon={FiSearch}
                            size="sm"
                        />
                    </div>
                </div>

                <div className={settingsStyles.settingsDirectoryList}>
                    {filteredModules.map((item) => (
                        <Link
                            key={item.key}
                            href={item.href}
                            className={settingsStyles.settingsDirectoryItem}
                        >
                            <div
                                className={`${settingsStyles.settingsDirectoryIcon} ${
                                    item.iconVariant === "info"
                                        ? settingsStyles.kpiIconInfo
                                        : item.iconVariant === "success"
                                        ? settingsStyles.kpiIconSuccess
                                        : item.iconVariant === "warning"
                                        ? settingsStyles.kpiIconWarning
                                        : ""
                                }`}
                            >
                                {item.icon}
                            </div>

                            <div className={settingsStyles.settingsDirectoryBody}>
                                <div className={settingsStyles.settingsDirectoryTitleRow}>
                                    <h3 className={settingsStyles.settingsDirectoryTitle}>
                                        {item.title}
                                    </h3>
                                    <span className={tableStyles.idBadge}>{item.metaText}</span>
                                </div>
                                <p className={settingsStyles.settingsDirectoryDesc}>
                                    {item.description}
                                </p>
                                <div className={settingsStyles.settingsTagRow}>
                                    {item.tags.map((tag) => (
                                        <span key={tag} className={tableStyles.categoryBadge}>
                                            {tag}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className={settingsStyles.settingsDirectoryAction}>
                                <span>Open</span>
                                <FiChevronRight size={18} />
                            </div>
                        </Link>
                    ))}

                    {filteredModules.length === 0 && (
                        <div className={tableStyles.emptyTable}>
                            <div className={tableStyles.emptyIcon}>
                                <FiSettings />
                            </div>
                            <p className={tableStyles.emptyText}>
                                No setting modules match &ldquo;{searchTerm}&rdquo;
                            </p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
