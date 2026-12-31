"use client";

import { useState } from "react";
import Link from "next/link";
import {
    FiChevronRight,
    FiDatabase,
    FiSearch,
    FiSettings,
    FiSliders,
} from "react-icons/fi";
import SimpleInput from "@/components/common/forms/SimpleInput";
import {
    useGetDatabaseOverviewQuery,
    useGetGlobalSystemSettingsQuery,
} from "@/services/api/dashboard/settings/settingsApi";
import { ROUTES } from "@/routes/routes.constants";
import { formatBytes } from "@/utils/storage.utils";
import listingStyles from "@/styles/common/CommonListing.module.css";
import tableStyles from "@/styles/common/TableStyles.module.css";
import settingsStyles from "@/styles/dashboard/SystemSettings.module.css";

export default function SettingsHubPage() {
    const [searchTerm, setSearchTerm] = useState("");
    const { data: configRes } = useGetGlobalSystemSettingsQuery();
    const { data: overviewRes } = useGetDatabaseOverviewQuery();

    const configData = configRes?.data;
    const overview = overviewRes?.data;

    const settingModules = [
        {
            key: "general",
            title: "General Settings",
            description:
                "Configure platform identity, maintenance notice, registration and social login access, backup defaults, status polling interval, email alerts, and custom key-value settings.",
            href: ROUTES.DASHBOARD.SETTINGS.GENERAL,
            icon: <FiSliders />,
            iconVariant: "",
            tags: ["Platform Config", "Common Bucket Path", "Backup Defaults", "Custom Variables"],
            metaText: configData
                ? `${configData.site_name || "Life Hub"} • Poll every ${
                      configData.backup_status_poll_interval_seconds ?? 10
                  }s • ${configData.common_bucket_path ? "Bucket Path Set" : "No Bucket Path"}`
                : "Site settings, bucket path & dynamic items",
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
                            Central administration directory for platform configuration and database backup management.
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
                            Select a setting module below to view and configure its options.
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
                                    item.iconVariant === "info" ? settingsStyles.kpiIconInfo : ""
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
